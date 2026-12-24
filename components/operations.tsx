"use client";
import { useEffect, useState } from "react";
import { Button } from "./ui/button";
import { supabase, videoId } from "@/lib/data";
import QRCode from "qrcode";
export const channel = "https://www.youtube.com/@Varshithreddy47";
type Studio = {
  id: string;
  name: string;
  email: string;
  phone: string;
  status: string;
  revenue: number;
  created: string;
};
type Claim = {
  id: string;
  uid: string;
  utr: string;
  status: string;
  amount: number;
  plan: string;
  created: string;
};
type Report = {
  studios: Studio[];
  events: {
    id: string;
    uid: string;
    name: string;
    date: string;
    video: string | null;
    status: string;
    views: number;
    seats: number;
  }[];
  claims: Claim[];
  revenue: number;
};
type Settings = {
  vpa: string;
  merchant: string;
  claims: Claim[];
  streams: string[];
  enforced: boolean;
};
export async function ops<T>(
  cmd: string,
  p: Record<string, unknown> = {},
): Promise<T> {
  if (!supabase) throw Error("Studio service unavailable");
  const { data, error } = await supabase.rpc("wl_operations", { cmd, p });
  if (error)
    throw Error(
      error.code === "23505"
        ? "This reference has already been submitted or approved."
        : error.message,
    );
  return data as T;
}
const money = (x: number) =>
  (x / 100).toLocaleString("en-IN", { style: "currency", currency: "INR" });
