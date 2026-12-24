"use client";
import {
  Creator,
  Gallery,
  Timing,
  Broadcast,
  Links,
} from "@/components/celebration";
import { Help } from "@/components/highlights";
import { Directory, ListingForm } from "@/components/directory";
import { Guestbook, Inbox } from "@/components/guestbook";
import { Business } from "@/components/business";
import { valid, details, https } from "@/lib/celebration";
import { useEffect, useState } from "react";
import {
  ArrowLeft,
  ArrowUpRight,
  CalendarDays,
  Camera,
  Check,
  ChevronDown,
  Copy,
  ExternalLink,
  Eye,
  Globe,
  Heart,
  LayoutDashboard,
  Link2,
  LogOut,
  Menu,
  MonitorPlay,
  MoreHorizontal,
  Plus,
  QrCode,
  Settings,
  Share2,
  Trash2,
  Video,
  X,
  ImageIcon,
  MapPin,
  Sparkles,
  Mail,
  LockKeyhole,
  PenLine,
  Search,
} from "lucide-react";
import QRCode from "qrcode";
import { Button } from "@/components/ui/button";
import {
  blank,
  dateLabel,
  publicLink,
  samples,
  studioDefault,
  supabase,
  themes,
  videoId,
  type Wedding,
  type Studio,
  type Theme,
} from "@/lib/data";
import {
  ops,
  Access,
  Control,
  StudioKey,
  channel,
} from "@/components/operations";
type View =
  | "admin"
  | "inbox"
  | "billing"
  | "landing"
  | "auth"
  | "dashboard"
  | "editor"
  | "public"
  | "branding";
