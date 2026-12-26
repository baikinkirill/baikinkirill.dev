import assert from "node:assert/strict";
import { test } from "node:test";
import { contactLinks } from "./profile";

test("a missing or blank address does not create an empty link", () => {
  const contacts = { telegram: "  ", github: "https://github.com/example" };
  assert.deepEqual(contactLinks(contacts).map(link => link.href), ["https://github.com/example"]);
});

test("non-web addresses cannot become social links", () => {
  for (const github of ["javascript:alert(1)", "http://example.org", "https://"]) {
    assert.throws(() => contactLinks({ github }), TypeError);
  }
});

test("mail links normalize pasted mailto prefixes exactly once", () => {
  const contacts = { email: " mailto:hello@example.org " };
  assert.equal(contactLinks(contacts)[0]?.href, "mailto:hello@example.org");
});
