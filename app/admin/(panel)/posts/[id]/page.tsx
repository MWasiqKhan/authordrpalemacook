import Link from "next/link";
import { notFound } from "next/navigation";
import { readPosts } from "@/lib/store";
import { savePost } from "../../../actions";

const TAGS = ["Mindset", "Habits", "Abundance", "Faith", "Purpose", "Book News", "Life"];

export default async function EditPost({
  params,
  searchParams,
}: {
  params: Promise<{ id: string }>;
  searchParams: Promise<{ error?: string }>;
}) {
  const { id } = await params;
  const { error } = await searchParams;
  const post = id === "new" ? null : (await readPosts()).find((p) => p.id === id);
  if (id !== "new" && !post) notFound();
  return (
    <>
      <div className="adm-head">
        <div>
          <h1>{post ? "Edit blog post" : "New blog post"}</h1>
          <p>Write the article below. It goes live on the website when “Published” is ticked.</p>
        </div>
        <Link href="/admin/posts" className="adm-btn adm-btn--line">← Back to posts</Link>
      </div>
      {error && <div className="adm-note adm-note--err">{error}</div>}
      <form action={savePost} className="adm-card adm-form">
        <input type="hidden" name="id" value={post?.id ?? ""} />
        <label>
          Title
          <input type="text" name="title" defaultValue={post?.title} required maxLength={160} placeholder="e.g. Five Thoughts That Change Everything" />
        </label>
        <div className="adm-grid2">
          <label>
            Category
            <input type="text" name="tag" list="tags" defaultValue={post?.tag ?? "Mindset"} maxLength={40} />
            <datalist id="tags">
              {TAGS.map((t) => <option key={t} value={t} />)}
            </datalist>
          </label>
          <label>
            Cover image <small>(JPG, PNG or WebP, under 4 MB)</small>
            <input type="file" name="cover" accept="image/*" />
          </label>
        </div>
        {post?.cover && (
          <div className="adm-cur">
            <img src={post.cover} alt="" />
            <label className="adm-check"><input type="checkbox" name="cover_remove" /> Remove this image</label>
          </div>
        )}
        <label>
          Short summary <small>(shown on the blog card; leave empty to use the first paragraph)</small>
          <textarea name="excerpt" defaultValue={post?.excerpt} maxLength={300} style={{ minHeight: 70 }} />
        </label>
        <label>
          Article
          <textarea name="body" className="adm-big" defaultValue={post?.body} required placeholder={"Write your article here.\n\nLeave an empty line between paragraphs.\n\n## A heading\n\n> A highlighted quote"} />
          <p className="adm-help">Empty line = new paragraph · start a line with <b>##</b> for a heading · start a line with <b>&gt;</b> for a highlighted quote.</p>
        </label>
        <label className="adm-check">
          <input type="checkbox" name="published" defaultChecked={post ? post.published : true} /> Published (visible on the website)
        </label>
        <div className="adm-row">
          <button className="adm-btn" type="submit">Save post</button>
          <Link href="/admin/posts" className="adm-btn adm-btn--line">Cancel</Link>
        </div>
      </form>
    </>
  );
}
