"use client";
import { useEffect, useState } from "react";
import { supabase, type Wedding, dateLabel } from "@/lib/data";
import { Button } from "./ui/button";
async function headers() {
  return {
    Authorization:
      "Bearer " +
      (await supabase?.auth.getSession())?.data.session?.access_token,
  };
}
export function Business({
  demo,
  events,
}: {
  demo: boolean;
  events: Wedding[];
}) {
  const [orders, set] = useState<
      { payment_id: string; plan: string; amount: number; paid_at: string }[]
    >([]),
    [admins, admin] = useState<
      {
        id: string;
        name: string;
        events: number;
        published: number;
        revenue: number;
      }[]
    >([]),
    [msg, note] = useState(""),
    [id, pick] = useState(events[0]?.id || ""),
    [amount, price] = useState(""),
    [client, name] = useState(""),
    [num, ref] = useState(""),
    [busy, lock] = useState(false);
  const w = events.find((x) => x.id === id);
  const billing = !demo && process.env.NEXT_PUBLIC_ENABLE_BILLING === "true";
  useEffect(() => {
    if (demo || !supabase) return;
    supabase
      .from("wl_payments")
      .select("*")
      .order("paid_at", { ascending: false })
      .then((r) => {
        if (r.data) set(r.data);
        else if (billing) note("Payment history unavailable. Check migration.");
      });
    supabase.auth.getSession().then(async (r) => {
      if (r.data.session?.user.app_metadata.wedlive_admin === true) {
        const res = await fetch("/api/admin", { headers: await headers() });
        if (res.ok) admin(await res.json());
        else note("Admin report unavailable. Check server configuration.");
      }
    });
  }, [demo, billing]);
  async function checkout(tier: string) {
    lock(true);
    try {
      const res = await fetch("/api/checkout", {
        method: "POST",
        headers: await headers(),
        body: JSON.stringify({ tier }),
      });
      const x = await res.json();
      if (!res.ok || !x.url?.startsWith("https://"))
        return note(x.error || "Checkout unavailable");
      location.assign(x.url);
    } catch {
      note("Could not reach checkout.");
    } finally {
      lock(false);
    }
  }
  return (
    <section className="dashboard">
      <div className="page-heading">
        <h1>Studio accounts</h1>
      </div>
      <div className="panel">
        <h2>Client invoice</h2>
        {w ? (
          <>
            <label>
              Celebration
              <select value={id} onChange={(e) => pick(e.target.value)}>
                {events.map((e) => (
                  <option key={e.id} value={e.id}>
                    {e.bride} &amp; {e.groom}
                  </option>
                ))}
              </select>
            </label>
            <div className="field-grid">
              <label>
                Bill to
                <input value={client} onChange={(e) => name(e.target.value)} />
              </label>
              <label>
                Invoice number
                <input value={num} onChange={(e) => ref(e.target.value)} />
              </label>
              <label>
                Service amount (₹)
                <input
                  type="number"
                  min="1"
                  value={amount}
                  onChange={(e) => price(e.target.value)}
                />
              </label>
            </div>
            <Button
              disabled={!num.trim() || !client.trim() || !(Number(amount) > 0)}
              onClick={() => window.print()}
            >
              Print or save invoice as PDF
            </Button>
            <article className="invoice">
              <h1>{w.studio.name}</h1>
              <p>{w.studio.phone}</p>
              <h2>Invoice {num}</h2>
              <p>
                {new Date().toLocaleDateString("en-IN")} · Bill to {client}
              </p>
              <p>
                Event coverage · {w.bride} &amp; {w.groom} · {dateLabel(w.date)}
              </p>
              <strong>
                Amount due ₹{Number(amount).toLocaleString("en-IN")}
              </strong>
            </article>
          </>
        ) : (
          <p>Create an event to prepare a client invoice.</p>
        )}
      </div>
      <div className="panel mt-5">
        <h2>WedLive plans</h2>
        {!billing && <p>Preview pricing. Payments are disabled.</p>}
        <p>{msg}</p>
        {["Standard", "Premium", "Studio Pro"].map((t, i) => (
          <div className="reply" key={t}>
            <strong>
              {t} ·{" "}
              {
                [
                  "₹499 per event",
                  "₹999 per event",
                  "₹2,999 monthly, 12 payments",
                ][i]
              }
            </strong>
            {billing && (
              <Button disabled={busy} onClick={() => checkout(t)}>
                Continue to Razorpay
              </Button>
            )}
          </div>
        ))}
        {orders.map((p) => (
          <p key={p.payment_id}>
            {p.plan} · ₹{p.amount / 100} ·{" "}
            {new Date(p.paid_at).toLocaleDateString()} · {p.payment_id}
          </p>
        ))}
      </div>
      {!!admins.length && (
        <div className="panel mt-5">
          <h2>Platform report</h2>
          {admins.map((a) => (
            <p key={a.id}>
              {a.name} · {a.published}/{a.events} published · ₹{a.revenue}{" "}
              collected
            </p>
          ))}
        </div>
      )}
    </section>
  );
}
