import Link from "next/link";
import { fmtDate } from "@/lib/format";
import { readMessages } from "@/lib/store";
import { deleteMessage, markMessage } from "../../actions";

const VIEWS = [
  ["all", "All"],
  ["unread", "Unread"],
  ["contact", "Contact"],
  ["newsletter", "Newsletter"],
] as const;

export default async function Messages({ searchParams }: { searchParams: Promise<{ view?: string }> }) {
  const { view = "all" } = await searchParams;
  const all = await readMessages().catch(() => []);
  const list = all.filter((m) =>
    view === "unread" ? !m.read : view === "contact" ? m.kind === "contact" : view === "newsletter" ? m.kind === "newsletter" : true,
  );
  const back = view === "all" ? "" : `?view=${view}`;
  return (
    <>
      <div className="adm-head">
        <div>
          <h1>Messages</h1>
          <p>Everything sent through the contact and newsletter forms on the website.</p>
        </div>
        <a href="/admin/export" className="adm-btn adm-btn--line">Download subscribers (CSV)</a>
      </div>
      <div className="adm-tabs">
        {VIEWS.map(([key, label]) => (
          <Link key={key} href={key === "all" ? "/admin/messages" : `/admin/messages?view=${key}`} className={view === key ? "on" : ""}>
            {label}
          </Link>
        ))}
      </div>
      {list.length === 0 && <div className="adm-card adm-empty">No messages here.</div>}
      {list.map((m) => {
        const text = m.fields.find((f) => /message/i.test(f.label))?.value;
        return (
          <details key={m.id} className={m.read ? "adm-msg" : "adm-msg unread"}>
            <summary>
              <span>
                <b>{m.name || m.email || "Visitor"}</b>{" "}
                {m.kind === "newsletter" ? <span className="adm-badge adm-badge--news">Newsletter</span> : <span className="adm-badge">Contact</span>}{" "}
                {!m.read && <span className="adm-badge adm-badge--new">New</span>}
              </span>
              <small>{fmtDate(m.date, true)}</small>
              <span className="adm-msg__prev">{m.kind === "newsletter" ? `${m.email} subscribed` : text || m.email}</span>
            </summary>
            <div className="adm-msg__body">
              <dl>
                {m.fields.map((f, i) => (
                  <div key={i} style={{ display: "contents" }}>
                    <dt>{f.label}</dt>
                    <dd>{f.value || "—"}</dd>
                  </div>
                ))}
                <dt>Sent from</dt>
                <dd>{m.page || "—"}</dd>
              </dl>
              <div className="adm-row">
                {m.email && <a className="adm-btn adm-btn--sm" href={`mailto:${m.email}`}>Reply by email</a>}
                <form action={markMessage}>
                  <input type="hidden" name="pathname" value={m.pathname} />
                  <input type="hidden" name="read" value={m.read ? "0" : "1"} />
                  <input type="hidden" name="back" value={back} />
                  <button className="adm-btn adm-btn--line adm-btn--sm">{m.read ? "Mark as unread" : "Mark as read"}</button>
                </form>
                <form action={deleteMessage}>
                  <input type="hidden" name="pathname" value={m.pathname} />
                  <input type="hidden" name="back" value={back} />
                  <button className="adm-btn adm-btn--red adm-btn--sm">Delete</button>
                </form>
              </div>
            </div>
          </details>
        );
      })}
    </>
  );
}
