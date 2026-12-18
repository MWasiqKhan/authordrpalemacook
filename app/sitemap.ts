import type { MetadataRoute } from "next";
import { site } from "@/lib/site";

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

export default function sitemap(): MetadataRoute.Sitemap {
  return routes.map((r) => ({ url: new URL(r, site.url).toString(), lastModified: new Date() }));
}
