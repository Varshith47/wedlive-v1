"use client";
import { useState } from "react";
import { type Wedding, dateLabel } from "@/lib/data";
import { Button } from "./ui/button";
import { Payment } from "./operations";
export function Business({
  demo,
  events,
  admin,
}: {
  demo: boolean;
  events: Wedding[];
  admin: boolean;
}) {
  const [id, pick] = useState(events[0]?.id || ""),
    [amount, price] = useState(""),
    [client, name] = useState(""),
    [num, ref] = useState("");
  const w = events.find((x) => x.id === id);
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
      {demo ? (
        <p className="info-banner">Demo workspace · Payments disabled</p>
      ) : (
        !admin && <Payment />
      )}
    </section>
  );
}
