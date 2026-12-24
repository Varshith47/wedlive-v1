"use client";
import { useEffect, useState } from "react";
import { Highlights } from "./highlights";
import { Button } from "./ui/button";
import {
  calendar,
  details,
  https,
  invite,
  start,
  urls,
  type Details,
} from "@/lib/celebration";
import { supabase, videoId, publicLink, type Wedding } from "@/lib/data";
import QRCode from "qrcode";
export function Creator({
  w,
  set,
  demo,
}: {
  w: Wedding;
  set: (x: Wedding) => void;
  demo: boolean;
}) {
  const d = details(w),
    [msg, note] = useState("");
  function change(p: Details) {
    set({ ...w, studio: { ...w.studio, details: { ...d, ...p } } });
  }
  async function generate() {
    note("Writing…");
    try {
      const res = await fetch("/api/invite", {
        method: "POST",
        headers: {
          Authorization:
            "Bearer " +
            (await supabase?.auth.getSession())?.data.session?.access_token,
        },
        body: JSON.stringify({
          text: invite(w, d.language || "English"),
          kind: d.kind,
        }),
      });
      if (!res.ok) throw Error();
      set({ ...w, message: (await res.json()).text });
      note("Review the AI draft in Welcome message.");
    } catch {
      note(
        "AI writing requires a configured studio account. Use the invitation template below.",
      );
    }
  }
  return (
    <section className="panel">
      <h2>Invitation &amp; programme</h2>
      <div className="field-grid">
        <label>
          Celebration
          <select
            value={d.kind || "Wedding"}
            onChange={(e) => change({ kind: e.target.value })}
          >
            {[
              "Wedding",
              "Engagement",
              "Reception",
              "Birthday",
              "Corporate event",
            ].map((k) => (
              <option key={k}>{k}</option>
            ))}
          </select>
        </label>
        <label>
          Invitation language
          <select
            value={d.language || "English"}
            onChange={(e) => change({ language: e.target.value })}
          >
            {["English", "తెలుగు", "हिन्दी"].map((k) => (
              <option key={k}>{k}</option>
            ))}
          </select>
        </label>
      </div>
      <p>
        Times use India Standard Time. Choose a writing option to replace the
        welcome message.
      </p>
      <div className="flex flex-wrap gap-2">
        <Button
          variant="outline"
          onClick={() =>
            set({ ...w, message: invite(w, d.language || "English") })
          }
        >
          Use invitation template
        </Button>
        {!demo && process.env.NEXT_PUBLIC_ENABLE_AI === "true" && (
          <Button onClick={generate}>Write with AI</Button>
        )}
      </div>
      {msg && <p>{msg}</p>}
      <label>
        Programme · one line per ceremony
        <textarea
          placeholder={"10:00 AM  Haldi\n6:30 PM  Muhurtham"}
          value={d.program || ""}
          onChange={(e) => change({ program: e.target.value })}
        />
      </label>
      <label>
        Cover photo URL
        <input
          placeholder="https://…"
          value={d.cover || ""}
          onChange={(e) => change({ cover: e.target.value })}
        />
      </label>
      <label>
        Public gallery · one HTTPS image URL per line
        <textarea
          value={d.album || ""}
          onChange={(e) => change({ album: e.target.value })}
        />
      </label>
      <p>
        Only publish images and contact details you have permission to share.
        Guests can save public photos.
      </p>
      <label>
        Highlights · YouTube link
        <input
          value={d.highlight || ""}
          onChange={(e) => change({ highlight: e.target.value })}
        />
      </label>
      <Highlights w={w} />
      <label>
        Alternative video source · MP4 or browser-supported HLS
        <input
          placeholder="https://…"
          value={d.direct || ""}
          onChange={(e) => change({ direct: e.target.value })}
        />
      </label>
      <label>
        OBS sponsor or studio ticker
        <input
          value={d.banner || ""}
          onChange={(e) => change({ banner: e.target.value })}
        />
      </label>
      <label>
        Studio portfolio or booking URL
        <input
          value={d.site || ""}
          onChange={(e) => change({ site: e.target.value })}
        />
      </label>
      <label className="toggle">
        <input
          type="checkbox"
          checked={!!d.white}
          onChange={(e) => change({ white: e.target.checked })}
        />
        Show only studio branding on guest pages
      </label>
      <label className="toggle">
        <input
          type="checkbox"
          checked={!!d.book}
          onChange={(e) => change({ book: e.target.checked })}
        />
        Accept RSVPs and moderated wishes
      </label>
    </section>
  );
}
export function Timing({ w }: { w: Wedding }) {
  const [now, update] = useState(Date.now());
  useEffect(() => {
    const t = setInterval(() => update(Date.now()), 1000);
    return () => clearInterval(t);
  }, []);
  const ms = start(w) - now;
  return (
    <>
      {ms > 0 && (
        <div className="countdown">
          {[86400, 3600, 60, 1].map((n, i) => (
            <div key={n}>
              <b>{Math.floor(ms / 1000 / n) % [1000000, 24, 60, 60][i]}</b>
              {["Days", "Hours", "Min", "Sec"][i]}
            </div>
          ))}
        </div>
      )}
      <div className="guestlinks">
        {Number.isFinite(ms) && (
          <a target="_blank" rel="noreferrer" href={calendar(w)}>
            Add to calendar
          </a>
        )}
        {w.venue && (
          <a
            href={
              "https://www.google.com/maps/search/?api=1&query=" +
              encodeURIComponent(w.venue + " " + w.city)
            }
            target="_blank"
            rel="noreferrer"
          >
            Directions
          </a>
        )}
      </div>
    </>
  );
}
export function Gallery({ w }: { w: Wedding }) {
  const d = details(w),
    images = urls(d.album).filter(https),
    [focus, show] = useState(-1),
    [fav, set] = useState<number[]>([]),
    [play, run] = useState(false);
  const key = "fav:" + w.id;
  useEffect(() => {
    try {
      set(JSON.parse(localStorage.getItem(key) || "[]"));
    } catch {}
  }, [key]);
  useEffect(() => {
    if (play) {
      const t = setInterval(() => show((i) => (i + 1) % images.length), 3500);
      return () => clearInterval(t);
    }
  }, [play, images.length]);
  return (
    <div className="album">
      {d.program && (
        <>
          <h2>Programme</h2>
          {urls(d.program).map((s, i) => (
            <p key={i}>{s}</p>
          ))}
        </>
      )}
      {videoId(d.highlight || "") && (
        <>
          <h2>Highlights</h2>
          <div className="stream-box">
            <iframe
              title="Highlights"
              src={
                "https://www.youtube-nocookie.com/embed/" +
                videoId(d.highlight!)
              }
              allowFullScreen
            />
          </div>
        </>
      )}
      {!!images.length && (
        <>
          <h2>Photo album</h2>
          <p>Favourites stay on this device.</p>
          <div className="photos">
            {images.map((x, i) => (
              <figure key={i}>
                <button onClick={() => show(i)}>
                  <img
                    src={x}
                    loading="lazy"
                    referrerPolicy="no-referrer"
                    alt={"Photo " + (i + 1)}
                  />
                </button>
                <button
                  onClick={() => {
                    const next = fav.includes(i)
                      ? fav.filter((a) => a !== i)
                      : [...fav, i];
                    set(next);
                    localStorage.setItem(key, JSON.stringify(next));
                  }}
                >
                  {fav.includes(i) ? "♥ Saved" : "♡ Favourite"}
                </button>
              </figure>
            ))}
          </div>
        </>
      )}
      {focus >= 0 && (
        <div className="modal-layer">
          <div className="viewer">
            <img src={images[focus]} alt="Selected photo" />
            <div className="share-buttons">
              <button
                onClick={() =>
                  show((focus + images.length - 1) % images.length)
                }
              >
                Previous
              </button>
              <button onClick={() => run(!play)}>
                {play ? "Pause" : "Slideshow"}
              </button>
              <button onClick={() => show((focus + 1) % images.length)}>
                Next
              </button>
              <button
                onClick={() => {
                  run(false);
                  show(-1);
                }}
              >
                Close
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
export function Broadcast({ w, demo }: { w: Wedding; demo: boolean }) {
  const [code, set] = useState("");
  useEffect(() => {
    QRCode.toDataURL(publicLink(w, demo), {
      margin: 2,
      errorCorrectionLevel: "L",
    })
      .then(set)
      .catch(() => set(""));
    document.body.style.background = "transparent";
    return () => {
      document.body.style.background = "";
    };
  }, [w, demo]);
  return (
    <div className={"broadcast " + w.theme}>
      <div>
        {w.studio.logo && https(w.studio.logo) && (
          <img src={w.studio.logo} alt="" />
        )}
        <div>
          <strong>
            {w.bride} &amp; {w.groom}
          </strong>
          <p>
            {w.studio.name} · {w.studio.phone}
          </p>
        </div>
        {code && <img className="obsqr" src={code} alt="Guest QR" />}
      </div>
      <footer>
        <span>
          {details(w).banner || w.studio.name + " • " + w.studio.phone}
        </span>
      </footer>
    </div>
  );
}
export function Links({ w, demo }: { w: Wedding; demo: boolean }) {
  const url = publicLink(w, demo),
    obs = url + "&overlay=1";
  const [status, set] = useState("");
  return (
    <>
      <div className="share-buttons">
        <Button asChild variant="outline">
          <a
            target="_blank"
            rel="noreferrer"
            href={
              "https://wa.me/?text=" +
              encodeURIComponent(w.message + "\n" + url)
            }
          >
            WhatsApp invitation
          </a>
        </Button>
        <Button
          variant="outline"
          onClick={() =>
            navigator.clipboard
              .writeText(obs)
              .then(() =>
                set("Paste into OBS as a 1920 × 1080 browser source."),
              )
              .catch(() => set(obs))
          }
        >
          Copy OBS URL
        </Button>
      </div>
      <a target="_blank" rel="noreferrer" href={obs}>
        Preview overlay
      </a>
      <small className="break-all">{status}</small>
    </>
  );
}
