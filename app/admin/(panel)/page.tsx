import Link from "next/link";
import { fmtDate } from "@/lib/format";
import { readAnnouncements, readMessages, readPosts, type Message } from "@/lib/store";

export default async function Dashboard() {
  const [messages, posts, announcements] = await Promise.all([
    readMessages().catch(() => []),
    readPosts().catch(() => []),
    readAnnouncements().catch(() => []),
  ]);
  const unread = messages.filter((m) => !m.read).length;
  const subscribers = messages.filter((m) => m.kind === "newsletter").length;
  return (
    <>
      <div className="adm-head">
        <div>
          <h1>Welcome back, Dr. Cook</h1>
          <p>Messages from your website, your blog and your announcements in one place.</p>
        </div>
        <div className="adm-row">
          <Link href="/admin/posts/new" className="adm-btn">+ New blog post</Link>
          <Link href="/admin/announcements" className="adm-btn adm-btn--line">+ New announcement</Link>
        </div>
      </div>
      <div className="adm-stats">
        <Link href="/admin/messages?view=unread" className="adm-stat"><b>{unread}</b><span>Unread messages</span></Link>
        <Link href="/admin/messages?view=contact" className="adm-stat"><b>{messages.length - subscribers}</b><span>Contact messages</span></Link>
        <Link href="/admin/messages?view=newsletter" className="adm-stat"><b>{subscribers}</b><span>Newsletter subscribers</span></Link>
        <Link href="/admin/posts" className="adm-stat"><b>{posts.filter((p) => p.published).length}</b><span>Published blog posts</span></Link>
        <Link href="/admin/announcements" className="adm-stat"><b>{announcements.filter((a) => a.active).length}</b><span>Live announcements</span></Link>
      </div>
      <div className="adm-card">
        <div className="adm-head" style={{ marginBottom: 8 }}>
          <h2 style={{ margin: 0 }}>Latest messages</h2>
          <Link href="/admin/messages" className="adm-btn adm-btn--line adm-btn--sm">Open inbox</Link>
        </div>
        {messages.length === 0 ? (
          <p className="adm-empty">No messages yet. When someone uses the contact form or subscribes, it shows up here.</p>
        ) : (
          <table className="adm-table">
            <tbody>
              {messages.slice(0, 6).map((m) => (
                <tr key={m.id}>
                  <td>
                    <b>{m.name || m.email || "Visitor"}</b>{" "}
                    {!m.read && <span className="adm-badge adm-badge--new">New</span>}
                    <div className="adm-help">{m.kind === "newsletter" ? "Subscribed to the newsletter" : preview(m)}</div>
                  </td>
                  <td className="adm-hide" style={{ whiteSpace: "nowrap", color: "#7A7468" }}>{fmtDate(m.date, true)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>
    </>
  );
}

function preview(m: Message) {
  const msg = m.fields.find((f) => /message/i.test(f.label)) ?? m.fields[m.fields.length - 1];
  return msg?.value.slice(0, 120) ?? "";
}
