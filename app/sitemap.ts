import type { MetadataRoute } from "next";
import { listarPublicados } from "@/lib/data";

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const baseUrl = process.env.NEXT_PUBLIC_SITE_URL?.replace(/\/$/, "");
  if (!baseUrl) return [];

  const { datos } = await listarPublicados();
  return [
    { url: baseUrl, changeFrequency: "weekly", priority: 1 },
    ...datos.map((sistema) => ({
      url: `${baseUrl}/sistemas/${sistema.slug}`,
      changeFrequency: "weekly" as const,
      priority: 0.8,
      lastModified: sistema.created_at,
    })),
  ];
}
