import Link from "next/link";
import { fmtDate } from "@/lib/format";
import { readPosts } from "@/lib/store";
import { deletePost } from "../../actions";

export default async function Posts({ searchParams }: { searchParams: Promise<{ saved?: string; deleted?: string }> }) {
  const { saved, deleted } = await searchParams;
  const posts = (await readPosts().catch(() => [])).sort((a, b) => b.date.localeCompare(a.date));
  return (
    <>
      <div className="adm-head">
        <div>
          <h1>Blog posts</h1>
          <p>New posts appear on the Blog page of the website as soon as you publish them.</p>
        </div>
        <Link href="/admin/posts/new" className="adm-btn">+ New blog post</Link>
      </div>
      {saved && <div className="adm-note adm-note--ok">Post saved.</div>}
      {deleted && <div className="adm-note adm-note--ok">Post deleted.</div>}
      <div className="adm-card">
        {posts.length === 0 ? (
          <p className="adm-empty">No posts yet. Click “New blog post” to write the first one.</p>
        ) : (
          <table className="adm-table">
            <thead>
              <tr>
                <th className="adm-hide"></th>
                <th>Title</th>
                <th className="adm-hide">Date</th>
                <th>Status</th>
                <th></th>
              </tr>
            </thead>
            <tbody>
              {posts.map((p) => (
                <tr key={p.id}>
                  <td className="adm-hide">
                    {p.cover ? <img className="adm-thumb" src={p.cover} alt="" /> : <span className="adm-thumb" style={{ display: "block" }} />}
                  </td>
                  <td>
                    <b>{p.title}</b>
                    <div className="adm-help">{p.tag} · {p.readMins} min read</div>
                  </td>
                  <td className="adm-hide" style={{ whiteSpace: "nowrap" }}>{fmtDate(p.date)}</td>
                  <td>{p.published ? <span className="adm-badge adm-badge--on">Published</span> : <span className="adm-badge">Draft</span>}</td>
                  <td>
                    <div className="adm-row" style={{ justifyContent: "flex-end" }}>
                      {p.published && <a className="adm-btn adm-btn--line adm-btn--sm" href={`/blog/${p.slug}`} target="_blank">View</a>}
                      <Link className="adm-btn adm-btn--sm" href={`/admin/posts/${p.id}`}>Edit</Link>
                      <form action={deletePost}>
                        <input type="hidden" name="id" value={p.id} />
                        <button className="adm-btn adm-btn--red adm-btn--sm">Delete</button>
                      </form>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>
      <p className="adm-help">The three original articles on the website stay as they are; this list shows the posts you add here.</p>
    </>
  );
}
