import type { MetadataRoute } from "next";

export default function robots(): MetadataRoute.Robots {
  const site = (process.env.NEXT_PUBLIC_SITE_URL || "http://localhost:3000").replace(/\/$/, "");
  const demo = (process.env.DEMO_MODE ?? "true") === "true";
  return {
    rules: demo
      ? [{ userAgent: "*", disallow: "/" }] // geliştirme sürümü arama motorlarına kapalı
      : [{ userAgent: "*", allow: "/", disallow: ["/admin", "/api", "/odeme", "/sepet", "/hesap", "/favoriler", "/siparis", "/arama"] }],
    sitemap: `${site}/sitemap.xml`,
  };
}
