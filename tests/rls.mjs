import { PGlite } from "@electric-sql/pglite";
import fs from "node:fs";
import assert from "node:assert/strict";
const db = new PGlite();
const owner = "10000000-0000-4000-8000-000000000001",
  other = "10000000-0000-4000-8000-000000000002";
await db.exec(
  `create role anon;create role authenticated;create role service_role;create schema auth; create table auth.users(id uuid primary key); insert into auth.users values ('${owner}'),('${other}');create function auth.uid() returns uuid language sql stable as $$ select current_setting('app.uid',true)::uuid $$; grant usage on schema auth to authenticated;`,
);
for (const file of ["schema", "v5", "v5"])
  await db.exec(fs.readFileSync("supabase/" + file + ".sql", "utf8"));
const q = async (s) => (await db.query(s)).rows;
await db.exec(
  `set role authenticated; set app.uid='${owner}'; insert into events(id,owner_id,bride,groom,date,theme,status,studio) values ('w','${owner}','A','B',current_date,'royal','published','{"details":{"book":true}}'),('d','${owner}','C','D',current_date,'ivory','draft','{}');set role anon`,
);
assert.equal((await q("select * from events")).length, 1);
await assert.rejects(q("select wl_guest('d','list')"));
await q("select wl_guest('w','view')");
await q("select wl_guest('w','view')");
await q("select wl_guest('w','reply','Anna','Love',3)");
await assert.rejects(q("select * from wl_responses"));
assert.deepEqual((await q("select wl_guest('w','list')"))[0].wl_guest, []);
await db.exec(`set role authenticated;set app.uid='${other}'`);
for (const s of [
  "select * from wl_responses",
  "select * from wl_views",
  "update events set bride='wrong' returning id",
  "update wl_responses set approved=true returning id",
])
  assert.equal((await q(s)).length, 0);
await db.exec(`set app.uid='${owner}';update wl_responses set approved=true`);
assert.equal((await q("select * from wl_responses"))[0].attending, 3);
assert.equal(Number((await q("select hits from wl_views"))[0].hits), 2);
await db.exec("set role anon");
assert.deepEqual((await q("select wl_guest('w','list')"))[0].wl_guest, [
  { guest: "Anna", wish: "Love" },
]);
await db.close();
console.log(
  "PASS migration twice, draft isolation, tenant isolation, moderation, anonymous privacy, views",
);
