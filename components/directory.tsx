"use client";
import { useEffect, useState } from "react";
import { supabase, type Studio } from "@/lib/data";
import { https } from "@/lib/celebration";
import { Button } from "./ui/button";
type Listing = {
  owner_id: string;
  name: string;
  phone: string;
  city: string;
  portfolio: string;
};
export function Directory() {
  const [rows, set] = useState<Listing[]>([]),
    [query, search] = useState("");
  useEffect(() => {
    if (supabase)
      supabase
        .from("wl_directory")
        .select("*")
        .order("name")
        .limit(200)
        .then((r) => {
          if (r.data) set(r.data);
        });
  }, []);
  if (!rows.length) return null;
  return (
    <section className="section" id="studios">
      <h2>Find a studio</h2>
      <label className="search">
        Search
        <input
          placeholder="Studio or city"
          value={query}
          onChange={(e) => search(e.target.value)}
        />
      </label>
      <div className="feature-grid">
        {rows
          .filter((r) =>
            (r.name + " " + r.city).toLowerCase().includes(query.toLowerCase()),
          )
          .map((r) => (
            <article key={r.owner_id}>
              <h3>{r.name}</h3>
              <p>{r.city}</p>
              <div className="flex flex-wrap gap-2 mt-3">
                <Button asChild>
                  <a
                    href={
                      "https://wa.me/" +
                      r.phone +
                      "?text=" +
                      encodeURIComponent(
                        "Hello! Are you available for an event?",
                      )
                    }
                    rel="noreferrer"
                    target="_blank"
                  >
                    Ask about dates
                  </a>
                </Button>
                {https(r.portfolio) && (
                  <Button asChild variant="outline">
                    <a href={r.portfolio} rel="noreferrer" target="_blank">
                      Portfolio
                    </a>
                  </Button>
                )}
              </div>
            </article>
          ))}
      </div>
    </section>
  );
}
export function ListingForm({ uid, studio }: { uid: string; studio: Studio }) {
  const [city, set] = useState(""),
    [site, url] = useState(""),
    [msg, note] = useState(""),
    [count, show] = useState<number | null>(null),
    [live, publish] = useState(false);
  useEffect(() => {
    if (!supabase || !uid) return;
    supabase
      .from("wl_directory")
      .select("*")
      .eq("owner_id", uid)
      .maybeSingle()
      .then(({ data, error }) => {
        if (error) note("Listing service unavailable. Check the V5 migration.");
        if (data) {
          publish(true);
          set(data.city);
          url(data.portfolio);
        }
      });
    supabase
      .from("wl_referrals")
      .select("member", { head: true, count: "exact" })
      .eq("partner", uid)
      .then((r) => show(r.count));
  }, [uid]);
  if (!uid) return null;
  async function save(remove: boolean) {
    const phone = studio.phone.replace(/\D/g, "");
    if (
      !remove &&
      (!city.trim() ||
        !studio.name.trim() ||
        !/^\d{8,15}$/.test(phone) ||
        (site && !https(site)))
    )
      return note(
        "Provide a studio name, phone with country code, city and valid optional HTTPS URL.",
      );
    const res = remove
      ? await supabase!.from("wl_directory").delete().eq("owner_id", uid)
      : await supabase!
          .from("wl_directory")
          .upsert({
            owner_id: uid,
            name: studio.name,
            phone,
            city,
            portfolio: site,
          });
    if (res.error)
      return note("Could not update listing. Check database setup.");
    publish(!remove);
    note(remove ? "Listing removed." : "Studio listed publicly.");
  }
  return (
    <section className="panel branding-panel mt-5">
      <h2>Studio directory</h2>
      <p>
        Listing shares your studio name, WhatsApp phone, city and portfolio
        publicly on the home page.
      </p>
      <label>
        City
        <input value={city} onChange={(e) => set(e.target.value)} />
      </label>
      <label>
        Portfolio URL
        <input value={site} onChange={(e) => url(e.target.value)} />
      </label>
      <Button onClick={() => save(false)}>
        {live ? "Update public listing" : "List my studio publicly"}
      </Button>
      {live && (
        <Button variant="outline" onClick={() => save(true)}>
          Remove listing
        </Button>
      )}
      <p>{msg}</p>
      {count !== null && (
        <>
          <h2>Studio referrals · {count}</h2>
          <label>
            Share your signup link
            <input
              readOnly
              value={location.origin + "/?ref=" + uid}
              onClick={(e) => e.currentTarget.select()}
            />
          </label>
        </>
      )}
    </section>
  );
}
