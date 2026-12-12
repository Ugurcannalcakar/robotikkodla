import type { MetadataRoute } from "next";

export default function sitemap(): MetadataRoute.Sitemap {
  const baseUrl = "https://robotikkodla.com";
  const lastModified = new Date();

  const routes = [
    { path: "", priority: 1.0, changeFrequency: "weekly" as const },
    { path: "/okul-oncesi", priority: 0.9, changeFrequency: "weekly" as const },
    { path: "/ilkokul", priority: 0.9, changeFrequency: "weekly" as const },
    { path: "/ortaokul", priority: 0.9, changeFrequency: "weekly" as const },
    { path: "/lise", priority: 0.9, changeFrequency: "weekly" as const },
    { path: "/studyo", priority: 0.85, changeFrequency: "weekly" as const },
    { path: "/ogretmen-paneli", priority: 0.85, changeFrequency: "monthly" as const },
    { path: "/kit-aktivasyon", priority: 0.8, changeFrequency: "monthly" as const },
  ];

  return routes.map((route) => ({
    url: `${baseUrl}${route.path}`,
    lastModified,
    changeFrequency: route.changeFrequency,
    priority: route.priority,
  }));
}
