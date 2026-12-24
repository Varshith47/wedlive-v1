import { privileged, fail } from "@/lib/server";
import { createHmac, timingSafeEqual } from "node:crypto";
export async function POST(req: Request) {
  const db = privileged(),
    secret = process.env.RAZORPAY_WEBHOOK_SECRET;
  if (!db || !secret) return fail("Disabled", 503);
  const raw = await req.text(),
    signature = req.headers.get("x-razorpay-signature") || "";
  if (
    !/^[a-f0-9]{64}$/i.test(signature) ||
    !timingSafeEqual(
      Buffer.from(signature, "hex"),
      createHmac("sha256", secret).update(raw).digest(),
    )
  )
    return fail("Invalid signature", 401);
  const { event, payload } = JSON.parse(raw);
  if (!["payment_link.paid", "subscription.charged"].includes(event))
    return Response.json({ ignored: true });
  const sub = event === "subscription.charged",
    source = sub ? payload.subscription?.entity : payload.payment_link?.entity;
  const p = payload.payment?.entity,
    notes = source?.notes;
  if (
    !notes?.owner ||
    !p?.id ||
    !source.id ||
    !["Standard", "Premium", "Studio Pro"].includes(notes.tier)
  )
    return Response.json({ ignored: true });
  if (
    p.status !== "captured" ||
    p.currency !== "INR" ||
    (sub
      ? notes.tier !== "Studio Pro" ||
        source.plan_id !== process.env.RAZORPAY_PLAN_ID ||
        p.amount !== 299900
      : notes.tier === "Studio Pro" ||
        p.amount !== (notes.tier === "Standard" ? 49900 : 99900))
  )
    return fail("Unexpected payment");
  const { error } = await db
    .from("wl_payments")
    .upsert(
      {
        payment_id: p.id,
        order_id: sub ? p.id : source.id,
        owner_id: notes.owner,
        plan: notes.tier,
        amount: p.amount,
        paid_at: new Date(p.created_at * 1000).toISOString(),
      },
      { onConflict: "payment_id", ignoreDuplicates: true },
    );
  return error ? fail("Retry", 503) : Response.json({ received: true });
}
