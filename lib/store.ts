import { del, get, list, put } from "@vercel/blob";
import { unstable_cache } from "next/cache";

// Everything the author manages from /admin lives in Vercel Blob (no database):
//   content/posts.json          blog posts
//   content/announcements.json  announcements (new books, events)
//   messages/<time>-<id>.json   one file per contact / newsletter entry
//   media/<name>                uploaded images, served through /media/...
// The store is private by default (BLOB_ACCESS=public switches it), so messages are never public.
const ACCESS = process.env.BLOB_ACCESS === "public" ? "public" : "private";
export const CONTENT_TAG = "content";

export const hasStore = () => Boolean(process.env.BLOB_READ_WRITE_TOKEN);

export type Post = {
  id: string;
  slug: string;
  title: string;
  tag: string;
  excerpt: string;
  body: string; // blank line = new paragraph, "## " = heading, "> " = quote
  cover: string; // /media/... path or ""
  readMins: number;
  date: string; // ISO
  published: boolean;
};

export type Announcement = {
  id: string;
  title: string;
  text: string;
  image: string;
  linkLabel: string;
  linkUrl: string;
  active: boolean;
  date: string;
};

export type Message = {
  id: string;
  pathname: string;
  kind: "contact" | "newsletter";
  name: string;
  email: string;
  fields: { label: string; value: string }[];
  page: string;
  date: string;
  read: boolean;
};

export const newId = () => Date.now().toString(36) + Math.random().toString(36).slice(2, 8);

async function readText(pathname: string, useCache = false): Promise<string | null> {
  const res = await get(pathname, { access: ACCESS, useCache });
  if (!res || res.statusCode !== 200) return null;
  return new Response(res.stream).text();
}

async function readJson<T>(pathname: string, fallback: T): Promise<T> {
  if (!hasStore()) return fallback;
  const text = await readText(pathname);
  return text ? (JSON.parse(text) as T) : fallback;
}

async function writeJson(pathname: string, data: unknown) {
  await put(pathname, JSON.stringify(data, null, 1), {
    access: ACCESS,
    allowOverwrite: true,
    addRandomSuffix: false,
    contentType: "application/json",
    cacheControlMaxAge: 60,
  });
}

/* ---------- posts ---------- */
export const readPosts = () => readJson<Post[]>("content/posts.json", []);
export const savePosts = (posts: Post[]) => writeJson("content/posts.json", posts);

/* ---------- announcements ---------- */
export const readAnnouncements = () => readJson<Announcement[]>("content/announcements.json", []);
export const saveAnnouncements = (items: Announcement[]) => writeJson("content/announcements.json", items);

/* Cached copies for the public pages; admin saves call revalidateTag(CONTENT_TAG). */
export const publicPosts = unstable_cache(
  async () => (await readPosts()).filter((p) => p.published).sort((a, b) => b.date.localeCompare(a.date)),
  ["public-posts"],
  { tags: [CONTENT_TAG], revalidate: 3600 },
);
export const activeAnnouncements = unstable_cache(
  async () => (await readAnnouncements()).filter((a) => a.active).sort((a, b) => b.date.localeCompare(a.date)),
  ["public-announcements"],
  { tags: [CONTENT_TAG], revalidate: 3600 },
);

/* ---------- messages ---------- */
export async function addMessage(m: Omit<Message, "id" | "pathname" | "date" | "read">) {
  const id = newId();
  const date = new Date().toISOString();
  const pathname = `messages/${date.replace(/[:.]/g, "-")}-${id}.json`;
  await put(pathname, JSON.stringify({ ...m, id, date, read: false }), {
    access: ACCESS,
    addRandomSuffix: false,
    contentType: "application/json",
  });
}

export async function readMessages(): Promise<Message[]> {
  if (!hasStore()) return [];
  const blobs: { pathname: string }[] = [];
  let cursor: string | undefined;
  do {
    const page = await list({ prefix: "messages/", cursor, limit: 1000 });
    blobs.push(...page.blobs);
    cursor = page.hasMore ? page.cursor : undefined;
  } while (cursor);
  blobs.sort((a, b) => b.pathname.localeCompare(a.pathname)); // newest first (names start with the time)
  const out = await Promise.all(
    blobs.slice(0, 500).map(async (b) => {
      const text = await readText(b.pathname).catch(() => null);
      if (!text) return null;
      return { ...(JSON.parse(text) as Omit<Message, "pathname">), pathname: b.pathname };
    }),
  );
  return out.filter((m): m is Message => m !== null);
}

export async function setMessageRead(pathname: string, read: boolean) {
  const text = await readText(pathname);
  if (!text) return;
  await put(pathname, JSON.stringify({ ...JSON.parse(text), read }), {
    access: ACCESS,
    allowOverwrite: true,
    addRandomSuffix: false,
    contentType: "application/json",
  });
}

export async function deleteBlob(pathname: string) {
  await del(pathname);
}

/* ---------- media ---------- */
export async function uploadImage(file: File): Promise<string> {
  const ext = (file.name.match(/\.(jpe?g|png|webp|gif|avif)$/i)?.[1] || "jpg").toLowerCase();
  const base = file.name.replace(/\.[^.]+$/, "").toLowerCase().replace(/[^a-z0-9]+/g, "-").slice(0, 40) || "image";
  const blob = await put(`media/${base}.${ext}`, file, {
    access: ACCESS,
    addRandomSuffix: true,
    contentType: file.type || undefined,
  });
  return `/${blob.pathname}`;
}

export async function readMedia(pathname: string) {
  return get(pathname, { access: ACCESS });
}
