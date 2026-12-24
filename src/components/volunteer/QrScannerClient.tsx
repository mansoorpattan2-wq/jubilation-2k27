"use client";

import * as React from "react";
import { useSearchParams } from "next/navigation";
import jsQR from "jsqr";
import {
  AlertTriangle,
  Camera,
  CameraOff,
  CheckCircle2,
  Loader2,
  Search,
  ShieldAlert,
  UserCheck,
  XCircle,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils/cn";

interface EventOption {
  id: string;
  title: string;
}

interface ScanFeedback {
  outcome:
    | "checked_in"
    | "already_checked_in"
    | "invalid_ticket"
    | "revoked_ticket"
    | "wrong_event"
    | "unauthorized"
    | "error";
  participantName?: string;
  participantRole?: string;
  referenceCode?: string;
  teamName?: string | null;
  eventTitle?: string;
  ticketEventTitle?: string;
  checkedInAt?: string;
  message?: string;
}

interface LookupResult {
  registrationId: string;
  referenceCode: string;
  eventTitle: string;
  teamName: string | null;
  participants: Array<{
    participantKey: string;
    name: string;
    role: string;
    attendance: { status: string; checkedInAt: string } | null;
  }>;
}

export function QrScannerClient({ events }: { events: EventOption[] }) {
  const searchParams = useSearchParams();
  const initialEventId = searchParams.get("event") ?? events[0]?.id ?? "";

  const [selectedEventId, setSelectedEventId] = React.useState(initialEventId);
  const [mode, setMode] = React.useState<"camera" | "manual">("camera");
  const [cameraActive, setCameraActive] = React.useState(false);
  const [cameraError, setCameraError] = React.useState<string | null>(null);
  const [devices, setDevices] = React.useState<MediaDeviceInfo[]>([]);
  const [selectedDeviceId, setSelectedDeviceId] = React.useState("");
  const [busy, setBusy] = React.useState(false);
  const [feedback, setFeedback] = React.useState<ScanFeedback | null>(null);

  // Manual lookup state
  const [refInput, setRefInput] = React.useState("");
  const [lookupResult, setLookupResult] = React.useState<LookupResult | null>(null);
  const [lookupError, setLookupError] = React.useState<string | null>(null);

  const videoRef = React.useRef<HTMLVideoElement | null>(null);
  const canvasRef = React.useRef<HTMLCanvasElement | null>(null);
  const streamRef = React.useRef<MediaStream | null>(null);
  const rafRef = React.useRef<number | null>(null);
  const lastScannedRef = React.useRef<{ text: string; time: number }>({
    text: "",
    time: 0,
  });

  const stopCamera = React.useCallback(() => {
    if (rafRef.current) {
      cancelAnimationFrame(rafRef.current);
      rafRef.current = null;
    }
    if (streamRef.current) {
      streamRef.current.getTracks().forEach((t) => t.stop());
      streamRef.current = null;
    }
    if (videoRef.current) {
      videoRef.current.srcObject = null;
    }
    setCameraActive(false);
  }, []);

  const submitQrToken = React.useCallback(
    async (qrText: string) => {
      if (busy || !selectedEventId) return;
      const now = Date.now();
      if (
        lastScannedRef.current.text === qrText &&
        now - lastScannedRef.current.time < 3000
      ) {
        return;
      }
      lastScannedRef.current = { text: qrText, time: now };

      setBusy(true);
      setFeedback(null);
      try {
        const res = await fetch("/api/volunteer/scan", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ qrText, eventId: selectedEventId }),
        });
        const json = (await res.json()) as ScanFeedback;
        setFeedback(json);
      } catch {
        setFeedback({
          outcome: "error",
          message:
            "Network error — attendance was NOT recorded. Check connection and retry.",
        });
      } finally {
        setBusy(false);
      }
    },
    [busy, selectedEventId]
  );

  const startCamera = React.useCallback(async () => {
    setCameraError(null);
    stopCamera();
    try {
      const constraints: MediaStreamConstraints = {
        video: selectedDeviceId
          ? { deviceId: { exact: selectedDeviceId } }
          : { facingMode: { ideal: "environment" } },
        audio: false,
      };
      const stream = await navigator.mediaDevices.getUserMedia(constraints);
      streamRef.current = stream;

      if (videoRef.current) {
        videoRef.current.srcObject = stream;
        await videoRef.current.play();
      }
      setCameraActive(true);

      const allDevices = await navigator.mediaDevices.enumerateDevices();
      setDevices(allDevices.filter((d) => d.kind === "videoinput"));

      const tick = () => {
        const video = videoRef.current;
        const canvas = canvasRef.current;
        if (video && canvas && video.readyState === video.HAVE_ENOUGH_DATA) {
          canvas.width = video.videoWidth;
          canvas.height = video.videoHeight;
          const ctx = canvas.getContext("2d", { willReadFrequently: true });
          if (ctx) {
            ctx.drawImage(video, 0, 0, canvas.width, canvas.height);
            const imgData = ctx.getImageData(0, 0, canvas.width, canvas.height);
            const code = jsQR(imgData.data, imgData.width, imgData.height, {
              inversionAttempts: "dontInvert",
            });
            if (code?.data) {
              void submitQrToken(code.data);
            }
          }
        }
        rafRef.current = requestAnimationFrame(tick);
      };
      rafRef.current = requestAnimationFrame(tick);
    } catch {
      setCameraError(
        "Camera permission denied or unavailable on this device. Use Manual Lookup below as fallback."
      );
      setCameraActive(false);
    }
  }, [selectedDeviceId, stopCamera, submitQrToken]);

  React.useEffect(() => {
    return () => stopCamera();
  }, [stopCamera]);

  async function handleManualLookup(e: React.FormEvent) {
    e.preventDefault();
    if (!selectedEventId || !refInput.trim()) return;
    setLookupError(null);
    setLookupResult(null);
    setBusy(true);
    try {
      const res = await fetch("/api/volunteer/manual-checkin", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          action: "lookup",
          eventId: selectedEventId,
          referenceCode: refInput.trim(),
        }),
      });
      const json = await res.json();
      if (!res.ok) {
        setLookupError(json.error || "No matching registration found.");
        return;
      }
      setLookupResult(json as LookupResult);
    } catch {
      setLookupError("Network error. Please retry.");
    } finally {
      setBusy(false);
    }
  }

  async function handleManualCheckin(registrationId: string, participantKey: string) {
    setBusy(true);
    setFeedback(null);
    try {
      const res = await fetch("/api/volunteer/manual-checkin", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          action: "checkin",
          eventId: selectedEventId,
          registrationId,
          participantKey,
        }),
      });
      const json = (await res.json()) as ScanFeedback;
      setFeedback(json);
      if (res.ok && lookupResult) {
        setLookupResult({
          ...lookupResult,
          participants: lookupResult.participants.map((p) =>
            p.participantKey === participantKey
              ? {
                  ...p,
                  attendance: {
                    status: "present",
                    checkedInAt: json.checkedInAt ?? new Date().toISOString(),
                  },
                }
              : p
          ),
        });
      }
    } catch {
      setFeedback({
        outcome: "error",
        message: "Network error — manual check-in was NOT saved. Retry.",
      });
    } finally {
      setBusy(false);
    }
  }

  if (events.length === 0) {
    return (
      <div className="rounded-2xl border border-amber-400/30 bg-amber-500/10 p-8 text-center text-sm text-amber-100">
        No assigned events available for scanning. Contact an administrator.
      </div>
    );
  }

  const renderFeedback = () => {
    if (!feedback) return null;
    const isOk = feedback.outcome === "checked_in";
    const isWarn =
      feedback.outcome === "already_checked_in" ||
      feedback.outcome === "wrong_event";

    return (
      <div
        role="alert"
        className={cn(
          "rounded-2xl border-2 p-6 text-center",
          isOk
            ? "border-emerald-400 bg-emerald-500/15 text-emerald-100"
            : isWarn
              ? "border-amber-400 bg-amber-500/15 text-amber-100"
              : "border-red-400 bg-red-500/15 text-red-100"
        )}
      >
        <div className="mx-auto mb-3 flex h-14 w-14 items-center justify-center rounded-full bg-black/25">
          {isOk ? (
            <CheckCircle2 className="h-8 w-8 text-emerald-300" />
          ) : isWarn ? (
            <AlertTriangle className="h-8 w-8 text-amber-300" />
          ) : feedback.outcome === "unauthorized" ? (
            <ShieldAlert className="h-8 w-8 text-red-300" />
          ) : (
            <XCircle className="h-8 w-8 text-red-300" />
          )}
        </div>

        <div className="font-display text-xs font-bold uppercase tracking-[0.2em]">
          {feedback.outcome === "checked_in"
            ? "CHECK-IN SUCCESSFUL"
            : feedback.outcome === "already_checked_in"
              ? "ALREADY CHECKED IN"
              : feedback.outcome === "wrong_event"
                ? "WRONG EVENT TICKET"
                : feedback.outcome === "revoked_ticket"
                  ? "TICKET REVOKED"
                  : feedback.outcome === "invalid_ticket"
                    ? "INVALID QR CODE"
                    : feedback.outcome === "unauthorized"
                      ? "UNAUTHORIZED"
                      : "SCAN ERROR"}
        </div>

        {feedback.participantName && (
          <div className="mt-2 font-heading text-2xl font-bold text-white">
            {feedback.participantName}
          </div>
        )}
        {feedback.teamName && (
          <p className="mt-0.5 text-sm text-brand-gold">Team: {feedback.teamName}</p>
        )}
        <p className="mt-1 text-sm opacity-90">
          {feedback.eventTitle || feedback.ticketEventTitle || feedback.message}
        </p>
        {feedback.checkedInAt && (
          <p className="mt-2 font-display text-xs opacity-80">
            Recorded:{" "}
            {new Date(feedback.checkedInAt).toLocaleString("en-IN", {
              timeZone: "Asia/Kolkata",
            })}{" "}
            IST
          </p>
        )}
      </div>
    );
  };

  return (
    <div className="space-y-5">
      {/* Event Selector */}
      <div className="rounded-2xl border border-white/10 bg-[#1e0b2a] p-4">
        <label htmlFor="scanner-event" className="block font-display text-[11px] font-semibold uppercase tracking-[0.16em] text-brand-gold">
          Active Scanning Event
        </label>
        <select
          id="scanner-event"
          value={selectedEventId}
          onChange={(e) => {
            setSelectedEventId(e.target.value);
            setFeedback(null);
            setLookupResult(null);
          }}
          className="mt-2 h-12 w-full rounded-xl border border-white/15 bg-[#120619] px-4 text-sm font-semibold text-white focus:border-brand-gold focus:outline-none"
        >
          {events.map((ev) => (
            <option key={ev.id} value={ev.id} className="bg-[#17091F] text-white">
              {ev.title}
            </option>
          ))}
        </select>

        <div className="mt-4 grid grid-cols-2 gap-2">
          <button
            type="button"
            onClick={() => setMode("camera")}
            className={cn(
              "h-11 rounded-xl font-display text-xs font-semibold uppercase tracking-[0.14em] transition",
              mode === "camera"
                ? "bg-brand-orange text-white"
                : "border border-white/15 bg-white/[0.03] text-ink-secondary"
            )}
          >
            Live QR Camera
          </button>
          <button
            type="button"
            onClick={() => {
              stopCamera();
              setMode("manual");
            }}
            className={cn(
              "h-11 rounded-xl font-display text-xs font-semibold uppercase tracking-[0.14em] transition",
              mode === "manual"
                ? "bg-brand-orange text-white"
                : "border border-white/15 bg-white/[0.03] text-ink-secondary"
            )}
          >
            Manual Lookup
          </button>
        </div>
      </div>

      {/* Scan Result Feedback Banner */}
      {renderFeedback()}

      {mode === "camera" ? (
        <div className="rounded-2xl border border-white/10 bg-[#1e0b2a] p-4 sm:p-6">
          <div className="relative overflow-hidden rounded-2xl bg-black">
            <video
              ref={videoRef}
              playsInline
              muted
              className={cn(
                "aspect-[4/3] w-full object-cover",
                !cameraActive && "hidden"
              )}
            />
            <canvas ref={canvasRef} className="hidden" />

            {!cameraActive && (
              <div className="flex aspect-[4/3] w-full flex-col items-center justify-center gap-3 p-6 text-center text-ink-secondary">
                <Camera className="h-12 w-12 text-brand-gold/70" />
                <p className="text-sm">
                  Tap <strong>Start Camera</strong> to scan participant QR passes.
                </p>
              </div>
            )}

            {busy && (
              <div className="absolute inset-0 flex items-center justify-center bg-black/60 backdrop-blur-sm">
                <Loader2 className="h-10 w-10 animate-spin text-brand-gold" />
              </div>
            )}
          </div>

          {cameraError && (
            <p className="mt-3 text-xs text-red-300" role="alert">
              {cameraError}
            </p>
          )}

          {devices.length > 1 && (
            <select
              value={selectedDeviceId}
              onChange={(e) => setSelectedDeviceId(e.target.value)}
              className="mt-3 h-10 w-full rounded-xl border border-white/15 bg-[#120619] px-3 text-xs text-white"
            >
              {devices.map((d, idx) => (
                <option key={d.deviceId} value={d.deviceId} className="bg-[#17091F]">
                  {d.label || `Camera ${idx + 1}`}
                </option>
              ))}
            </select>
          )}

          <div className="mt-4 flex gap-3">
            {!cameraActive ? (
              <Button type="button" variant="primary" size="lg" className="w-full" onClick={startCamera}>
                <Camera className="h-5 w-5" />
                Start Camera
              </Button>
            ) : (
              <Button type="button" variant="secondary" size="lg" className="w-full" onClick={stopCamera}>
                <CameraOff className="h-5 w-5" />
                Stop Camera
              </Button>
            )}
          </div>
        </div>
      ) : (
        <div className="space-y-4 rounded-2xl border border-white/10 bg-[#1e0b2a] p-5">
          <form onSubmit={handleManualLookup} className="flex gap-2">
            <input
              type="text"
              value={refInput}
              onChange={(e) => setRefInput(e.target.value)}
              placeholder="Enter Ref Code (e.g. JUB27-XXXXXX)"
              className="h-12 flex-1 rounded-xl border border-white/15 bg-[#120619] px-4 font-display text-sm uppercase tracking-wider text-white placeholder:text-ink-muted focus:border-brand-gold focus:outline-none"
            />
            <Button type="submit" variant="primary" size="md" disabled={busy}>
              <Search className="h-4 w-4" />
              Find
            </Button>
          </form>

          {lookupError && (
            <p className="text-xs text-red-300" role="alert">
              {lookupError}
            </p>
          )}

          {lookupResult && (
            <div className="space-y-3 rounded-xl border border-white/10 bg-[#14071c] p-4">
              <div>
                <div className="font-display text-xs font-bold text-brand-gold">
                  {lookupResult.referenceCode}
                </div>
                <div className="font-heading text-base font-bold text-white">
                  {lookupResult.eventTitle}
                  {lookupResult.teamName ? ` — ${lookupResult.teamName}` : ""}
                </div>
              </div>

              <div className="space-y-2">
                {lookupResult.participants.map((p) => {
                  const alreadyIn = p.attendance?.status === "present";
                  return (
                    <div
                      key={p.participantKey}
                      className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-white/10 bg-[#1e0b2a] p-3.5"
                    >
                      <div>
                        <div className="font-semibold text-white">{p.name}</div>
                        <div className="text-[11px] uppercase tracking-wider text-ink-muted">
                          {p.role === "lead" ? "Lead / Individual" : "Team Member"}
                        </div>
                      </div>
                      {alreadyIn ? (
                        <span className="inline-flex items-center gap-1 rounded-full border border-emerald-400/35 bg-emerald-500/10 px-3 py-1 font-display text-[10px] font-semibold uppercase tracking-wider text-emerald-300">
                          <CheckCircle2 className="h-3.5 w-3.5" />
                          Present
                        </span>
                      ) : (
                        <Button
                          type="button"
                          size="sm"
                          variant="primary"
                          disabled={busy}
                          onClick={() =>
                            handleManualCheckin(lookupResult.registrationId, p.participantKey)
                          }
                        >
                          <UserCheck className="h-3.5 w-3.5" />
                          Check In
                        </Button>
                      )}
                    </div>
                  );
                })}
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