const storage = "wedlive-demo-v1";
const brandMark = (
  <span className="brand-symbol">
    <Heart size={23} strokeWidth={2.4} />
  </span>
);
function Brand({ onClick }: { onClick: () => void }) {
  return (
    <button className="brand" onClick={onClick}>
      {brandMark}
      <span>
        wed<span>live.</span>
      </span>
    </button>
  );
}
function ThemeCard({
  id,
  selected,
  onClick,
}: {
  id: Theme;
  selected?: boolean;
  onClick: () => void;
}) {
  const t = themes.find((t) => t.id === id)!;
  return (
    <button
      type="button"
      onClick={onClick}
      className={"theme-card " + (selected ? "chosen" : "")}
    >
      <div className={"theme-mini " + id}>
        <div className="mini-inner">
          <span>THE WEDDING OF</span>
          <strong>A &amp; A</strong>
          <i>✦</i>
          <span>18 JANUARY 2027</span>
        </div>
        {selected && (
          <span className="selected-check">
            <Check size={15} />
          </span>
        )}
      </div>
      <div className="theme-caption">
        <strong>{t.name}</strong>
        <small>{t.desc}</small>
      </div>
    </button>
  );
}
function PublicWedding({
  w,
  preview = false,
  onBack,
}: {
  w: Wedding;
  preview?: boolean;
  onBack: () => void;
}) {
  const [qr, setQr] = useState(false);
  const [qrSrc, setQrSrc] = useState("");
  const [copied, setCopied] = useState(false);
  const d = details(w),
    id = videoId(w.stream);
  const snapshot = new URLSearchParams(location.search).has("demo");
  useEffect(() => {
    if (qr)
      QRCode.toDataURL(location.href, { width: 240, margin: 2 })
        .then(setQrSrc)
        .catch(() => setQrSrc(""));
  }, [qr]);
  return (
    <div
      className={"wedding-page " + w.theme}
      style={
        w.studio.accent
          ? ({ "--w-accent": w.studio.accent } as React.CSSProperties)
          : undefined
      }
    >
      <div className="wedding-top">
        {d.white ? (
          <strong>{w.studio.name}</strong>
        ) : (
          <Brand onClick={onBack} />
        )}
        <span>
          {preview
            ? "PREVIEW • NOT PUBLIC"
            : snapshot
              ? "DEMO SNAPSHOT"
              : (d.kind || "Wedding").toUpperCase()}
        </span>
        {!preview && (
          <button
            className="icon-btn"
            aria-label="Share event"
            onClick={() => setQr(true)}
          >
            <Share2 size={20} />
          </button>
        )}
      </div>
      {preview && (
        <div className="preview-bar">
          <button onClick={onBack}>
            <ArrowLeft size={17} /> Back
          </button>{" "}
          Preview your guest experience
        </div>
      )}
      {d.cover && https(d.cover) && (
        <img
          className="cover"
          src={d.cover}
          alt="Celebration"
          referrerPolicy="no-referrer"
        />
      )}
      <section className="wedding-hero">
        <div className="wedding-frame">
          <span className="wedding-kicker">
            {["Corporate event", "Birthday"].includes(d.kind || "")
              ? "YOU ARE INVITED"
              : "TOGETHER WITH THEIR FAMILIES"}
          </span>
          <div className="ornament">✦ ─── ✦ ─── ✦</div>
          <h1>
            {w.bride || "Bride"} <em>&amp;</em> {w.groom || "Groom"}
          </h1>
          <p>
            Invite you to celebrate their {(d.kind || "wedding").toLowerCase()}
          </p>
          <div className="wedding-date">
            {dateLabel(w.date)} {w.time && " · " + w.time + " IST"}
          </div>
          <p className="wedding-location">
            <MapPin size={17} /> {w.venue || "Venue to be announced"}
            {w.city ? ", " + w.city : ""}
          </p>
          <Timing w={w} />
        </div>
      </section>
      <section className="watch-section">
        <span className="eyebrow">FROM ANYWHERE IN THE WORLD</span>
        <h2>Be part of our special day.</h2>
        <p>{w.message}</p>
        {d.direct && https(d.direct) && (
          <video
            className="stream-box w-full"
            controls
            playsInline
            src={d.direct}
          />
        )}
        {(id || !d.direct) && (
          <div className="stream-box">
            {id ? (
              <iframe
                title="Wedding livestream"
                src={"https://www.youtube-nocookie.com/embed/" + id}
                allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
                allowFullScreen
              />
            ) : (
              <div className="offline">
                <div className="play-circle">
                  <Video size={33} />
                </div>
                <h3>The live stream is not available yet</h3>
                <p>Please return here when the ceremony begins.</p>
              </div>
            )}
          </div>
        )}
        {id && (
          <a
            className="stream-link"
            href={"https://www.youtube.com/watch?v=" + id}
            target="_blank"
            rel="noreferrer"
          >
            Watch on YouTube <ExternalLink size={14} />
          </a>
        )}
        <Gallery w={w} />
        <Help w={w} />
        <Guestbook w={w} demo={snapshot} preview={preview} />
        <div className="wedding-footer">
          {w.studio.logo && https(w.studio.logo) && (
            <img src={w.studio.logo} alt={w.studio.name} />
          )}
          <span>Captured with love by</span>
          <strong>{w.studio.name}</strong>
          {w.studio.phone && <span>{w.studio.phone}</span>}
          {d.site && https(d.site) && (
            <a href={d.site} target="_blank" rel="noreferrer">
              Studio portfolio &amp; bookings
            </a>
          )}
          {!d.white && <small>Powered by WedLive</small>}
        </div>
      </section>
      {qr && (
        <div className="modal-layer">
          <div className="modal">
            <button
              className="close"
              onClick={() => setQr(false)}
              aria-label="Close"
            >
              <X />
            </button>
            <h2>Share this celebration</h2>
            {qrSrc && <img className="qr" src={qrSrc} alt="Event QR code" />}
            <Button
              onClick={async () => {
                try {
                  await navigator.clipboard.writeText(location.href);
                  setCopied(true);
                } catch {
                  setCopied(false);
                }
              }}
            >
              <Copy size={17} />
              {copied ? "Copied!" : "Copy link"}
            </Button>
          </div>
        </div>
      )}
    </div>
  );
}
import { mailError } from "@/lib/mail";
export default function Home() {
  const [seconds, tick] = useState(0);
  useEffect(() => {
    const update = () =>
      tick(
        Math.max(
          0,
          Math.ceil(
            (Number(localStorage.getItem("wl-mail-next") || 0) - Date.now()) /
              1000,
          ),
        ),
      );
    update();
    const id = setInterval(update, 1000);
    return () => clearInterval(id);
  }, []);
  function pauseMail(n: number) {
    if (n) {
      localStorage.setItem("wl-mail-next", String(Date.now() + n * 1000));
      tick(n);
    }
  }
  function emailIssue(e: { status?: number; code?: string; message: string }) {
    const issue = mailError(e);
    pauseMail(issue.wait);
    setError(issue.message);
  }

  useEffect(() => {
    if (!supabase) return;
    const { data } = supabase.auth.onAuthStateChange((event) => {
      if (event === "SIGNED_OUT") {
        setRole("checking");
        setUid("");
        setEvents([]);
        setShare(null);
        setDraft(null);
        keys([]);
        setView((v) => (v === "public" ? v : "landing"));
      }
    });
    return () => data.subscription.unsubscribe();
  }, []);
  const [role, setRole] = useState("checking"),
    [assigned, keys] = useState<string[]>([]);
  async function connect(id: string) {
    setRole("checking");
    setDemo(false);
    setUid(id);
    setEvents([]);
    setDraft(null);
    setShare(null);
    setPassword("");
    setStudio({ name: "My Studio", phone: "", accent: "", logo: "" });
    keys([]);
    go("dashboard");
    try {
      const a = await ops<{ role: string }>("access");
      if (a.role === "admin" || a.role === "approved") {
        await loadStudio(id);
        if (a.role === "admin") go("admin");
      }
      setRole(a.role);
    } catch (e) {
      setRole("error");
      flash(String(e));
    }
  }
  const [reset, setReset] = useState(false);
  const [view, setView] = useState<View>("landing"),
    [returnView, setReturnView] = useState<View>("landing"),
    [events, setEvents] = useState<Wedding[]>(samples),
    [studio, setStudio] = useState<Studio>(studioDefault),
    [draft, setDraft] = useState<Wedding | null>(null),
    [guest, setGuest] = useState<Wedding | null>(null),
    [preview, setPreview] = useState(false),
    [demo, setDemo] = useState(true),
    [uid, setUid] = useState(""),
    [email, setEmail] = useState(""),
    [password, setPassword] = useState(""),
    [signup, setSignup] = useState(false),
    [error, setError] = useState(""),
    [notice, setNotice] = useState(""),
    [loading, setLoading] = useState(false),
    [filter, setFilter] = useState("all"),
    [search, setSearch] = useState(""),
    [share, setShare] = useState<Wedding | null>(null),
    [qr, setQr] = useState(""),
    [mobile, setMobile] = useState(false),
    [confirm, setConfirm] = useState<Wedding | null>(null),
    [missing, setMissing] = useState(false);
  function flash(s: string) {
    setNotice(s);
    setTimeout(() => setNotice(""), 4500);
  }
  async function loadStudio(id: string) {
    if (!supabase) return;
    const partner = sessionStorage.getItem("partner");
    if (
      partner &&
      partner !== id &&
      sessionStorage.getItem("signup-ref") === "yes"
    ) {
      const r = await supabase
        .from("wl_referrals")
        .insert({ member: id, partner });
      if (!r.error || r.error.code === "23505")
        sessionStorage.removeItem("partner");
    }
    const cfg = await ops<{ streams: string[] }>("settings");
    keys(cfg?.streams || []);
    const [a, b] = await Promise.all([
      supabase
        .from("studios")
        .select("name,logo,phone,accent")
        .eq("owner_id", id)
        .maybeSingle(),
      supabase
        .from("events")
        .select("*")
        .eq("owner_id", id)
        .order("created_at", { ascending: false }),
    ]);
    if (a.error || b.error) {
      flash(a.error?.message || b.error?.message || "Could not load workspace");
      return;
    }
    setStudio(a.data || { name: "My Studio", logo: "", phone: "", accent: "" });
    setEvents((b.data || []) as Wedding[]);
  }
  useEffect(() => {
    const params = new URLSearchParams(location.search);
    const partner = params.get("ref");
    if (partner && /^[a-f0-9-]{36}$/i.test(partner)) {
      sessionStorage.setItem("partner", partner);
      setView("auth");
      setSignup(true);
    }
    if (params.has("login")) setView("auth");
    if (params.has("reset") && supabase) {
      setReset(true);
      setView("auth");
      return;
    }
    const snapshot = params.get("demo");
    const event = params.get("event");
    if (snapshot) {
      try {
        const w = JSON.parse(
          snapshot.startsWith("{") ? snapshot : decodeURIComponent(snapshot),
        ) as Wedding;
        if (
          !w.bride ||
          !w.groom ||
          !w.studio ||
          !valid(w) ||
          [
            w.id,
            w.bride,
            w.groom,
            w.stream,
            w.date,
            w.time,
            w.city,
            w.message,
            w.venue,
            w.studio.name,
            w.studio.phone,
            ...Object.values(details(w)),
          ].some((v) => typeof v !== "string" && typeof v !== "boolean") ||
          !themes.some((t) => t.id === w.theme) ||
          w.status !== "published"
        )
          throw Error();
        setGuest(w);
        setView("public");
        return;
      } catch {
        setMissing(true);
        return;
      }
    }
    if (event) {
      setView("public");
      if (supabase)
        supabase
          .from("events")
          .select("*")
          .eq("id", event)
          .eq("status", "published")
          .maybeSingle()
          .then(({ data }) => {
            if (data && data.studio) setGuest(data as Wedding);
            else setMissing(true);
          });
      else setMissing(true);
      return;
    }
    try {
      const x = JSON.parse(localStorage.getItem(storage) || "null");
      if (x) {
        setEvents(x.events);
        setStudio(x.studio);
      }
    } catch {}
    if (supabase) {
      supabase.auth.getSession().then(({ data }) => {
        if (data.session) {
          void connect(data.session.user.id);
        }
      });
    }
  }, []);
  useEffect(() => {
    if (share) {
      QRCode.toDataURL(publicLink(share, demo), {
        width: 256,
        margin: 2,
        errorCorrectionLevel: "L",
      })
        .then(setQr)
        .catch(() => setQr(""));
    } else setQr("");
  }, [share, demo]);
  function persist(next: Wedding[], s = studio) {
    if (demo) {
      try {
        localStorage.setItem(
          storage,
          JSON.stringify({ events: next, studio: s }),
        );
      } catch {
        window.alert(
          "Browser storage is full. Changes will only last for this session.",
        );
      }
    }
    setEvents(next);
    setStudio(s);
  }
  function go(v: View) {
    setView(v);
    setError("");
    setMobile(false);
    window.scrollTo({ top: 0, behavior: "instant" });
  }
  function startDemo() {
    setRole("demo");
    keys([]);
    setDemo(true);
    setDraft(null);
    setGuest(null);
    setUid("");
    try {
      const x = JSON.parse(localStorage.getItem(storage) || "null");
      setEvents(x?.events || samples);
      setStudio(x?.studio || studioDefault);
    } catch {
      setEvents(samples);
      setStudio(studioDefault);
    }
    go("dashboard");
  }
  async function auth(e: React.FormEvent) {
    e.preventDefault();
    if (loading || (signup && seconds > 0 && !reset)) return;
    if (!supabase) {
      setError(
        "Supabase is not configured on this deployment. Use the demo workspace.",
      );
      return;
    }
    setLoading(true);
    setError("");
    if (reset) {
      const res = await supabase.auth.updateUser({ password });
      setLoading(false);
      if (res.error) return setError(res.error.message);
      location.replace("/");
      return;
    }
    if (signup && sessionStorage.getItem("partner"))
      sessionStorage.setItem("signup-ref", "yes");
    const r = signup
      ? await supabase.auth.signUp({
          email,
          password,
          options: { emailRedirectTo: location.origin },
        })
      : await supabase.auth.signInWithPassword({ email, password });
    setLoading(false);
    if (r.error) {
      if (signup) emailIssue(r.error);
      else setError(r.error.message);
      return;
    }
    if (!r.data.session) {
      pauseMail(60);
      flash("Check your email to confirm your account, then sign in.");
      setSignup(false);
      return;
    }
    await connect(r.data.session.user.id);
  }
  async function save(publish = false) {
    if (!draft) return;
    const w = {
      ...draft,
      status: publish ? "published" : draft.status,
    } as Wedding;
    if (!w.bride.trim() || !w.groom.trim() || !w.date) {
      setError("Please enter both names and the wedding date.");
      return;
    }
    if (w.stream.trim() && !videoId(w.stream)) {
      setError("Enter a valid YouTube video or live stream URL.");
      return;
    }
    if (
      !valid(w) ||
      (details(w).highlight && !videoId(details(w).highlight!))
    ) {
      setError("Check HTTPS links and the YouTube highlights URL.");
      return;
    }
    if (w.studio.logo && !/^https:\/\//i.test(w.studio.logo)) {
      setError("Brand logo must be an HTTPS image URL.");
      return;
    }
    setLoading(true);
    setError("");
    if (!demo && supabase) {
      const { data, error } = await supabase
        .from("events")
        .upsert({ ...w, owner_id: uid })
        .select()
        .single();
      if (data) Object.assign(w, data);
      if (error) {
        setError(error.message);
        setLoading(false);
        return;
      }
    }
    persist([w, ...events.filter((x) => x.id !== w.id)]);
    setDraft(w);
    setLoading(false);
    go("dashboard");
    flash(
      publish
        ? "Event published! Share its guest link."
        : "Event saved successfully.",
    );
    if (publish) setShare(w);
  }
  async function remove() {
    if (!confirm) return;
    if (!demo && supabase) {
      const { error } = await supabase
        .from("events")
        .delete()
        .eq("id", confirm.id)
        .eq("owner_id", uid);
      if (error) {
        flash(error.message);
        return;
      }
    }
    persist(events.filter((e) => e.id !== confirm.id));
    setConfirm(null);
    flash("Event deleted.");
  }
  async function saveStudio(e: React.FormEvent) {
    e.preventDefault();
    if (studio.logo && !/^https:\/\//i.test(studio.logo)) {
      setError("Use an HTTPS logo URL.");
      return;
    }
    if (!demo && supabase) {
      const r = await supabase
        .from("studios")
        .upsert({ ...studio, owner_id: uid });
      if (r.error) {
        setError(r.error.message);
        return;
      }
    }
    persist(events, studio);
    flash("Brand settings saved. New events will use this branding.");
    go("dashboard");
  }
  async function signOut() {
    setRole("checking");
    keys([]);
    setShare(null);
    if (!demo && supabase) await supabase.auth.signOut({ scope: "local" });
    setUid("");
    setPassword("");
    setReset(false);
    setDraft(null);
    setGuest(null);
    setEvents([]);
    setStudio(studioDefault);
    go("landing");
  }
  function edit(w: Wedding) {
    setDraft({ ...w, studio: { ...w.studio } });
    go("editor");
  }
  function openPreview(w: Wedding) {
    setReturnView(view);
    setGuest(w);
    setPreview(true);
    go("public");
  }
  function newEvent() {
    setDraft(blank(studio));
    go("editor");
  }
  if (missing)
    return (
      <div className="not-found">
        <Brand onClick={() => location.assign("/")} />
        <h1>Event unavailable</h1>
        <p>
          This event may be unpublished, deleted, or its link may be invalid.
        </p>
        <Button onClick={() => location.assign("/")}>Back to WedLive</Button>
      </div>
    );
  if (
    !demo &&
    uid &&
    !["admin", "approved"].includes(role) &&
    !["landing", "auth", "public"].includes(view)
  )
    return <Access role={role} exit={signOut} reload={() => connect(uid)} />;
  if (view === "public") {
    if (
      guest &&
      !preview &&
      new URLSearchParams(location.search).get("overlay") === "1"
    )
      return (
        <Broadcast
          w={guest}
          demo={new URLSearchParams(location.search).has("demo")}
        />
      );
    return guest ? (
      <PublicWedding
        w={guest}
        preview={preview}
        onBack={() => {
          if (preview) {
            setPreview(false);
            go(returnView);
          } else location.assign("/");
        }}
      />
    ) : (
      <div className="not-found">Loading celebration…</div>
    );
  }
  const visible = events.filter(
    (w) =>
      (filter === "all" || w.status === filter) &&
      `${w.bride} ${w.groom} ${w.city}`
        .toLowerCase()
        .includes(search.toLowerCase()),
  );
  return (
    <>
      {notice && (
        <div className="toast">
          <Check size={19} />
          {notice}
          <button onClick={() => setNotice("")}>
            <X size={17} />
          </button>
        </div>
      )}
      {view === "landing" ? (
        <div className="landing">
          <header className="landing-nav">
            <Brand onClick={() => go("landing")} />
            <nav>
              <a href="#features">Features</a>
              <a href="#templates">Templates</a>
              <a href="#how">How it works</a>
              <a href={channel} target="_blank" rel="noreferrer">
                YouTube
              </a>
            </nav>
            <div className="nav-actions">
              <Button variant="ghost" onClick={() => go("auth")}>
                Studio login
              </Button>
              <Button onClick={startDemo}>
                Explore demo <ArrowUpRight size={17} />
              </Button>
            </div>
          </header>
          <main>
            <section className="hero">
              <div className="hero-content">
                <span className="hero-label">
                  <span /> THE WEDDING EXPERIENCE, REIMAGINED
                </span>
                <h1>
                  Beautiful weddings.
                  <br /> <em>Shared everywhere.</em>
                </h1>
                <p>
                  Give every celebration a beautiful home online. Create branded
                  wedding websites and stream unforgettable moments to guests
                  around the world.
                </p>
                <div className="hero-actions">
                  <Button size="lg" onClick={startDemo}>
                    Explore studio demo <ArrowUpRight size={19} />
                  </Button>
                  <Button
                    size="lg"
                    variant="outline"
                    onClick={() => openPreview(samples[0])}
                  >
                    <Eye size={19} /> View sample wedding
                  </Button>
                </div>
                <div className="hero-note">
                  <Check size={16} /> No credit card required <span>·</span>{" "}
                  Demo workspace
                </div>
              </div>
              <div className="hero-visual">
                <div className="image-wrap">
                  <img
                    src="/wedding.png"
                    alt="South Indian wedding couple beneath a floral mandap"
                  />
                  <div className="image-label">
                    <span>THE WEDDING OF</span>
                    <strong>Ananya &amp; Arjun</strong>
                    <small>18 January 2027 · Hyderabad</small>
                  </div>
                </div>
                <div className="floating-card">
                  <div className="float-icon">
                    <Video size={21} />
                  </div>
                  <div>
                    <strong>Live wedding page</strong>
                    <small>One link. Every loved one.</small>
                  </div>
                </div>
              </div>
            </section>
            <section className="benefit-strip">
              <div>
                <Camera />
                <b>Made for studios</b>
              </div>
              <div>
                <MonitorPlay />
                <b>YouTube Live ready</b>
              </div>
              <div>
                <QrCode />
                <b>Instant QR sharing</b>
              </div>
              <div>
                <Globe />
                <b>Mobile-first guest pages</b>
              </div>
            </section>
            <section id="features" className="section">
              <span className="eyebrow">BUILT FOR YOUR STUDIO</span>
              <h2>Everything your weddings need.</h2>
              <p className="section-intro">
                A single workspace for the moments that matter.
              </p>
              <div className="feature-grid">
                {[
                  [
                    CalendarDays,
                    "Manage every event",
                    "Create, edit and publish wedding pages from one studio dashboard.",
                  ],
                  [
                    Video,
                    "Stream with confidence",
                    "Connect a YouTube live stream and give guests a dedicated place to watch.",
                  ],
                  [
                    Sparkles,
                    "Make it yours",
                    "Choose from three curated themes and add your own studio branding.",
                  ],
                  [
                    Share2,
                    "Share in seconds",
                    "Send a link or QR code to guests, wherever in the world they may be.",
                  ],
                ].map(([Icon, title, desc]) => {
                  const I = Icon as typeof CalendarDays;
                  return (
                    <article key={String(title)}>
                      <span className="feature-icon">
                        <I size={23} />
                      </span>
                      <h3>{String(title)}</h3>
                      <p>{String(desc)}</p>
                    </article>
                  );
                })}
              </div>
            </section>
            <section id="templates" className="section templates-section">
              <span className="eyebrow">CURATED FOR INDIAN CELEBRATIONS</span>
              <h2>Find their perfect style.</h2>
              <div className="theme-grid">
                {themes.map((t) => (
                  <ThemeCard
                    key={t.id}
                    id={t.id}
                    onClick={() => openPreview({ ...samples[0], theme: t.id })}
                  />
                ))}
              </div>
            </section>
            <Directory />
            <section id="how" className="section how">
              <div>
                <span className="eyebrow">SIMPLE BY DESIGN</span>
                <h2>From studio to celebration.</h2>
              </div>
              <div className="steps">
                <p>
                  <b>Create.</b> Enter wedding details and choose a theme.
                </p>
                <p>
                  <b>Connect.</b> Paste your YouTube Live link.
                </p>
                <p>
                  <b>Share.</b> Publish and send guests their link or QR code.
                </p>
                <Button onClick={startDemo}>Open your studio workspace</Button>
              </div>
            </section>
          </main>
          <footer className="landing-footer">
            <Brand onClick={() => go("landing")} />
            <span>© WedLive Studio · Version 5.1.1</span>
            <button onClick={() => go("auth")}>Studio login</button>
          </footer>
        </div>
      ) : view === "auth" ? (
        <div className="auth-shell">
          <div className="auth-art">
            <Brand onClick={() => go("landing")} />
            <img src="/wedding.png" alt="Wedding celebration" />
            <div>
              <span>WEDLIVE FOR STUDIOS</span>
              <h2>
                Share the joy.
                <br />
                Make it yours.
              </h2>
            </div>
          </div>
          <div className="auth-main">
            <button className="back" onClick={() => go("landing")}>
              <ArrowLeft size={18} /> Back to home
            </button>
            <div className="auth-box">
              <h1>
                {reset
                  ? "New password"
                  : signup
                    ? "Verify your email"
                    : "Welcome back."}
              </h1>
              <p>
                {signup
                  ? "Verify your email, then request access. A super admin reviews each new studio."
                  : "Sign in as a studio or super admin."}
              </p>
              {!supabase && (
                <div className="info-banner">
                  Demo deployment — live authentication requires Supabase
                  configuration.
                </div>
              )}
              <form onSubmit={auth}>
                {!reset && (
                  <label>
                    Email address
                    <input
                      type="email"
                      required
                      placeholder="studio@example.com"
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                    />
                  </label>
                )}
                <label>
                  Password
                  <input
                    type="password"
                    required
                    minLength={signup || reset ? 10 : 6}
                    placeholder={
                      signup || reset
                        ? "At least 10 characters"
                        : "Your password"
                    }
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                  />
                </label>
                {error && <p className="error">{error}</p>}
                <Button
                  disabled={loading || (signup && seconds > 0 && !reset)}
                  className="w-full"
                >
                  {signup && seconds > 0 && !reset
                    ? "Email button reopens in " + seconds + "s"
                    : loading
                      ? "Please wait…"
                      : reset
                        ? "Save password"
                        : signup
                          ? "Register email"
                          : "Sign in"}
                </Button>
              </form>
              {!signup && !reset && supabase && (
                <button
                  disabled={loading || seconds > 0}
                  className="back mt-3"
                  onClick={async () => {
                    setError("");
                    if (!email) return setError("Enter your email first.");
                    setLoading(true);
                    const r = await supabase!.auth.resetPasswordForEmail(
                      email,
                      { redirectTo: location.origin + "/?reset=1" },
                    );
                    setLoading(false);
                    if (r.error) emailIssue(r.error);
                    else {
                      pauseMail(60);
                      flash("Check your inbox for a reset link.");
                    }
                  }}
                >
                  {seconds > 0
                    ? "Password reset available in " + seconds + "s"
                    : "Forgot password?"}
                </button>
              )}
              <p className="auth-toggle">
                {signup ? "Already registered?" : "New to WedLive?"}{" "}
                <button
                  onClick={() => {
                    setReset(false);
                    setSignup(!signup);
                    setError("");
                  }}
                >
                  {signup ? "Sign in" : "Register email"}
                </button>
              </p>
              <div className="or">OR</div>
              <Button variant="outline" className="w-full" onClick={startDemo}>
                Explore demo workspace
              </Button>
            </div>
          </div>
        </div>
      ) : (
        <div className="app-shell">
          <aside className={"sidebar " + (mobile ? "mobile-open" : "")}>
            <Brand onClick={() => go("landing")} />
            <div className="workspace">
              <div className="studio-avatar">
                <Camera size={20} />
              </div>
              <div>
                <strong>{studio.name}</strong>
                <small>{demo ? "Demo studio" : "Studio workspace"}</small>
              </div>
              <ChevronDown size={14} />
            </div>
            <span className="side-label">WORKSPACE</span>
            {role === "admin" && !demo && (
              <button
                className={view === "admin" ? "active" : ""}
                onClick={() => go("admin")}
              >
                <LockKeyhole size={19} /> Super admin
              </button>
            )}
            <button
              className={view === "dashboard" ? "active" : ""}
              onClick={() => go("dashboard")}
            >
              <LayoutDashboard size={19} /> Events
            </button>
            <button
              className={view === "branding" ? "active" : ""}
              onClick={() => go("branding")}
            >
              <Settings size={19} /> Studio branding
            </button>
            <button
              className={view === "inbox" ? "active" : ""}
              onClick={() => go("inbox")}
            >
              <Mail size={19} /> Guest activity
            </button>
            <button
              className={view === "billing" ? "active" : ""}
              onClick={() => go("billing")}
            >
              <Link2 size={19} /> Invoices &amp; plans
            </button>
            <button onClick={() => openPreview(samples[0])}>
              <Eye size={19} /> Sample wedding
            </button>
            <a
              className="channelLink"
              href={channel}
              target="_blank"
              rel="noreferrer"
            >
              <Video size={18} /> YouTube channel
            </a>
            <div className="side-bottom">
              <div className="side-tip">
                <Heart size={21} />
                <b>Every moment matters.</b>
                <p>Bring loved ones closer, one wedding at a time.</p>
              </div>
              <button onClick={signOut}>
                <LogOut size={19} /> {demo ? "Exit demo" : "Sign out"}
              </button>
            </div>
          </aside>
          <main className="workspace-main">
            <header className="app-top">
              <button
                className="mobile-menu icon-btn"
                onClick={() => setMobile(!mobile)}
                aria-label="Open menu"
              >
                <Menu />
              </button>
              <div>
                <span className="crumb">Studio / </span>
                <b>
                  {view === "admin"
                    ? "Super admin"
                    : view === "inbox"
                      ? "Guests"
                      : view === "billing"
                        ? "Accounts"
                        : view === "editor"
                          ? "Event editor"
                          : view === "branding"
                            ? "Branding"
                            : "Events"}
                </b>
              </div>
              <div className="top-right">
                {demo && <span className="demo-badge">DEMO MODE</span>}
                <div className="avatar">
                  {studio.name.slice(0, 1).toUpperCase()}
                </div>
              </div>
            </header>
            {demo && (
              <div className="demo-banner">
                <span>
                  <b>Demo workspace.</b> Changes stay in this browser; shared
                  demo links contain a snapshot.
                </span>
                <button onClick={() => go("auth")}>Studio sign in</button>
              </div>
            )}
            {view === "admin" && role === "admin" && !demo ? (
              <Control refresh={() => void loadStudio(uid)} />
            ) : view === "inbox" ? (
              <Inbox events={events} demo={demo} />
            ) : view === "billing" ? (
              <Business events={events} demo={demo} admin={role === "admin"} />
            ) : view === "dashboard" ? (
              <section className="dashboard">
                <div className="page-heading">
                  <div>
                    <span className="eyebrow">YOUR STUDIO</span>
                    <h1>Celebrations</h1>
                    <p>
                      Manage celebrations and create unforgettable guest
                      experiences.
                    </p>
                  </div>
                  <div className="flex gap-2 flex-wrap">
                    {!demo && (
                      <Button variant="outline" onClick={() => connect(uid)}>
                        Refresh events
                      </Button>
                    )}
                    <Button onClick={newEvent}>
                      <Plus size={20} /> Create event
                    </Button>
                  </div>
                </div>
                <div className="stats">
                  <div>
                    <span>
                      <CalendarDays size={19} /> Total events
                    </span>
                    <strong>{events.length}</strong>
                  </div>
                  <div>
                    <span>
                      <Globe size={19} /> Published
                    </span>
                    <strong>
                      {events.filter((w) => w.status === "published").length}
                    </strong>
                  </div>
                  <div>
                    <span>
                      <PenLine size={19} /> Drafts
                    </span>
                    <strong>
                      {events.filter((w) => w.status === "draft").length}
                    </strong>
                  </div>
                </div>
                <div className="event-area">
                  <div className="list-title">
                    <h2>All events</h2>
                    <div className="search">
                      <Search size={17} />
                      <input
                        placeholder="Search weddings"
                        value={search}
                        onChange={(e) => setSearch(e.target.value)}
                      />
                    </div>
                  </div>
                  <div className="tabs">
                    {["all", "published", "draft"].map((s) => (
                      <button
                        key={s}
                        className={filter === s ? "selected" : ""}
                        onClick={() => setFilter(s)}
                      >
                        {s === "all"
                          ? "All events"
                          : s === "published"
                            ? "Published"
                            : "Drafts"}
                      </button>
                    ))}
                  </div>
                  {visible.length === 0 ? (
                    <div className="empty">
                      <CalendarDays size={35} />
                      <h3>No events found</h3>
                      <p>Create an event or change your search.</p>
                      <Button onClick={newEvent}>Create event</Button>
                    </div>
                  ) : (
                    <div className="event-grid">
                      {visible.map((w) => (
                        <article className="event-card" key={w.id}>
                          <div className={"event-cover " + w.theme}>
                            {details(w).cover && https(details(w).cover) && (
                              <img
                                className="absolute inset-0 w-full h-full object-cover"
                                alt=""
                                src={details(w).cover}
                                referrerPolicy="no-referrer"
                              />
                            )}
                            <div
                              className="card-monogram"
                              hidden={!!details(w).cover}
                            >
                              {w.bride.charAt(0)}
                              <i>&amp;</i>
                              {w.groom.charAt(0)}
                            </div>
                            <span className={"status " + w.status}>
                              {w.status === "published" ? "Published" : "Draft"}
                            </span>
                          </div>
                          <div className="event-body">
                            <small className="eyebrow">
                              {details(w).kind || "Wedding"}
                            </small>
                            <h3>
                              {w.bride} &amp; {w.groom}
                            </h3>
                            <p>
                              <CalendarDays size={15} /> {dateLabel(w.date)}
                            </p>
                            <p>
                              <MapPin size={15} />{" "}
                              {w.city || w.venue || "Venue pending"}
                            </p>
                            <div className="card-actions">
                              <Button
                                variant="outline"
                                size="sm"
                                onClick={() => edit(w)}
                              >
                                <PenLine size={15} /> Edit
                              </Button>
                              <Button
                                variant="ghost"
                                size="sm"
                                onClick={() => {
                                  setDraft(null);
                                  openPreview(w);
                                }}
                              >
                                <Eye size={16} /> Preview
                              </Button>
                              <div className="card-spacer" />
                              {w.status === "published" && (
                                <button
                                  title="Share event"
                                  className="icon-btn"
                                  onClick={() => setShare(w)}
                                >
                                  <Share2 size={18} />
                                </button>
                              )}
                              <button
                                title="Delete event"
                                className="icon-btn delete"
                                onClick={() => setConfirm(w)}
                              >
                                <Trash2 size={17} />
                              </button>
                            </div>
                          </div>
                        </article>
                      ))}
                    </div>
                  )}
                </div>
              </section>
            ) : view === "editor" && draft ? (
              <section className="editor">
                <button className="back" onClick={() => go("dashboard")}>
                  <ArrowLeft size={18} /> All events
                </button>
                <div className="page-heading">
                  <div>
                    <h1>
                      {events.some((w) => w.id === draft.id)
                        ? "Edit wedding"
                        : "Create a wedding"}
                    </h1>
                    <p>Make a beautiful, shareable page for the celebration.</p>
                  </div>
                  <Button variant="outline" onClick={() => openPreview(draft)}>
                    <Eye size={18} /> Preview
                  </Button>
                </div>
                <div className="editor-layout">
                  <div className="editor-fields">
                    <div className="panel">
                      <h2>Event details</h2>
                      <div className="field-grid">
                        {(
                          [
                            [
                              "bride",
                              details(draft).kind === "Corporate event" ||
                              details(draft).kind === "Birthday"
                                ? "Host"
                                : "Bride name",
                            ],
                            [
                              "groom",
                              details(draft).kind === "Corporate event" ||
                              details(draft).kind === "Birthday"
                                ? "Occasion"
                                : "Groom name",
                            ],
                            ["date", "Event date"],
                            ["time", "Ceremony time"],
                            ["venue", "Venue"],
                            ["city", "City"],
                          ] as const
                        ).map(([k, l]) => (
                          <label key={k}>
                            {l}
                            <input
                              type={
                                k === "date"
                                  ? "date"
                                  : k === "time"
                                    ? "time"
                                    : "text"
                              }
                              value={draft[k]}
                              onChange={(e) =>
                                setDraft({ ...draft, [k]: e.target.value })
                              }
                              placeholder={l}
                            />
                          </label>
                        ))}
                      </div>
                      <label>
                        Welcome message
                        <textarea
                          rows={3}
                          value={draft.message}
                          onChange={(e) =>
                            setDraft({ ...draft, message: e.target.value })
                          }
                        />
                      </label>
                    </div>
                    <Creator w={draft} set={setDraft} demo={demo} />
                    <div className="panel">
                      <h2>
                        <Video size={20} /> Live streaming
                      </h2>
                      <p>
                        {assigned.includes(draft.id)
                          ? "Your administrator linked this broadcast."
                          : "Save the draft for a broadcast assignment or paste a YouTube watch URL. Do not enter a stream key here."}{" "}
                        <a
                          href={channel}
                          target="_blank"
                          rel="noreferrer"
                          className="underline"
                        >
                          @Varshithreddy47
                        </a>
                      </p>
                      <label>
                        YouTube URL
                        <input
                          readOnly={assigned.includes(draft.id)}
                          value={draft.stream}
                          placeholder="https://www.youtube.com/live/..."
                          onChange={(e) =>
                            setDraft({ ...draft, stream: e.target.value })
                          }
                        />
                      </label>
                      {assigned.includes(draft.id) && (
                        <StudioKey key={draft.id} event={draft.id} />
                      )}
                      {draft.stream && (
                        <small
                          className={videoId(draft.stream) ? "valid" : "error"}
                        >
                          {videoId(draft.stream)
                            ? "Valid YouTube video link"
                            : "Invalid YouTube link"}
                        </small>
                      )}
                    </div>
                    <div className="panel">
                      <h2>Event branding</h2>
                      <div className="field-grid">
                        <label>
                          Studio name
                          <input
                            value={draft.studio.name}
                            onChange={(e) =>
                              setDraft({
                                ...draft,
                                studio: {
                                  ...draft.studio,
                                  name: e.target.value,
                                },
                              })
                            }
                          />
                        </label>
                        <label>
                          Contact number
                          <input
                            value={draft.studio.phone}
                            onChange={(e) =>
                              setDraft({
                                ...draft,
                                studio: {
                                  ...draft.studio,
                                  phone: e.target.value,
                                },
                              })
                            }
                          />
                        </label>
                      </div>
                      <label>
                        Logo URL
                        <input
                          type="url"
                          placeholder="https://..."
                          value={draft.studio.logo}
                          onChange={(e) =>
                            setDraft({
                              ...draft,
                              studio: { ...draft.studio, logo: e.target.value },
                            })
                          }
                        />
                      </label>
                      <label>
                        Custom accent color{" "}
                        <input
                          type="color"
                          value={draft.studio.accent || "#a87942"}
                          onChange={(e) =>
                            setDraft({
                              ...draft,
                              studio: {
                                ...draft.studio,
                                accent: e.target.value,
                              },
                            })
                          }
                        />
                      </label>
                      <Button
                        size="sm"
                        variant="ghost"
                        onClick={() =>
                          setDraft({
                            ...draft,
                            studio: { ...draft.studio, accent: "" },
                          })
                        }
                      >
                        Reset theme color
                      </Button>
                    </div>
                  </div>
                  <div className="editor-side">
                    <div className="panel">
                      <h2>Choose a theme</h2>
                      <div className="editor-themes">
                        {themes.map((t) => (
                          <ThemeCard
                            id={t.id}
                            key={t.id}
                            selected={draft.theme === t.id}
                            onClick={() => setDraft({ ...draft, theme: t.id })}
                          />
                        ))}
                      </div>
                    </div>
                    <div className="panel publish-panel">
                      <h2>Event visibility</h2>
                      <label>
                        Status
                        <select
                          value={draft.status}
                          onChange={(e) =>
                            setDraft({
                              ...draft,
                              status: e.target.value as Wedding["status"],
                            })
                          }
                        >
                          <option value="draft">Draft — private</option>
                          <option value="published">
                            Published — shareable
                          </option>
                        </select>
                      </label>
                      {error && <p className="error">{error}</p>}
                      <Button
                        variant="outline"
                        disabled={loading}
                        className="w-full"
                        onClick={() => save(false)}
                      >
                        Save changes
                      </Button>
                      <Button
                        disabled={loading}
                        className="w-full"
                        onClick={() => save(true)}
                      >
                        <Globe size={18} /> Publish &amp; share
                      </Button>
                    </div>
                  </div>
                </div>
              </section>
            ) : view === "branding" ? (
              <section className="editor">
                <div className="page-heading">
                  <div>
                    <h1>Studio branding</h1>
                    <p>Set the default identity used for new wedding pages.</p>
                  </div>
                </div>
                <form className="panel branding-panel" onSubmit={saveStudio}>
                  <label>
                    Studio name
                    <input
                      required
                      value={studio.name}
                      onChange={(e) =>
                        setStudio({ ...studio, name: e.target.value })
                      }
                    />
                  </label>
                  <label>
                    Contact number
                    <input
                      value={studio.phone}
                      onChange={(e) =>
                        setStudio({ ...studio, phone: e.target.value })
                      }
                    />
                  </label>
                  <label>
                    Logo image URL
                    <input
                      type="url"
                      value={studio.logo}
                      placeholder="https://..."
                      onChange={(e) =>
                        setStudio({ ...studio, logo: e.target.value })
                      }
                    />
                  </label>
                  <label>
                    Default accent
                    <input
                      type="color"
                      value={studio.accent || "#a87942"}
                      onChange={(e) =>
                        setStudio({ ...studio, accent: e.target.value })
                      }
                    />
                  </label>
                  <Button
                    type="button"
                    variant="ghost"
                    size="sm"
                    onClick={() => setStudio({ ...studio, accent: "" })}
                  >
                    Use template colors
                  </Button>
                  {error && <p className="error">{error}</p>}
                  <Button>Save studio branding</Button>
                </form>
                <ListingForm uid={uid} studio={studio} />
              </section>
            ) : null}
          </main>
        </div>
      )}
      {share && (
        <div className="modal-layer">
          <div className="modal">
            <button
              className="close"
              onClick={() => setShare(null)}
              aria-label="Close"
            >
              <X />
            </button>
            <span className="eyebrow">READY TO SHARE</span>
            <h2>
              {share.bride} &amp; {share.groom}
            </h2>
            <p>Give guests this link or QR code to view the celebration.</p>
            {qr ? (
              <img className="qr" src={qr} alt="Scannable event QR code" />
            ) : (
              <p>QR code unavailable for this link. Copy the link instead.</p>
            )}
            <div className="link-field">
              <input
                aria-label="Event link"
                readOnly
                value={publicLink(share, demo)}
              />
              <button
                aria-label="Copy event link"
                onClick={async () => {
                  try {
                    await navigator.clipboard.writeText(
                      publicLink(share, demo),
                    );
                    flash("Event link copied.");
                  } catch {
                    flash("Select the link and copy it manually.");
                  }
                }}
              >
                <Copy size={19} />
              </button>
            </div>
            <div className="share-buttons">
              <Button
                variant="outline"
                onClick={() =>
                  window.open(
                    publicLink(share, demo),
                    "_blank",
                    "noopener,noreferrer",
                  )
                }
              >
                <ExternalLink size={17} /> Open page
              </Button>
              {qr && (
                <Button asChild>
                  <a href={qr} download="wedlive-qr.png">
                    <QrCode size={17} /> Download QR
                  </a>
                </Button>
              )}
            </div>
            <Links w={share} demo={demo} />
            {demo && (
              <small className="muted">
                Demo links are immutable snapshots, not synced events. This Site
                itself may be owner-private.
              </small>
            )}
          </div>
        </div>
      )}
      {confirm && (
        <div className="modal-layer">
          <div className="modal">
            <h2>Delete wedding?</h2>
            <p>
              {confirm.bride} &amp; {confirm.groom} will be removed. Published
              cloud links will stop working. Existing demo snapshots cannot be
              revoked.
            </p>
            <div className="share-buttons">
              <Button variant="outline" onClick={() => setConfirm(null)}>
                Cancel
              </Button>
              <Button variant="destructive" onClick={remove}>
                Delete event
              </Button>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
