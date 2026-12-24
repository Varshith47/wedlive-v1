"use client";
import { useState, useEffect } from "react";
import { supabase, type Wedding } from "@/lib/data";
import { details } from "@/lib/celebration";
import { Button } from "./ui/button";
type Reply = {
  id: string;
  guest: string;
  wish: string;
  attending: number;
  approved: boolean;
  event_id: string;
};
const local = () =>
  JSON.parse(localStorage.getItem("wl-replies") || "[]") as Reply[];
export function Guestbook({
  w,
  demo,
  preview,
}: {
  w: Wedding;
  demo: boolean;
  preview: boolean;
}) {
  const [rows, set] = useState<Reply[]>([]),
    [msg, note] = useState(""),
    [sent, done] = useState(false),
    [ready, enable] = useState(false);
  const book = details(w).book;
  useEffect(() => {
    if (preview) return;
    if (demo) {
      set(local().filter((r) => r.event_id === w.id && r.approved));
      enable(true);
      return;
    }
    if (!supabase) return;
    const k = "seen:" + w.id;
    if (!sessionStorage.getItem(k))
      supabase
        .rpc("wl_guest", { eid: w.id, action: "view" })
        .then(({ error }) => {
          if (!error) sessionStorage.setItem(k, "1");
        });
    if (book)
      supabase
        .rpc("wl_guest", { eid: w.id, action: "list" })
        .then(({ data, error }) => {
          if (!error) {
            enable(true);
            set(data);
          }
        });
  }, [w.id, book, preview, demo]);
  if (!book) return null;
  return (
    <div className="panel guestbook">
      <h2>RSVP &amp; wishes</h2>
      {preview ? (
        <p>Guest responses open on the published page after database setup.</p>
      ) : !ready ? (
        <p>
          Online responses are currently unavailable. Please contact the hosts.
        </p>
      ) : (
        !sent && (
          <form
            onSubmit={async (e) => {
              e.preventDefault();
              const f = new FormData(e.currentTarget),
                guest = String(f.get("guest")).trim(),
                wish = String(f.get("wish")).trim(),
                attending = Number(f.get("seats"));
              if (!guest) return note("Enter your name.");
              done(true);
              if (demo)
                localStorage.setItem(
                  "wl-replies",
                  JSON.stringify([
                    ...local(),
                    {
                      guest,
                      wish,
                      attending,
                      event_id: w.id,
                      id: crypto.randomUUID(),
                      approved: false,
                    },
                  ]),
                );
              else {
                const r = await supabase!.rpc("wl_guest", {
                  eid: w.id,
                  action: "reply",
                  visitor: guest,
                  body: wish,
                  seats: attending,
                });
                if (r.error) {
                  done(false);
                  note("Unable to submit. Try again later.");
                  return;
                }
              }
              note(
                demo
                  ? "Demo response saved to this browser only."
                  : "Thank you! Your response was received.",
              );
            }}
          >
            <label>
              Your name
              <input required name="guest" maxLength={70} />
            </label>
            <label>
              Guests attending, including you (0 if unable to attend)
              <input
                name="seats"
                type="number"
                required
                min={0}
                max={12}
                defaultValue={1}
              />
            </label>
            <label>
              Optional public wish
              <textarea maxLength={400} name="wish" />
            </label>
            <p>
              Only your name and wish may appear after approval. Attendance
              stays private.
              {demo ? " Demo only. Replies stay in this browser." : ""}
            </p>
            <Button>Send response</Button>
          </form>
        )
      )}
      <p role="status">{msg}</p>
      {rows.map((r, i) => (
        <blockquote key={i}>
          {r.wish} — {r.guest}
        </blockquote>
      ))}
    </div>
  );
}
export function Inbox({ events, demo }: { events: Wedding[]; demo: boolean }) {
  const [rows, set] = useState<Reply[]>([]),
    [views, hits] = useState<{ event_id: string; hits: number }[]>([]),
    [msg, note] = useState(""),
    [selected, pick] = useState("");
  useEffect(() => {
    if (demo) {
      set(local());
      return;
    }
    if (supabase)
      Promise.all([
        supabase
          .from("wl_responses")
          .select("*")
          .order("created_at", { ascending: false }),
        supabase.from("wl_views").select("*"),
      ]).then(([r, v]) => {
        if (r.error || v.error)
          note(
            "Guest reporting unavailable. Check the V5 database migration and your connection.",
          );
        else {
          set(r.data);
          hits(v.data);
        }
      });
  }, [demo]);
  const list = rows.filter(
    (r) =>
      events.some((e) => e.id === r.event_id) &&
      (!selected || r.event_id === selected),
  );
  async function moderate(r: Reply, drop = false) {
    if (!demo) {
      const res = await (
        drop
          ? supabase!.from("wl_responses").delete()
          : supabase!.from("wl_responses").update({ approved: !r.approved })
      )
        .eq("id", r.id)
        .select("id");
      if (!res.data?.length) return note("Unable to update response.");
    }
    const next = drop
      ? rows.filter((x) => x.id !== r.id)
      : rows.map((x) => (x.id === r.id ? { ...x, approved: !r.approved } : x));
    if (demo) localStorage.setItem("wl-replies", JSON.stringify(next));
    set(next);
  }
  return (
    <section className="dashboard">
      <div className="page-heading">
        <h1>Guest activity</h1>
      </div>
      <div className="panel">
        <label>
          Event
          <select value={selected} onChange={(e) => pick(e.target.value)}>
            <option value="">All events</option>
            {events.map((e) => (
              <option key={e.id} value={e.id}>
                {e.bride} &amp; {e.groom}
              </option>
            ))}
          </select>
        </label>
        {msg && <p className="error">{msg}</p>}
        <div className="stats">
          <div>
            <span>Page visits</span>
            <strong>
              {demo || msg
                ? "—"
                : views
                    .filter((v) => !selected || v.event_id === selected)
                    .reduce((n, x) => n + Number(x.hits), 0)}
            </strong>
          </div>
          <div>
            <span>Replies</span>
            <strong>{list.length}</strong>
          </div>
          <div>
            <span>Attending</span>
            <strong>{list.reduce((n, r) => n + r.attending, 0)}</strong>
          </div>
        </div>
        <p>
          Visits count guest browser sessions, not simultaneous viewers. Showing
          up to 1,000 latest replies.
        </p>
        {list.map((r) => {
          const w = events.find((e) => e.id === r.event_id)!;
          return (
            <div key={r.id} className="reply">
              <strong>
                {r.guest} · {r.attending} attending
              </strong>
              <p>
                {w.bride} &amp; {w.groom} · {r.wish || "RSVP only"}
              </p>
              {r.wish && (
                <Button size="sm" variant="outline" onClick={() => moderate(r)}>
                  {r.approved ? "Hide wish" : "Approve wish"}
                </Button>
              )}{" "}
              <Button
                size="sm"
                variant="ghost"
                onClick={() => {
                  if (window.confirm("Remove this response?"))
                    moderate(r, true);
                }}
              >
                Remove
              </Button>
            </div>
          );
        })}
      </div>
    </section>
  );
}
