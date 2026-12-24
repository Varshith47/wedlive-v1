import { createClient } from "@supabase/supabase-js";
const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
const options = { auth: { persistSession: false, autoRefreshToken: false } };
export async function user(req: Request) {
  const token = req.headers.get("authorization")?.match(/^Bearer (.+)$/)?.[1];
  if (!token || !url || !process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY) return null;
  const db = createClient(
    url,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY,
    options,
  );
  return (await db.auth.getUser(token)).data.user;
}
export function privileged() {
  const key = process.env.SUPABASE_SERVICE_ROLE_KEY;
  return key && url ? createClient(url, key, options) : null;
}
export const fail = (error: string, status = 400) =>
  Response.json({ error }, { status });
