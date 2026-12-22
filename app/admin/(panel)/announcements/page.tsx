import Link from "next/link";
import { fmtDate } from "@/lib/format";
import { readAnnouncements } from "@/lib/store";
import { deleteAnnouncement, saveAnnouncement, toggleAnnouncement } from "../../actions";

export default async function Announcements({
  searchParams,
}: {
  searchParams: Promise<{ edit?: string; saved?: string; deleted?: string; error?: string }>;
}) {
  const { edit, saved, deleted, error } = await searchParams;
  const items = (await readAnnouncements().catch(() => [])).sort((a, b) => b.date.localeCompare(a.date));
  const cur = edit ? items.find((a) => a.id === edit) : undefined;
  return (
    <>
      <div className="adm-head">
        <div>
          <h1>Announcements</h1>
          <p>New book coming, a book signing, an event: live announcements show as a banner on the home page.</p>
        </div>
      </div>
      {saved && <div className="adm-note adm-note--ok">Announcement saved.</div>}
      {deleted && <div className="adm-note adm-note--ok">Announcement deleted.</div>}
      {error && <div className="adm-note adm-note--err">{error}</div>}

      <form action={saveAnnouncement} className="adm-card adm-form" key={cur?.id ?? "new"}>
        <h2>{cur ? "Edit announcement" : "New announcement"}</h2>
        <input type="hidden" name="id" value={cur?.id ?? ""} />
        <label>
          Title
          <input type="text" name="title" defaultValue={cur?.title} required maxLength={160} placeholder="e.g. Coming Soon: Book Two of Think Big and Live Abundantly" />
        </label>
        <label>
          Text
          <textarea name="text" defaultValue={cur?.text} maxLength={1500} placeholder="A few lines about the new book or event." />
        </label>
        <div className="adm-grid2">
          <label>
            Button text <small>(optional)</small>
            <input type="text" name="linkLabel" defaultValue={cur?.linkLabel} maxLength={60} placeholder="e.g. Pre-order on Amazon" />
          </label>
          <label>
            Button link <small>(optional)</small>
            <input type="text" name="linkUrl" defaultValue={cur?.linkUrl} maxLength={500} placeholder="https://www.amazon.com/..." />
          </label>
        </div>
        <label>
          Image <small>(optional: book cover or event photo, under 4 MB)</small>
          <input type="file" name="image" accept="image/*" />
        </label>
        {cur?.image && (
          <div className="adm-cur">
            <img src={cur.image} alt="" />
            <label className="adm-check"><input type="checkbox" name="image_remove" /> Remove this image</label>
          </div>
        )}
        <label className="adm-check">
          <input type="checkbox" name="active" defaultChecked={cur ? cur.active : true} /> Show on the website
        </label>
        <div className="adm-row">
          <button className="adm-btn" type="submit">{cur ? "Save changes" : "Add announcement"}</button>
          {cur && <Link href="/admin/announcements" className="adm-btn adm-btn--line">Cancel</Link>}
        </div>
      </form>

      <div className="adm-card">
        <h2>All announcements</h2>
        {items.length === 0 ? (
          <p className="adm-empty">No announcements yet.</p>
        ) : (
          <table className="adm-table">
            <tbody>
              {items.map((a) => (
                <tr key={a.id}>
                  <td className="adm-hide">
                    {a.image ? <img className="adm-thumb" src={a.image} alt="" /> : <span className="adm-thumb" style={{ display: "block" }} />}
                  </td>
                  <td>
                    <b>{a.title}</b>
                    <div className="adm-help">{fmtDate(a.date)}</div>
                  </td>
                  <td>{a.active ? <span className="adm-badge adm-badge--on">Live</span> : <span className="adm-badge">Hidden</span>}</td>
                  <td>
                    <div className="adm-row" style={{ justifyContent: "flex-end" }}>
                      <form action={toggleAnnouncement}>
                        <input type="hidden" name="id" value={a.id} />
                        <button className="adm-btn adm-btn--line adm-btn--sm">{a.active ? "Hide" : "Show"}</button>
                      </form>
                      <Link className="adm-btn adm-btn--sm" href={`/admin/announcements?edit=${a.id}`}>Edit</Link>
                      <form action={deleteAnnouncement}>
                        <input type="hidden" name="id" value={a.id} />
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
    </>
  );
}
