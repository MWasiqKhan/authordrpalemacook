import { del, get, list, put } from "@vercel/blob";
import { mkdir, readdir, readFile, rm, writeFile } from "node:fs/promises";
import { dirname, join } from "node:path";
import { unstable_cache } from "next/cache";

// Everything the author manages from /admin lives in Vercel Blob (no database):
//   content/posts.json          blog posts
//   content/announcements.json  announcements (new books, events)
//   messages/<time>-<id>.json   one file per contact / newsletter entry
//   media/<name>                uploaded images, served through /media/...
// The store is private by default (BLOB_ACCESS=public switches it), so messages are never public.
// For local previews without Blob, LOCAL_STORE_DIR=<folder> keeps the same files on disk instead.
const ACCESS = process.env.BLOB_ACCESS === "public" ? "public" : "private";
const LOCAL = process.env.BLOB_READ_WRITE_TOKEN ? "" : process.env.LOCAL_STORE_DIR || "";
export const CONTENT_TAG = "content";

export const hasStore = () => Boolean(process.env.BLOB_READ_WRITE_TOKEN || LOCAL);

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

/* ---------- storage backend: Vercel Blob, or a local folder for previews ---------- */
const TYPES: Record<string, string> = { json: "application/json", jpg: "image/jpeg", jpeg: "image/jpeg", png: "image/png", webp: "image/webp", gif: "image/gif", avif: "image/avif" };

async function readText(pathname: string): Promise<string | null> {
  if (LOCAL) return readFile(join(LOCAL, pathname), "utf8").catch(() => null);
  const res = await get(pathname, { access: ACCESS, useCache: false });
  if (!res || res.statusCode !== 200) return null;
  return new Response(res.stream).text();
}

async function writeText(pathname: string, text: string) {
  if (LOCAL) {
    await mkdir(dirname(join(LOCAL, pathname)), { recursive: true });
    return writeFile(join(LOCAL, pathname), text);
  }
  await put(pathname, text, { access: ACCESS, allowOverwrite: true, addRandomSuffix: false, contentType: "application/json", cacheControlMaxAge: 60 });
}

async function listPaths(prefix: string): Promise<string[]> {
  if (LOCAL) return (await readdir(join(LOCAL, prefix)).catch(() => [])).map((f) => prefix + f);
  const out: string[] = [];
  let cursor: string | undefined;
  do {
    const page = await list({ prefix, cursor, limit: 1000 });
    out.push(...page.blobs.map((b) => b.pathname));
    cursor = page.hasMore ? page.cursor : undefined;
  } while (cursor);
  return out;
}

export async function deleteBlob(pathname: string) {
  if (LOCAL) return rm(join(LOCAL, pathname), { force: true });
  await del(pathname);
}

async function readJson<T>(pathname: string, fallback: T): Promise<T> {
  if (!hasStore()) return fallback;
  const text = await readText(pathname);
  return text ? (JSON.parse(text) as T) : fallback;
}

const writeJson = (pathname: string, data: unknown) => writeText(pathname, JSON.stringify(data, null, 1));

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
  await writeText(`messages/${date.replace(/[:.]/g, "-")}-${id}.json`, JSON.stringify({ ...m, id, date, read: false }));
}

export async function readMessages(): Promise<Message[]> {
  if (!hasStore()) return [];
  const paths = (await listPaths("messages/")).sort((a, b) => b.localeCompare(a)); // newest first (names start with the time)
  const out = await Promise.all(
    paths.slice(0, 500).map(async (pathname) => {
      const text = await readText(pathname).catch(() => null);
      return text ? { ...(JSON.parse(text) as Omit<Message, "pathname">), pathname } : null;
    }),
  );
  return out.filter((m): m is Message => m !== null);
}

export async function setMessageRead(pathname: string, read: boolean) {
  const text = await readText(pathname);
  if (text) await writeText(pathname, JSON.stringify({ ...JSON.parse(text), read }));
}

/* ---------- media ---------- */
export async function uploadImage(file: File): Promise<string> {
  const ext = (file.name.match(/\.(jpe?g|png|webp|gif|avif)$/i)?.[1] || "jpg").toLowerCase();
  const base = file.name.replace(/\.[^.]+$/, "").toLowerCase().replace(/[^a-z0-9]+/g, "-").slice(0, 40) || "image";
  if (LOCAL) {
    const pathname = `media/${base}-${newId()}.${ext}`;
    await mkdir(join(LOCAL, "media"), { recursive: true });
    await writeFile(join(LOCAL, pathname), Buffer.from(await file.arrayBuffer()));
    return `/${pathname}`;
  }
  const blob = await put(`media/${base}.${ext}`, file, { access: ACCESS, addRandomSuffix: true, contentType: file.type || undefined });
  return `/${blob.pathname}`;
}

export async function readMedia(pathname: string): Promise<{ body: BodyInit; type: string } | null> {
  if (LOCAL) {
    const data = await readFile(join(LOCAL, pathname)).catch(() => null);
    return data ? { body: new Uint8Array(data), type: TYPES[pathname.split(".").pop()!.toLowerCase()] || "application/octet-stream" } : null;
  }
  const res = await get(pathname, { access: ACCESS });
  if (!res || res.statusCode !== 200) return null;
  return { body: res.stream, type: res.blob.contentType || "application/octet-stream" };
}
