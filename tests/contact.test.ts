import assert from "node:assert/strict";
import { test } from "node:test";

process.env.RESEND_API_KEY = "test";
let sent: any = null;
globalThis.fetch = (async (_url: unknown, init: any) => {
  sent = JSON.parse(init.body);
  return Response.json({ id: "x" });
}) as typeof fetch;
// Imported after the key is set, because the module creates its client on load.
const { default: handler } = await import("../api/contact");

const valid = { name: "Ann", email: "ann@example.com", message: "Hello" };
async function submit(body: unknown, method = "POST") {
  sent = null;
  let status = 0;
  const res = { status(code: number) { status = code; return this; }, json() { return this; } };
  await handler({ method, body }, res);
  return status;
}

test("a valid submission is emailed with the visitor as reply-to", async () => {
  assert.equal(await submit({ ...valid, company: "", phone: "", service: "chatbot" }), 200);
  assert.equal(sent.reply_to, "ann@example.com");
  assert.match(sent.html, /Hello/);
});

test("visitor input is escaped in the email", async () => {
  const html = "<img src=x>";
  assert.equal(await submit({ ...valid, name: html, company: html, message: html }), 200);
  assert.doesNotMatch(sent.html, /<img/);
});

test("invalid submissions are rejected without sending", async () => {
  const bad = [
    undefined, {}, { ...valid, name: " " }, { ...valid, email: "nope" }, { ...valid, email: ["ann@example.com"] },
    { ...valid, message: "" }, { ...valid, message: "a".repeat(5001) }, { ...valid, company: { a: 1 } },
  ];
  for (const body of bad) {
    assert.equal(await submit(body), 400, JSON.stringify(body)?.slice(0, 80));
    assert.equal(sent, null);
  }
  assert.equal(await submit(valid, "GET"), 405);
});

test("honeypot submissions look successful but are not sent", async () => {
  assert.equal(await submit({ ...valid, _honeypot: "bot" }), 200);
  assert.equal(sent, null);
});
