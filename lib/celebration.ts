import type { Wedding } from "./data";
export type Details = {
  kind?: string;
  cover?: string;
  album?: string;
  program?: string;
  banner?: string;
  highlight?: string;
  language?: string;
  white?: boolean;
  book?: boolean;
  direct?: string;
  site?: string;
};
export const details = (w: Wedding): Details => w.studio.details || {};
export const urls = (s = "") =>
  s
    .split("\n")
    .map((x) => x.trim())
    .filter(Boolean);
export function https(s = "") {
  try {
    return new URL(s).protocol === "https:";
  } catch {
    return false;
  }
}
export function valid(w: Wedding) {
  const d = details(w);
  return [d.cover, d.direct, d.site, w.studio.logo, ...urls(d.album)].every(
    (x) => !x || https(x),
  );
}
export function start(w: Wedding) {
  return new Date(w.date + "T" + (w.time || "00:00") + "+05:30").getTime();
}
export function calendar(w: Wedding) {
  const stamp = (t: number) =>
    new Date(t).toISOString().replace(/[-:]/g, "").split(".")[0] + "Z";
  return (
    "https://calendar.google.com/calendar/render?" +
    new URLSearchParams({
      action: "TEMPLATE",
      text: w.bride + " & " + w.groom + " • " + (details(w).kind || "Wedding"),
      dates: stamp(start(w)) + "/" + stamp(start(w) + 7200000),
      location: w.venue + ", " + w.city,
      details: w.message,
    })
  );
}
export function invite(w: Wedding, lang: string) {
  const names = w.bride + " & " + w.groom,
    where = [w.venue, w.city].filter(Boolean).join(", "),
    when = [w.date, w.time].filter(Boolean).join(" ");
  return lang === "తెలుగు"
    ? names +
        " వేడుకకు మీకు మా హృదయపూర్వక ఆహ్వానం! " +
        when +
        " IST · " +
        where +
        " సమక్షంలో లేదా ప్రత్యక్ష ప్రసారంలో మాతో చేరండి."
    : lang === "हिन्दी"
      ? names +
        " के समारोह में आपका हार्दिक स्वागत है। " +
        when +
        " IST · " +
        where +
        "। हमारे साथ यहाँ या लाइव जुड़ें।"
      : "Please join us in celebrating " +
        names +
        " on " +
        when +
        " IST at " +
        where +
        ". Come celebrate in person or tune in online.";
}
