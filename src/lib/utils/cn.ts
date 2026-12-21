import { type ClassValue, clsx } from "clsx";
import { twMerge } from "tailwind-merge";

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

export function formatIndianDate(dateIso?: string | null) {
  if (!dateIso) return "Pending confirmation";
  const parsed = new Date(dateIso);
  if (Number.isNaN(parsed.getTime())) return "Pending confirmation";
  return new Intl.DateTimeFormat("en-IN", {
    day: "2-digit",
    month: "short",
    year: "numeric",
    timeZone: "Asia/Kolkata",
  }).format(parsed);
}
