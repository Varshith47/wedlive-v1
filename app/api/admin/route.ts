import { privileged, fail, user } from "@/lib/server";
export async function GET(req: Request) {
  const u = await user(req);
  if (u?.app_metadata.wedlive_admin !== true) return fail("Forbidden", 403);
  const db = privileged();
  if (!db) return fail("Server access is not configured", 503);
  const [studios, events, payments] = await Promise.all([
    db.from("studios").select("name,owner_id"),
    db.from("events").select("owner_id,status"),
    db.from("wl_payments").select("owner_id,plan,amount"),
  ]);
  if (studios.error || events.error || payments.error)
    return fail("Check migration", 503);
  const ids = new Set(
    [...studios.data, ...events.data, ...payments.data].map((r) => r.owner_id),
  );
  return Response.json(
    Array.from(ids, (id) => ({
      id,
      name:
        studios.data.find((s) => s.owner_id === id)?.name || "Unnamed studio",
      events: events.data.filter((e) => e.owner_id === id).length,
      published: events.data.filter(
        (e) => e.owner_id === id && e.status === "published",
      ).length,
      revenue:
        payments.data
          .filter((p) => p.owner_id === id)
          .reduce((s, p) => s + p.amount, 0) / 100,
    })),
    { headers: { "Cache-Control": "private, no-store" } },
  );
}
