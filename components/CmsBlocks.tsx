import Link from "next/link";
import { Children, type ReactNode } from "react";
import { activeAnnouncements, publicPosts, type Post } from "@/lib/store";

// Content the author adds from /admin, shown inside the pages generated from the static UI.
// scripts/from-static.mjs places these components; they render nothing until there is content.

const safe = async <T,>(load: () => Promise<T[]>) => {
  try {
    return await load();
  } catch (err) {
    console.error("[cms] could not load content", err);
    return [];
  }
};

export function PostCard({ post, meta = true }: { post: Post; meta?: boolean }) {
  return (
    <Link href={`/blog/${post.slug}`} className="post rv">
      {post.cover ? (
        <span className="post__img post__img--cover"><img src={post.cover} alt="" loading="lazy" /></span>
      ) : (
        <span className="post__img post__img--1"><img className="post__leaf" src="/images/leaf-gold-a.png" alt="" width="700" height="470" /></span>
      )}
      {meta ? (
        <span className="post__meta"><span className="post__tag">{post.tag}</span><small>{post.readMins} min read</small></span>
      ) : (
        <span className="post__tag">{post.tag}</span>
      )}
      <h3>{post.title}</h3>
      <p>{post.excerpt}</p>
      <span className="post__more">Read Article <svg><use href="#i-arrow" /></svg></span>
    </Link>
  );
}

/** Home page "From the Blog": newest admin posts first, then the original cards, three in total. */
export async function BlogGrid({ children }: { children: ReactNode }) {
  const posts = (await safe(publicPosts)).slice(0, 3);
  const originals = Children.toArray(children).slice(0, 3 - posts.length);
  return (
    <div className="blog__grid">
      {posts.map((p) => <PostCard key={p.id} post={p} meta={false} />)}
      {originals}
    </div>
  );
}

/** Blog page: the author's new posts above the original articles. */
export async function LatestPosts() {
  const posts = await safe(publicPosts);
  if (!posts.length) return null;
  return (
    <div className="cms-latest">
      <div className="sec-head sec-head--sm rv">
        <h2 className="h2"><i></i>Latest Articles<i></i></h2>
      </div>
      <div className="blog__grid blog__grid--2">
        {posts.map((p) => <PostCard key={p.id} post={p} />)}
      </div>
    </div>
  );
}

/** Home page banner for new books, events and other news. */
export async function Announcements() {
  const items = await safe(activeAnnouncements);
  if (!items.length) return null;
  return (
    <section className="cms-ann">
      {items.map((a) => {
        const external = /^https?:\/\//i.test(a.linkUrl);
        return (
          <div key={a.id} className={a.image ? "cms-ann__card rv" : "cms-ann__card cms-ann__card--text rv"}>
            {a.image && <img className="cms-ann__img" src={a.image} alt="" loading="lazy" />}
            <div className="cms-ann__body">
              <p className="cms-ann__eyebrow">Announcement</p>
              <h2>{a.title}</h2>
              {a.text && a.text.split(/\n+/).map((line, i) => <p key={i}>{line}</p>)}
              {a.linkUrl && (
                <a className="pill pill--gold" href={a.linkUrl} {...(external ? { target: "_blank", rel: "noopener" } : {})}>
                  {a.linkLabel || "Learn More"} <svg><use href="#i-arrow" /></svg>
                </a>
              )}
            </div>
          </div>
        );
      })}
    </section>
  );
}

/** Article text: blank line = paragraph, "## " = heading, "> " = highlighted quote. */
export function ArticleBody({ text }: { text: string }) {
  const blocks = text.replace(/\r/g, "").split(/\n\s*\n/).map((b) => b.trim()).filter(Boolean);
  return (
    <>
      {blocks.map((b, i) => {
        if (b.startsWith("## ")) return <h2 key={i}>{b.slice(3).trim()}</h2>;
        if (b.startsWith(">"))
          return (
            <blockquote key={i} className="pull">
              <svg><use href="#i-quote" /></svg>
              <p>{b.replace(/^>\s?/gm, "")}</p>
            </blockquote>
          );
        return <p key={i} style={{ whiteSpace: "pre-line" }}>{b}</p>;
      })}
    </>
  );
}
