import { PGlite } from "@electric-sql/pglite";
import assert from "node:assert/strict";
import fs from "node:fs";
const db = new PGlite();
const [admin, studio, second] = [1, 2, 3].map(
  (i) => "10000000-0000-4000-8000-00000000000" + i,
);
await db.exec(`create role anon;create role authenticated;create role service_role;create schema auth;create table auth.users(id uuid primary key,email text,email_confirmed_at timestamptz default now(),is_anonymous boolean default false);insert into auth.users(id,email)values('${admin}','owner@test.invalid'),('${studio}','a@test.invalid'),('${second}','b@test.invalid');create function auth.uid() returns uuid language sql stable as $$ select current_setting('app.uid',true)::uuid $$;grant usage on schema auth to authenticated;
create schema vault;create table vault.secrets(id uuid primary key default gen_random_uuid(), decrypted_secret text);create view vault.decrypted_secrets as select * from vault.secrets;create function vault.create_secret(k text)returns uuid language sql as $$insert into vault.secrets(decrypted_secret) values(k) returning id$$;create function vault.update_secret(s uuid,k text) returns void language sql as $$update vault.secrets set decrypted_secret=k where id=s$$;`);
for (const f of ["schema", "v5", "operations"])
  await db.exec(fs.readFileSync("supabase/" + f + ".sql", "utf8"));
const as = (id) =>
  db.exec(`reset role;set app.uid='${id}';set role authenticated`);
const rpc = async (cmd, p = {}) =>
  (
    await db.query("select public.wl_operations($1,$2) result", [
      cmd,
      JSON.stringify(p),
    ])
  ).rows[0].result;
await db.exec(
  "insert into wl_private.operator(email) values('owner@test.invalid');set role anon",
);
await assert.rejects(rpc("report"));
await as(studio);
const create = () =>
  db.exec(
    `insert into events(id,owner_id,bride,groom,date,theme,status,studio) values('w','${studio}','A','B',current_date,'royal','published','{}')`,
  );
await assert.rejects(create());
await rpc("apply", { name: "Test Studio", phone: "12345678" });
await assert.rejects(create());
await assert.rejects(rpc("decide", { id: studio, status: "approved" }));
await assert.rejects(rpc("report"));
await as(second);
await rpc("apply", { name: "Other Studio", phone: "12345678" });
await as(admin);
assert.equal((await rpc("access")).role, "admin");
for (const id of [studio, second])
  await rpc("decide", { id, status: "approved" });
await rpc("merchant", { merchant: "example", vpa: "example@bank" });
await as(studio);
await create();
await rpc("claim", {
  utr: "123456789012",
  plan: "Premium",
  vpa: "example@bank",
});
await as(admin);
const report = await rpc("report");
assert.equal(report.events.length, 1);
const review = { id: report.claims[0].id, status: "approved" };
await rpc("review", review);
await assert.rejects(rpc("review", review));
assert.equal((await rpc("report")).revenue, 99900);
await rpc("assign", {
  event: "w",
  video: "abcdefghijk",
  key: "test-key-only-123",
});
await as(second);
await assert.rejects(rpc("key", { event: "w" }));
await assert.rejects(rpc("review", review));
await as(studio);
assert.equal(await rpc("key", { event: "w" }), "test-key-only-123");
await db.exec("update events set stream='wrong' where id='w'");
assert.match(
  (await db.query("select stream from events")).rows[0].stream,
  /abcdefghijk/,
);
await as(admin);
await rpc("decide", { id: studio, status: "suspended" });
await as(studio);
await assert.rejects(rpc("key", { event: "w" }));
await db.exec("reset role");
assert.equal((await db.query("select * from vault.secrets")).rows.length, 0);
assert.equal(
  (await db.query("select status from events")).rows[0].status,
  "draft",
);
await db.close();
console.log(
  "PASS access gates, two studio isolation, review, replay, assignment, suspension and Vault mock cleanup",
);
