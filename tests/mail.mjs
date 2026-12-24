import { mailError } from "../lib/mail.ts";
import assert from "node:assert/strict";
assert.equal(
  mailError({ code: "over_email_send_rate_limit", message: "limited" }).wait,
  60,
);
assert.match(
  mailError({ message: "Email rate limit exceeded" }).message,
  /hour/,
);
assert.equal(mailError({ status: 429, message: "Too many requests" }).wait, 60);
assert.equal(mailError({ message: "Bad password" }).wait, 0);
assert.match(
  mailError({ code: "email_address_invalid", message: "invalid" }).message,
  /delivery/,
);
console.log("PASS mail error handling");
