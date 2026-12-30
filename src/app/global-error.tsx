"use client";

export default function GlobalError({
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  return (
    <html lang="en">
      <body
        style={{
          backgroundColor: "#17091F",
          color: "#FFFFFF",
          fontFamily: "system-ui, -apple-system, sans-serif",
          minHeight: "100vh",
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          margin: 0,
          padding: "24px",
        }}
      >
        <div
          style={{
            maxWidth: "420px",
            width: "100%",
            borderRadius: "24px",
            border: "1px solid rgba(255,255,255,0.15)",
            backgroundColor: "#260B38",
            padding: "32px",
            textAlign: "center",
          }}
        >
          <h1 style={{ fontSize: "22px", fontWeight: 700, margin: 0 }}>
            JUBILATION 2K27
          </h1>
          <p
            style={{
              fontSize: "14px",
              color: "#C9B9D1",
              marginTop: "12px",
              lineHeight: 1.5,
            }}
          >
            The page hit an unexpected error. Please reload to continue — all saved registrations remain secure.
          </p>
          <button
            type="button"
            onClick={() => reset()}
            style={{
              marginTop: "20px",
              border: "none",
              borderRadius: "9999px",
              backgroundColor: "#FF5B25",
              color: "#FFFFFF",
              padding: "10px 22px",
              fontSize: "12px",
              fontWeight: 700,
              letterSpacing: "0.12em",
              textTransform: "uppercase",
              cursor: "pointer",
            }}
          >
            Reload Page
          </button>
        </div>
      </body>
    </html>
  );
}
