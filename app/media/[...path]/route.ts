import { readMedia } from "@/lib/store";

// Serves images uploaded from /admin (blog covers, announcement images) out of the Blob store.
export async function GET(_: Request, { params }: { params: Promise<{ path: string[] }> }) {
  const { path } = await params;
  const pathname = `media/${path.join("/")}`;
  if (!/^media\/[\w.-]+$/.test(pathname)) return new Response("Not found", { status: 404 });
  const res = await readMedia(pathname).catch(() => null);
  if (!res || res.statusCode !== 200) return new Response("Not found", { status: 404 });
  return new Response(res.stream, {
    headers: {
      "Content-Type": res.blob.contentType || "application/octet-stream",
      // file names carry a random suffix, so a file never changes
      "Cache-Control": "public, max-age=31536000, immutable",
    },
  });
}
