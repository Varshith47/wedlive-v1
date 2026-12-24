import { user, privileged, fail } from "@/lib/server";
export async function POST(req: Request) {
  const {
    RAZORPAY_KEY_ID: id,
    RAZORPAY_KEY_SECRET: key,
    RAZORPAY_WEBHOOK_SECRET: secret,
    RAZORPAY_PLAN_ID: plan,
  } = process.env;
  if (
    !id ||
    !key ||
    !secret ||
    !privileged() ||
    process.env.NEXT_PUBLIC_ENABLE_BILLING !== "true"
  )
    return fail("Billing is disabled", 503);
  const u = await user(req);
  if (!u) return fail("Sign in first", 401);
  const { tier } = await req.json();
  if (!["Standard", "Premium", "Studio Pro"].includes(tier))
    return fail("Invalid plan");
  const recurring = tier === "Studio Pro";
  if (recurring && !plan) return fail("Monthly plan unavailable");
  const notes = { owner: u.id, tier };
  const data = recurring
    ? { plan_id: plan, total_count: 12, quantity: 1, notes }
    : {
        amount: tier === "Standard" ? 49900 : 99900,
        currency: "INR",
        description: "WedLive " + tier + " event credit",
        notes,
      };
  const r = await fetch(
    "https://api.razorpay.com/v1/" +
      (recurring ? "subscriptions" : "payment_links"),
    {
      method: "POST",
      headers: {
        Authorization:
          "Basic " + Buffer.from(id + ":" + key).toString("base64"),
        "Content-Type": "application/json",
      },
      body: JSON.stringify(data),
    },
  );
  if (!r.ok) return fail("Checkout unavailable", 502);
  return Response.json({ url: (await r.json()).short_url });
}
