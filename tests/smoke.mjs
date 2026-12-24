import { spawn } from "node:child_process";
import assert from "node:assert/strict";
const port = "3255";
const child = spawn(
  process.execPath,
  [
    "node_modules/next/dist/bin/next",
    "start",
    "--hostname",
    "127.0.0.1",
    "--port",
    port,
  ],
  {
    stdio: "inherit",
    env: {
      ...process.env,
      NEXT_PUBLIC_ENABLE_AI: "false",
    },
  },
);
try {
  const get = (path, method = "GET") =>
    fetch("http://127.0.0.1:" + port + path, { method });
  let response;
  for (let i = 0; i < 40 && !response; i++) {
    await new Promise((r) => setTimeout(r, 200));
    response = await get("/").catch(() => null);
  }
  assert.match(await response.text(), /Version 5/);
  for (const [p, status] of [
    ["admin", 410],
    ["invite", 503],
    ["checkout", 410],
    ["webhook", 410],
  ])
    assert.equal(
      (await get("/api/" + p, p === "admin" ? "GET" : "POST")).status,
      status,
    );
  console.log(
    "PASS landing page, admin denied, unconfigured services disabled",
  );
} finally {
  child.kill();
}
