import type { MetadataRoute } from "next";
import { site } from "@/lib/site";
import { publicPosts } from "@/lib/store";

const routes = [
  "/",
  "/about",
  "/book",
  "/blog",
  "/contact",
  "/blog/your-mind-is-an-acre-of-land",
  "/blog/positive-loops-small-habits-big-fruit",
  "/blog/true-wealth-begins-within",
];

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const posts = await publicPosts().catch(() => []);
  return [
    ...routes.map((r) => ({ url: new URL(r, site.url).toString(), lastModified: new Date() })),
    ...posts.map((p) => ({ url: new URL(`/blog/${p.slug}`, site.url).toString(), lastModified: new Date(p.date) })),
  ];
}
