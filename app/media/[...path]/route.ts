import { readMedia } from "@/lib/store";

// Serves images uploaded from /admin (blog covers, announcement images) out of the Blob store.
export async function GET(_: Request, { params }: { params: Promise<{ path: string[] }> }) {
  const { path } = await params;
  const pathname = `media/${path.join("/")}`;
  if (!/^media\/[\w.-]+$/.test(pathname)) return new Response("Not found", { status: 404 });
  const file = await readMedia(pathname).catch(() => null);
  if (!file) return new Response("Not found", { status: 404 });
  return new Response(file.body, {
    headers: {
      "Content-Type": file.type,
      // file names carry a random suffix, so a file never changes
      "Cache-Control": "public, max-age=31536000, immutable",
    },
  });
}