export function Access({
  role,
  exit,
  reload,
}: {
  role: string;
  exit: () => void;
  reload: () => void;
}) {
  const [msg, note] = useState(""),
    [busy, lock] = useState(false);
  return (
    <main className="access">
      <section className="panel">
        <span className="eyebrow">WEDLIVE STUDIO</span>
        <h1>
          {
            (
              {
                pending: "Request received",
                new: "Request studio access",
                checking: "Checking access…",
                suspended: "Studio suspended",
                rejected: "Request declined",
                error: "Access unavailable",
              } as Record<string, string>
            )[role]
          }
        </h1>
        {role === "new" ? (
          <form
            className="grid gap-4"
            onSubmit={async (e) => {
              e.preventDefault();
              const f = new FormData(e.currentTarget);
              lock(true);
              try {
                await ops("apply", {
                  name: f.get("title"),
                  phone: f.get("phone"),
                });
                reload();
              } catch (err) {
                note(String(err));
              } finally {
                lock(false);
              }
            }}
          >
            <p>
              Only the administrator can activate a studio. These details are
              used for review.
            </p>
            <label>
              Studio name
              <input name="title" required minLength={2} maxLength={90} />
            </label>
            <label>
              Business phone
              <input
                name="phone"
                type="tel"
                required
                minLength={7}
                maxLength={24}
              />
            </label>
            <Button disabled={busy}>Submit for approval</Button>
          </form>
        ) : (
          <p>
            {role === "pending"
              ? "Your email is verified. Check back after administrator approval."
              : role === "checking"
                ? "Please wait."
                : role === "error"
                  ? "Verify your email and reconnect to retry."
                  : "Contact the administrator for a review."}
          </p>
        )}
        <p role="status">{msg}</p>
        <div className="share-buttons">
          <Button variant="outline" onClick={reload}>
            Refresh status
          </Button>
          <Button variant="ghost" onClick={exit}>
            Sign out
          </Button>
        </div>
      </section>
    </main>
  );
}
export function StudioKey({ event }: { event: string }) {
  const [key, set] = useState(""),
    [msg, note] = useState("");
  useEffect(() => {
    if (!key) return;
    const t = setTimeout(() => set(""), 30000);
    const clear = () => set("");
    document.addEventListener("visibilitychange", clear);
    return () => {
      clearTimeout(t);
      document.removeEventListener("visibilitychange", clear);
    };
  }, [key]);
  return (
    <div className="keybox">
      <b>Private OBS access</b>
      <p>
        YouTube RTMPS · Never share the key with guests. It hides after 30
        seconds.
      </p>
      {key ? (
        <>
          <code>{key}</code>
          <Button onClick={() => set("")} size="sm">
            Hide key
          </Button>
        </>
      ) : (
        <Button
          size="sm"
          variant="outline"
          onClick={async () => {
            try {
              const secret = await ops<string>("key", { event });
              if (!secret) throw Error();
              set(secret);
              note("");
            } catch {
              note("No current assignment. Refresh your account.");
            }
          }}
        >
          Reveal stream key
        </Button>
      )}
      <small>{msg}</small>
    </div>
  );
}
export function Control({ refresh }: { refresh: () => void }) {
  const [r, report] = useState<Report>(),
    [config, settings] = useState<Settings>(),
    [tab, pick] = useState("Studios"),
    [msg, note] = useState(""),
    [busy, lock] = useState(false);
  async function read() {
    const [a, b] = await Promise.all([
      ops<Report>("report"),
      ops<Settings>("settings"),
    ]);
    report(a);
    settings(b);
  }
  useEffect(() => {
    read().catch((e) => note(String(e)));
  }, []);
  async function act(cmd: string, p: Record<string, unknown>, prompt?: string) {
    if (busy || (prompt && !window.confirm(prompt))) return false;
    lock(true);
    note("");
    try {
      await ops(cmd, p);
      await read();
      refresh();
      note("Saved successfully.");
      return true;
    } catch (e) {
      note(String(e));
      return false;
    } finally {
      lock(false);
    }
  }
  const studio = (id: string) =>
    r?.studios.find((x) => x.id === id)?.name || "Administrator";
  return (
    <section className="dashboard ops">
      <div className="page-heading">
        <div>
          <span className="eyebrow">SUPER ADMIN</span>
          <h1>Studio operations</h1>
        </div>
        <Button
          variant="outline"
          onClick={() =>
            read()
              .then(() => note("Updated."))
              .catch((e) => note(String(e)))
          }
        >
          Refresh
        </Button>
      </div>
      {msg && (
        <div className="info-banner" role="status">
          {msg}
        </div>
      )}
      {r && config && (
        <>
          <div className="stats">
            {[
              [
                "Awaiting approval",
                r.studios.filter((x) => x.status === "pending").length,
              ],
              [
                "Active studios",
                r.studios.filter((x) => x.status === "approved").length,
              ],
              [
                "Published events",
                r.events.filter((x) => x.status === "published").length,
              ],
              [
                "Guest visits",
                r.events.reduce((a, e) => a + Number(e.views), 0),
              ],
              [
                "Payments to review",
                r.claims.filter((x) => x.status === "pending").length,
              ],
              ["Confirmed revenue", money(r.revenue)],
            ].map(([k, v]) => (
              <div key={k}>
                <span>{k}</span>
                <strong>{v}</strong>
              </div>
            ))}
          </div>
          <div className="tabs">
            {["Studios", "Broadcasts", "Payments", "Settings"].map((t) => (
              <button
                key={t}
                className={tab === t ? "selected" : ""}
                onClick={() => {
                  pick(t);
                  note("");
                }}
              >
                {t}
              </button>
            ))}
          </div>
          {tab === "Studios" && (
            <div className="panel">
              <h2>Studio applications</h2>
              {!r.studios.length && (
                <p>
                  No applications yet. Applicants must verify their email and
                  submit a request.
                </p>
              )}
              {r.studios.map((s) => (
                <article key={s.id} className="reply">
                  <b>
                    {s.name} · {s.status}
                  </b>
                  <p>
                    {s.email} · {s.phone}
                  </p>
                  <p>
                    {r.events.filter((x) => x.uid === s.id).length} events ·{" "}
                    {money(s.revenue)} received
                  </p>
                  {s.status === "approved" ? (
                    <Button
                      disabled={busy}
                      variant="destructive"
                      onClick={() =>
                        act(
                          "decide",
                          { id: s.id, status: "suspended" },
                          "Suspend this studio, unpublish its events, remove its listing and remove key access? Reset issued keys in YouTube Studio as well.",
                        )
                      }
                    >
                      Suspend
                    </Button>
                  ) : (
                    <Button
                      disabled={busy}
                      onClick={() =>
                        act(
                          "decide",
                          { id: s.id, status: "approved" },
                          "Approve " + s.name + " for " + s.email + "?",
                        )
                      }
                    >
                      Approve studio
                    </Button>
                  )}
                  {s.status === "pending" && (
                    <Button
                      variant="outline"
                      disabled={busy}
                      onClick={() =>
                        act(
                          "decide",
                          { id: s.id, status: "rejected" },
                          "Reject this request?",
                        )
                      }
                    >
                      Reject
                    </Button>
                  )}
                </article>
              ))}
            </div>
          )}
          {tab === "Broadcasts" && (
            <div className="panel">
              <h2>YouTube broadcasts</h2>
              <div className="flex gap-3 flex-wrap">
                <a
                  className="underline"
                  href={channel}
                  target="_blank"
                  rel="noreferrer"
                >
                  @Varshithreddy47
                </a>
                <a
                  className="underline"
                  href="https://studio.youtube.com/"
                  target="_blank"
                  rel="noreferrer"
                >
                  Open YouTube Studio
                </a>
              </div>
              <p>
                Schedule the broadcast on this channel. Create a separate stream
                key per event, then paste the watch URL and key below. Reset
                keys in YouTube after use. Removing access here cannot
                invalidate a copied key.
              </p>
              {!r.events.length && (
                <p>Saved events appear here, including drafts.</p>
              )}
              {r.events.map((e) => (
                <form
                  className="reply grid gap-3"
                  key={e.id}
                  autoComplete="off"
                  onSubmit={async (ev) => {
                    ev.preventDefault();
                    const form = ev.currentTarget,
                      f = new FormData(form),
                      video = videoId(String(f.get("video")));
                    if (!video)
                      return note(
                        "Enter the YouTube video URL for this event.",
                      );
                    if (
                      await act(
                        "assign",
                        { event: e.id, video, key: f.get("secret") },
                        "Assign the stream to " +
                          studio(e.uid) +
                          " and replace the event video?",
                      )
                    )
                      form.reset();
                  }}
                >
                  <b>
                    {e.name} · {studio(e.uid)}
                  </b>
                  <p>
                    {e.date} · {e.status} · {e.views} visits · {e.seats}{" "}
                    attending
                  </p>
                  {e.video && (
                    <a
                      className="underline"
                      href={"https://www.youtube.com/watch?v=" + e.video}
                      target="_blank"
                      rel="noreferrer"
                    >
                      Current broadcast
                    </a>
                  )}
                  <label>
                    Public YouTube watch URL
                    <input
                      required
                      name="video"
                      key={e.video}
                      defaultValue={
                        e.video
                          ? "https://www.youtube.com/watch?v=" + e.video
                          : ""
                      }
                    />
                  </label>
                  <label>
                    Private stream key
                    <input
                      required
                      name="secret"
                      type="password"
                      minLength={12}
                      maxLength={128}
                      autoComplete="new-password"
                    />
                  </label>
                  <div>
                    <Button disabled={busy}>Assign to studio</Button>
                    {e.video && (
                      <Button
                        disabled={busy}
                        type="button"
                        variant="outline"
                        onClick={() =>
                          act(
                            "revoke",
                            { event: e.id },
                            "Remove access? The public watch link stays. Reset this key in YouTube Studio too.",
                          )
                        }
                      >
                        Remove key
                      </Button>
                    )}
                  </div>
                </form>
              ))}
            </div>
          )}
          {tab === "Payments" && (
            <div className="panel">
              <h2>Paytm Business review</h2>
              <p>
                Compare the UPI reference, amount and date with the settled
                payment in Paytm Business before approval. Never rely on a
                screenshot alone.
              </p>
              {!r.claims.length && <p>No submitted payments.</p>}
              {r.claims.map((c) => (
                <article key={c.id} className="reply">
                  <b>
                    {studio(c.uid)} · {c.plan} · {money(c.amount)}
                  </b>
                  <p>
                    {c.utr} · {new Date(c.created).toLocaleString()} ·{" "}
                    {c.status}
                  </p>
                  {c.status === "pending" && (
                    <>
                      <Button
                        disabled={busy}
                        onClick={() =>
                          act(
                            "review",
                            { id: c.id, status: "approved" },
                            "Confirm receipt of " +
                              money(c.amount) +
                              " for " +
                              c.utr +
                              " in Paytm Business and issue credit?",
                          )
                        }
                      >
                        Confirm receipt
                      </Button>
                      <Button
                        disabled={busy}
                        variant="outline"
                        onClick={() =>
                          act(
                            "review",
                            { id: c.id, status: "rejected" },
                            "Reject this payment reference?",
                          )
                        }
                      >
                        Reject
                      </Button>
                    </>
                  )}
                </article>
              ))}
            </div>
          )}
          {tab === "Settings" && (
            <div className="panel">
              <h2>Paytm Business</h2>
              <form
                key={config.vpa + config.merchant}
                className="grid gap-4"
                onSubmit={(e) => {
                  e.preventDefault();
                  const f = new FormData(e.currentTarget);
                  act(
                    "merchant",
                    {
                      merchant: String(f.get("merchant")).trim(),
                      vpa: String(f.get("vpa")).trim(),
                    },
                    "Save these receiving details for all studios?",
                  );
                }}
              >
                <label>
                  Merchant name
                  <input
                    required
                    maxLength={60}
                    name="merchant"
                    defaultValue={config.merchant}
                  />
                </label>
                <label>
                  Merchant UPI ID
                  <input
                    name="vpa"
                    placeholder="Enter the full ID from Paytm Business"
                    defaultValue={config.vpa}
                  />
                </label>
                <p>
                  Leave the ID empty to disable collection and event limits.
                  Confirm the recipient in your UPI app before accepting
                  payments.
                </p>
                <Button disabled={busy}>Save receiving details</Button>
              </form>
              <h2>Publishing limits</h2>
              <p>
                {config.enforced ? "Enabled" : "Off"} · One trial publication,
                then one credit per event. Existing published events remain
                available. Studio Pro gives 10 credits for one month without
                automatic renewal.
              </p>
              <Button
                disabled={busy || !config.vpa}
                variant="outline"
                onClick={() =>
                  act(
                    "enforce",
                    { on: !config.enforced },
                    "Change publication limits for every studio?",
                  )
                }
              >
                {config.enforced ? "Turn off limits" : "Enable limits"}
              </Button>
            </div>
          )}
        </>
      )}
    </section>
  );
}
export function Payment() {
  const [cfg, set] = useState<Settings>(),
    [plan, pick] = useState("Standard"),
    [qr, code] = useState(""),
    [msg, note] = useState(""),
    [busy, lock] = useState(false);
  const amount = plan === "Standard" ? 499 : plan === "Premium" ? 999 : 2999;
  const uri = cfg?.vpa
    ? "upi://pay?pa=" +
      encodeURIComponent(cfg.vpa) +
      "&pn=" +
      encodeURIComponent(cfg.merchant) +
      "&am=" +
      amount +
      ".00&cu=INR&tn=" +
      encodeURIComponent("WedLive " + plan)
    : "";
  function read() {
    ops<Settings>("settings")
      .then(set)
      .catch((e) => note(String(e)));
  }
  useEffect(read, []);
  useEffect(() => {
    let current = true;
    code("");
    if (uri)
      QRCode.toDataURL(uri, { width: 320, margin: 4 })
        .then((s) => {
          if (current) code(s);
        })
        .catch(() => note("QR unavailable. Use the displayed UPI ID."));
    return () => {
      current = false;
    };
  }, [uri]);
  return (
    <section className="panel mt-5">
      <h2>Paytm Business</h2>
      <p>{msg}</p>
      {cfg &&
        (!uri ? (
          <p>
            Payments are disabled until the administrator configures a merchant
            UPI ID.
          </p>
        ) : (
          <>
            <label>
              Choose a plan
              <select value={plan} onChange={(e) => pick(e.target.value)}>
                <option value="Standard">Standard · ₹499</option>
                <option value="Premium">Premium · ₹999</option>
                <option value="Studio Pro">Studio Pro · ₹2,999</option>
              </select>
            </label>
            <p>
              {plan === "Studio Pro"
                ? "10 events for one month, no automatic renewal."
                : "One event credit. Premium and Standard currently have identical access."}{" "}
              {cfg.enforced ? "" : "Publishing is currently free."}
            </p>
            <b>
              {cfg.merchant} · {cfg.vpa} · ₹{amount}
            </b>
            {qr && (
              <img
                className="qr"
                src={qr}
                alt={"Pay ₹" + amount + " via UPI"}
              />
            )}
            <a className="btn btn-primary" href={uri}>
              Open UPI app
            </a>
            <p>
              Confirm the recipient before paying. After payment, enter your
              12-digit UPI reference. Never enter a PIN or OTP here.
            </p>
            <form
              className="grid gap-3"
              onSubmit={async (e) => {
                e.preventDefault();
                const form = e.currentTarget;
                lock(true);
                try {
                  await ops("claim", {
                    plan,
                    vpa: cfg.vpa,
                    utr: new FormData(form).get("utr"),
                  });
                  note("Submitted for manual review.");
                  form.reset();
                  read();
                } catch (err) {
                  note(String(err));
                } finally {
                  lock(false);
                }
              }}
            >
              <label>
                UPI reference (UTR)
                <input
                  required
                  name="utr"
                  inputMode="numeric"
                  pattern="[0-9]{12}"
                  maxLength={12}
                />
              </label>
              <Button disabled={busy}>Submit reference</Button>
            </form>
          </>
        ))}
      <Button variant="outline" onClick={read}>
        Refresh payments
      </Button>
      {cfg?.claims.map((c) => (
        <p key={c.id}>
          {c.plan} · {money(c.amount)} · {c.utr} · {c.status}
        </p>
      ))}
    </section>
  );
}
