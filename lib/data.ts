import { createClient } from "@supabase/supabase-js";
const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
const key = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;
export const supabase = url && key ? createClient(url, key) : null;
export type Theme = "ivory" | "royal" | "garden";
export type Status = "draft" | "published";
export type Studio = {
  details?: import("./celebration").Details;
  name: string;
  logo: string;
  phone: string;
  accent: string;
};
export type Wedding = {
  id: string;
  owner_id?: string;
  bride: string;
  groom: string;
  date: string;
  time: string;
  venue: string;
  city: string;
  message: string;
  stream: string;
  theme: Theme;
  status: Status;
  studio: Studio;
  created_at: string;
};
export const studioDefault: Studio = {
  name: "Golden Frame Studios",
  logo: "",
  phone: "+91 98765 43210",
  accent: "",
};
export const themes: {
  id: Theme;
  name: string;
  desc: string;
  colors: string[];
}[] = [
  {
    id: "ivory",
    name: "Ivory & Gold",
    desc: "Timeless, luminous elegance",
    colors: ["#f7f0df", "#ad813d", "#393328"],
  },
  {
    id: "royal",
    name: "Royal Heritage",
    desc: "Deep maroon and regal detailing",
    colors: ["#5d1d29", "#d9b574", "#f7eaca"],
  },
  {
    id: "garden",
    name: "Garden Romance",
    desc: "Sage, florals and softer moments",
    colors: ["#e2e8dc", "#657b57", "#f9e9e5"],
  },
];
export const blank = (studio: Studio): Wedding => ({
  id: crypto.randomUUID(),
  bride: "",
  groom: "",
  date: "",
  time: "17:00",
  venue: "",
  city: "",
  message: "Join us as we celebrate the beginning of our forever.",
  stream: "",
  theme: "ivory",
  status: "draft",
  studio: { ...studio },
  created_at: new Date().toISOString(),
});
export const samples: Wedding[] = [
  {
    id: "demo-ananya-arjun",
    bride: "Ananya",
    groom: "Arjun",
    date: "2027-01-18",
    time: "18:30",
    venue: "Taj Falaknuma Palace",
    city: "Hyderabad",
    message:
      "With love and blessings, we invite you to celebrate our wedding. Wherever you are, be a part of our special day.",
    stream: "",
    theme: "ivory",
    status: "published",
    studio: studioDefault,
    created_at: "2026-12-01",
  },
  {
    id: "demo-sneha-vikram",
    bride: "Sneha",
    groom: "Vikram",
    date: "2027-02-05",
    time: "11:00",
    venue: "Sri Convention Hall",
    city: "Jangaon",
    message: "Join us for a beautiful beginning.",
    stream: "",
    theme: "royal",
    status: "draft",
    studio: studioDefault,
    created_at: "2026-12-02",
  },
  {
    id: "demo-meera-karan",
    bride: "Meera",
    groom: "Karan",
    date: "2027-02-14",
    time: "16:00",
    venue: "The Garden Pavilion",
    city: "Hyderabad",
    message: "A celebration of love, family and togetherness.",
    stream: "",
    theme: "garden",
    status: "published",
    studio: studioDefault,
    created_at: "2026-12-03",
  },
];
export function videoId(s: string): string | null {
  const a = s.trim();
  if (/^[\w-]{11}$/.test(a)) return a;
  try {
    const u = new URL(a);
    if (u.protocol !== "https:" && u.protocol !== "http:") return null;
    const h = u.hostname.replace(/^www\./, "");
    const id =
      h === "youtu.be"
        ? u.pathname.split("/")[1]
        : ["youtube.com", "m.youtube.com", "youtube-nocookie.com"].includes(h)
          ? u.searchParams.get("v") ||
            u.pathname.match(/^\/(?:live|embed|shorts)\/([\w-]+)/)?.[1]
          : null;
    return id && /^[\w-]{11}$/.test(id) ? id : null;
  } catch {
    return null;
  }
}
export function dateLabel(date: string) {
  return date
    ? new Date(date + "T12:00:00").toLocaleDateString("en-IN", {
        day: "numeric",
        month: "long",
        year: "numeric",
      })
    : "Date to be announced";
}
export function publicLink(w: Wedding, demo: boolean) {
  const u = new URL(location.origin);
  u.pathname = "/";
  if (demo) u.searchParams.set("demo", encodeURIComponent(JSON.stringify(w)));
  else u.searchParams.set("event", w.id);
  return u.toString();
}
