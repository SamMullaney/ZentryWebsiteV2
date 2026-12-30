import assert from "node:assert/strict";
import { test } from "node:test";
import { POST } from "../api/chatbot/index";

process.env.OPENAI_API_KEY = "test";
let sent: any = null;
let upstreamStatus = 200;
let upstreamContent: object = { type: "output_text", text: "hi" };
globalThis.fetch = (async (_url: unknown, init: any) => {
  sent = JSON.parse(init.body);
  const body =
    upstreamStatus === 200
      ? { object: "response", output: [{ type: "message", content: [upstreamContent] }] }
      : { error: { message: "secret upstream detail" } };
  return Response.json(body, { status: upstreamStatus });
}) as typeof fetch;

let nextIp = 0;
const post = (body: string, ip = `ip-${nextIp++}`) => {
  sent = null;
  return POST(new Request("http://x/api/chatbot", { method: "POST", body, headers: { "x-real-ip": ip } }));
};
const chat = (messages: unknown, ip?: string) => post(JSON.stringify({ messages }), ip);
const user = (content: unknown) => ({ role: "user", content });

test("valid chat reaches the model, with extra fields and old history dropped", async () => {
  const history = Array.from({ length: 30 }, (_, i) => ({ role: i % 2 ? "assistant" : "user", content: `m${i}` }));
  const res = await chat([...history, { ...user("last"), extra: 1 }]);
  assert.equal(res.status, 200);
  assert.deepEqual(await res.json(), { message: "hi" });
  assert.equal(sent.input.length, 11);
  assert.deepEqual(sent.input.at(-1), user("last"));
});

test("invalid input is rejected before calling the model", async () => {
  const bad = [
    undefined, [], "hi", [null], [user("")], [user([{ type: "input_image" }])], [user("a".repeat(1001))],
    [{ role: "system", content: "x" }, user("hi")],
    [{ role: "developer", content: "x" }, user("hi")],
    [user("hi"), { role: "assistant", content: "x" }],
  ];
  for (const messages of bad) {
    assert.equal((await chat(messages)).status, 400, JSON.stringify(messages));
    assert.equal(sent, null);
  }
  assert.equal((await post("not json")).status, 400);
  assert.equal((await post("null")).status, 400);
});

test("rate limits each visitor separately", async () => {
  for (let i = 0; i < 10; i++) assert.equal((await chat([user("hi")], "spammer")).status, 200);
  assert.equal((await chat([user("hi")], "spammer")).status, 429);
  assert.equal(sent, null);
  assert.equal((await chat([user("hi")], "someone-else")).status, 200);
});

test("upstream error details are not exposed", async () => {
  upstreamStatus = 401;
  const res = await chat([user("hi")]);
  upstreamStatus = 200;
  assert.equal(res.status, 500);
  assert.doesNotMatch(await res.text(), /secret/);
});

test("a model refusal does not break the rest of the conversation", async () => {
  upstreamContent = { type: "refusal", refusal: "no" };
  const { message } = await (await chat([user("q")])).json();
  assert.ok(message);
  assert.equal((await chat([user("q"), { role: "assistant", content: message }, user("hi")])).status, 200);
});
