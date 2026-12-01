import assert from "node:assert/strict";
import { afterEach, beforeEach, mock, test } from "node:test";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { loadModule, readSource } from "./load.mjs";

const { submitContact, contactLimits } = loadModule("src/lib/contact.ts");
const valid = { name: "Sender Name", email: "sender@example.com", message: "Hello there.", "bot-field": "" };

beforeEach(() => {
  mock.method(globalThis, "fetch", () => {
    throw new Error("Unmocked network request");
  });
});
afterEach(() => mock.restoreAll());

const invalidCases = {
  "blank name": { name: "   " },
  "blank email": { email: "" },
  "blank message": { message: " \n\t " },
  "email without domain": { email: "a@" },
  "email without user": { email: "@example.com" },
  "email with space": { email: "a b@example.com" },
  "name over limit": { name: "x".repeat(contactLimits.name + 1) },
  "message over limit": { message: "x".repeat(contactLimits.message + 1) },
};

for (const [label, change] of Object.entries(invalidCases)) {
  test(`${label} is rejected with a message and never sent`, async () => {
    const result = await submitContact({ ...valid, ...change });
    assert.equal(result.status, "invalid");
    assert.ok(result.error.length > 0);
    assert.equal(fetch.mock.callCount(), 0);
  });
}

test("valid input is posted to the Netlify form definition, trimmed and URL-encoded", async () => {
  mock.method(globalThis, "fetch", async () => new Response(""));
  const result = await submitContact({ ...valid, name: "  Ana & Bo  ", message: "50% done?\nYes", "bot-field": "bot" });

  assert.deepEqual(result, { status: "sent" });
  const [url, init] = fetch.mock.calls[0].arguments;
  assert.equal(url, "/__forms.html");
  assert.equal(init.method, "POST");
  assert.deepEqual(Object.fromEntries(new URLSearchParams(init.body)), {
    "form-name": "portfolio-contact",
    name: "Ana & Bo",
    email: "sender@example.com",
    message: "50% done?\nYes",
    "bot-field": "bot",
  });
});

const failures = {
  "HTTP error": async () => new Response("", { status: 500 }),
  "redirect to another page": async () => Object.defineProperty(new Response(""), "redirected", { value: true }),
  "network error": async () => { throw new TypeError("offline"); },
};

for (const [label, fetchImpl] of Object.entries(failures)) {
  test(`${label} reports a failed delivery`, async () => {
    mock.method(globalThis, "fetch", fetchImpl);
    assert.deepEqual(await submitContact(valid), { status: "failed" });
  });
}

test("a request that never answers times out as a failed delivery", async () => {
  mock.timers.enable({ apis: ["setTimeout"] });
  mock.method(globalThis, "fetch", (_url, { signal }) => new Promise((_resolve, reject) => {
    signal.addEventListener("abort", () => reject(new DOMException("Aborted", "AbortError")));
  }));
  const pending = submitContact(valid);
  mock.timers.tick(20_000);
  assert.deepEqual(await pending, { status: "failed" });
});

// Netlify only accepts fields declared in the static definition it scans at deploy time.
test("rendered form fields match public/__forms.html and enforce the length limits", () => {
  const ContactForm = loadModule("src/app/contact/ContactForm.tsx").default;
  const html = renderToStaticMarkup(createElement(ContactForm));
  const staticHtml = readSource("public/__forms.html");
  const fieldNames = (markup) => [...markup.matchAll(/<(?:input|textarea)\b[^>]*\bname="([^"]+)"/g)].map((m) => m[1]).sort();

  assert.deepEqual(fieldNames(html), ["bot-field", "email", "form-name", "message", "name"]);
  assert.deepEqual(fieldNames(html), fieldNames(staticHtml));
  assert.match(staticHtml, /name="portfolio-contact"[^>]*data-netlify="true"[^>]*netlify-honeypot="bot-field"/);
  for (const [name, limit] of Object.entries(contactLimits)) {
    const control = html.match(new RegExp(`<(?:input|textarea)\\b[^>]*name="${name}"[^>]*>`))[0];
    assert.match(control, new RegExp(`maxLength="${limit}"`));
    assert.match(control, /required=""/);
  }
});

test("contact page shows every way to reach Saif", () => {
  const { contact } = loadModule("src/lib/site.ts");
  const ContactPage = loadModule("src/app/contact/page.tsx").default;
  const html = renderToStaticMarkup(createElement(ContactPage));
  for (const href of [`mailto:${contact.email}`, contact.phone.href, contact.github, contact.linkedin]) {
    assert.ok(html.includes(`href="${href}"`), href);
  }
  assert.ok(html.includes('<form name="portfolio-contact"'));
});
