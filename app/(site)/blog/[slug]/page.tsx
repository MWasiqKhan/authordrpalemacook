// Blog posts written from /admin. Same layout as the original articles (generated from the static UI).
import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArticleBody, PostCard } from "@/components/CmsBlocks";
import { SentForm } from "@/components/SentForm";
import { d } from "@/lib/delay";
import { book } from "@/lib/site";
import { publicPosts } from "@/lib/store";

export const revalidate = 3600;

const find = async (slug: string) => {
  const posts = await publicPosts().catch(() => []);
  return { post: posts.find((p) => p.slug === slug), others: posts.filter((p) => p.slug !== slug).slice(0, 2) };
};

export async function generateStaticParams() {
  return (await publicPosts().catch(() => [])).map((p) => ({ slug: p.slug }));
}

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const { post } = await find((await params).slug);
  if (!post) return {};
  return {
    title: post.title,
    description: post.excerpt,
    openGraph: { type: "article", title: post.title, description: post.excerpt, ...(post.cover ? { images: [post.cover] } : {}) },
  };
}

export default async function CmsArticlePage({ params }: { params: Promise<{ slug: string }> }) {
  const { post, others } = await find((await params).slug);
  if (!post) notFound();
  return (
    <>
      {/* ============ PAGE HERO ============ */}
      <section className="phero phero--post">
        <img className="phero__mark" src="/images/logo-monogram.png" alt="" aria-hidden="true" width="512" height="512" />
        <img className="leaves leaves--tl" src="/images/leaf-green-a-l.png" alt="" aria-hidden="true" width="700" height="470" />
        <img className="leaves leaves--pr" src="/images/leaf-gold-a.png" alt="" aria-hidden="true" width="700" height="470" />
        <div className="phero__in">
          <p className="crumbs up" style={d(".05s")}><Link href="/">Home</Link><span>/</span><Link href="/blog">Blog</Link><span>/</span>{post.tag}</p>
          <h1 className="phero__title up" style={d(".15s")}>{post.title}</h1>
          <p className="phero__sub up" style={d(".3s")}><span className="post__tag">{post.tag}</span> {post.readMins} min read &bull; By Dr. Palema Cook</p>
        </div>
        <svg className="phero__wave" viewBox="0 0 1600 120" preserveAspectRatio="none" aria-hidden="true">
          <path d="M0 70C300 120 620 118 900 82C1140 52 1380 40 1600 64V120H0Z" fill="#FBF4E6" />
          <path className="wl" d="M0 62C300 112 620 110 900 74C1140 44 1380 32 1600 56" fill="none" stroke="url(#gold-line)" strokeWidth="2.5" />
          <path className="wl wl--2" d="M0 80C320 126 640 124 920 90C1160 62 1400 52 1600 76" fill="none" stroke="url(#gold-line)" strokeWidth="1.2" />
        </svg>
      </section>

      {/* ============ ARTICLE ============ */}
      <article className="article">
        <div className="article__body rv">
          {post.cover && <img src={post.cover} alt="" style={{ width: "100%", borderRadius: 14, marginBottom: 30 }} />}
          <ArticleBody text={post.body} />
        </div>
        <aside className="authorbox rv">
          <img src="/images/author-portrait.jpg" alt="Dr. Palema Cook" width="864" height="1080" loading="lazy" />
          <div>
            <p className="eyebrow">Written by</p>
            <h3>Dr. Palema Cook</h3>
            <p>Author, writer and inspirational speaker helping readers think big and live abundantly.</p>
            <div className="authorbox__links">
              <Link href="/about" className="post__more">About Dr. Cook <svg><use href="#i-arrow" /></svg></Link>
              <a href={book.paperback} target="_blank" rel="noopener" className="post__more">Get the Book on Amazon <svg><use href="#i-arrow" /></svg></a>
            </div>
          </div>
        </aside>
      </article>

      {/* ============ MORE ============ */}
      <section className="blog blog--related">
        <div className="sec-head sec-head--sm rv">
          <h2 className="h2"><i></i>Keep Reading<i></i></h2>
        </div>
        <div className="blog__grid blog__grid--2">
          {others.map((p) => <PostCard key={p.id} post={p} />)}
          {others.length < 2 && (
            <Link href="/blog/your-mind-is-an-acre-of-land" className="post rv">
              <span className="post__img post__img--1"><img className="post__leaf" src="/images/leaf-gold-a.png" alt="" width="700" height="470" /></span>
              <span className="post__meta"><span className="post__tag">Mindset</span><small>5 min read</small></span>
              <h3>Your Mind Is a Powerful Acre of Land</h3>
              <p>Why the thoughts you plant each day shape the harvest you will one day see.</p>
              <span className="post__more">Read Article <svg><use href="#i-arrow" /></svg></span>
            </Link>
          )}
          {others.length < 1 && (
            <Link href="/blog/true-wealth-begins-within" className="post rv">
              <span className="post__img post__img--3"><img className="post__leaf" src="/images/leaf-gold-b-l.png" alt="" width="700" height="523" /></span>
              <span className="post__meta"><span className="post__tag">Abundance</span><small>5 min read</small></span>
              <h3>True Wealth Begins Within</h3>
              <p>A fuller picture of abundance: purpose, peace and the people around you.</p>
              <span className="post__more">Read Article <svg><use href="#i-arrow" /></svg></span>
            </Link>
          )}
        </div>
      </section>

      {/* ============ NEWSLETTER ============ */}
      <section className="newsband" id="newsletter">
        <img className="leaves leaves--tl2" src="/images/leaf-gold-b-l.png" alt="" aria-hidden="true" width="700" height="523" />
        <img className="leaves leaves--br2" src="/images/leaf-gold-a.png" alt="" aria-hidden="true" width="700" height="470" />
        <div className="news rv">
          <div className="news__head"><svg><use href="#i-letter" /></svg><h2>Join Our Newsletter</h2></div>
          <p>Get new articles, book updates and motivational tips delivered to your inbox.</p>
          <SentForm className="news__form">
            <label className="sr-only" htmlFor="nl-email">Your email address</label>
            <input id="nl-email" type="email" placeholder="Your Email Address" required />
            <button type="submit" className="pill pill--green">Subscribe</button>
            <span className="ok">Thank you for subscribing.</span>
          </SentForm>
        </div>
      </section>
    </>
  );
}
