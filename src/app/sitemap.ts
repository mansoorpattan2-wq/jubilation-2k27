import type { MetadataRoute } from "next";
import { getFestivalEvents } from "@/features/events/repository";
import { SITE_CONFIG } from "@/config/site";

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const { events } = await getFestivalEvents();
  const base = SITE_CONFIG.url.replace(/\/$/, "");

  const staticRoutes = [
    "",
    "/events",
    "/updates",
    "/schedule",
    "/about",
    "/contact",
    "/register",
    "/register/status",
  ].map((path) => ({
    url: `${base}${path}`,
    lastModified: new Date(),
    changeFrequency: "weekly" as const,
    priority: path === "" ? 1.0 : 0.8,
  }));

  const eventRoutes = events.map((event) => ({
    url: `${base}/events/${event.slug}`,
    lastModified: new Date(),
    changeFrequency: "weekly" as const,
    priority: 0.7,
  }));

  return [...staticRoutes, ...eventRoutes];
}
