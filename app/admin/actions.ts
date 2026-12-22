"use server";

import { revalidatePath, revalidateTag } from "next/cache";
import { redirect } from "next/navigation";
import { checkLogin, endSession, requireAdmin, startSession } from "@/lib/auth";
import {
  CONTENT_TAG,
  deleteBlob,
  newId,
  readAnnouncements,
  readPosts,
  saveAnnouncements,
  savePosts,
  setMessageRead,
  uploadImage,
  type Announcement,
  type Post,
} from "@/lib/store";

const STATIC_SLUGS = ["your-mind-is-an-acre-of-land", "positive-loops-small-habits-big-fruit", "true-wealth-begins-within"];
const MAX_IMAGE = 4 * 1024 * 1024;

const str = (fd: FormData, k: string, max = 300) => String(fd.get(k) ?? "").trim().slice(0, max);

const refresh = () => {
  revalidateTag(CONTENT_TAG, { expire: 0 });
  revalidatePath("/", "layout");
};

async function imageFrom(fd: FormData, field: string, current: string) {
  if (fd.get(`${field}_remove`) === "on") current = "";
  const file = fd.get(field);
  if (file instanceof File && file.size > 0) {
    if (!file.type.startsWith("image/")) throw new Error("Please upload an image file (JPG, PNG or WebP).");
    if (file.size > MAX_IMAGE) throw new Error("Image is too large. Please keep it under 4 MB.");
    return uploadImage(file);
  }
  return current;
}

/* ---------- login ---------- */
export async function login(_: string | null, fd: FormData): Promise<string | null> {
  if (checkLogin(str(fd, "email"), String(fd.get("password") ?? ""))) {
    await startSession();
    redirect("/admin");
  }
  await new Promise((r) => setTimeout(r, 900)); // slow down password guessing
  return "Wrong email or password.";
}

export async function logout() {
  await endSession();
  redirect("/admin/login");
}

/* ---------- blog posts ---------- */
const slugify = (s: string) =>
  s.toLowerCase().replace(/['’]/g, "").replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "").slice(0, 70) || "post";

export async function savePost(fd: FormData) {
  await requireAdmin();
  const posts = await readPosts();
  const id = str(fd, "id");
  const old = posts.find((p) => p.id === id);
  const title = str(fd, "title", 160);
  const body = str(fd, "body", 60000);
  if (!title || !body) redirect(`/admin/posts/${old ? old.id : "new"}?error=${encodeURIComponent("Title and article text are required.")}`);

  let cover = old?.cover ?? "";
  try {
    cover = await imageFrom(fd, "cover", cover);
  } catch (e) {
    redirect(`/admin/posts/${old ? old.id : "new"}?error=${encodeURIComponent((e as Error).message)}`);
  }

  let slug = old?.slug ?? slugify(title);
  if (!old) {
    const taken = new Set([...STATIC_SLUGS, ...posts.map((p) => p.slug)]);
    for (let i = 2; taken.has(slug); i++) slug = `${slugify(title)}-${i}`;
  }
  const words = body.split(/\s+/).filter(Boolean).length;
  const post: Post = {
    id: old?.id ?? newId(),
    slug,
    title,
    tag: str(fd, "tag", 40) || "Mindset",
    excerpt: str(fd, "excerpt", 300) || body.replace(/^(##|>)\s*/gm, "").split(/\n\s*\n/)[0].slice(0, 180),
    body,
    cover,
    readMins: Math.max(1, Math.round(words / 200)),
    date: old?.date ?? new Date().toISOString(),
    published: fd.get("published") === "on",
  };
  await savePosts(old ? posts.map((p) => (p.id === old.id ? post : p)) : [post, ...posts]);
  refresh();
  redirect("/admin/posts?saved=1");
}

export async function deletePost(fd: FormData) {
  await requireAdmin();
  const id = str(fd, "id");
  await savePosts((await readPosts()).filter((p) => p.id !== id));
  refresh();
  redirect("/admin/posts?deleted=1");
}

/* ---------- announcements ---------- */
export async function saveAnnouncement(fd: FormData) {
  await requireAdmin();
  const items = await readAnnouncements();
  const id = str(fd, "id");
  const old = items.find((a) => a.id === id);
  const back = `/admin/announcements${old ? `?edit=${old.id}` : ""}`;
  const title = str(fd, "title", 160);
  if (!title) redirect(`${back}${old ? "&" : "?"}error=${encodeURIComponent("Title is required.")}`);

  let image = old?.image ?? "";
  try {
    image = await imageFrom(fd, "image", image);
  } catch (e) {
    redirect(`${back}${old ? "&" : "?"}error=${encodeURIComponent((e as Error).message)}`);
  }
  let linkUrl = str(fd, "linkUrl", 500);
  if (linkUrl && !/^(https?:\/\/|\/)/i.test(linkUrl)) linkUrl = `https://${linkUrl}`;
  const item: Announcement = {
    id: old?.id ?? newId(),
    title,
    text: str(fd, "text", 1500),
    image,
    linkLabel: str(fd, "linkLabel", 60),
    linkUrl,
    active: fd.get("active") === "on",
    date: old?.date ?? new Date().toISOString(),
  };
  await saveAnnouncements(old ? items.map((a) => (a.id === old.id ? item : a)) : [item, ...items]);
  refresh();
  redirect("/admin/announcements?saved=1");
}

export async function toggleAnnouncement(fd: FormData) {
  await requireAdmin();
  const id = str(fd, "id");
  await saveAnnouncements((await readAnnouncements()).map((a) => (a.id === id ? { ...a, active: !a.active } : a)));
  refresh();
  redirect("/admin/announcements");
}

export async function deleteAnnouncement(fd: FormData) {
  await requireAdmin();
  const id = str(fd, "id");
  await saveAnnouncements((await readAnnouncements()).filter((a) => a.id !== id));
  refresh();
  redirect("/admin/announcements?deleted=1");
}

/* ---------- messages ---------- */
const messagePath = (fd: FormData) => {
  const p = str(fd, "pathname", 200);
  if (!/^messages\/[\w-]+\.json$/.test(p)) throw new Error("bad message");
  return p;
};

export async function markMessage(fd: FormData) {
  await requireAdmin();
  await setMessageRead(messagePath(fd), fd.get("read") === "1");
  revalidatePath("/admin", "layout"); // unread count in the sidebar
  redirect(`/admin/messages${str(fd, "back", 100)}`);
}

export async function deleteMessage(fd: FormData) {
  await requireAdmin();
  await deleteBlob(messagePath(fd));
  revalidatePath("/admin", "layout");
  redirect(`/admin/messages${str(fd, "back", 100)}`);
}
