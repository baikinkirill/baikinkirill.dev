import assert from "node:assert/strict";
import { test } from "node:test";
import { contactLinks, profileSchema } from "./profile";

const identity = { name: "Example", role: "Developer" };

test("a missing or blank address does not create an empty link", () => {
  const { contacts } = profileSchema.parse({
    ...identity,
    contacts: { telegram: "", github: "https://github.com/example" },
  });
  assert.deepEqual(contactLinks(contacts).map(link => link.href), ["https://github.com/example"]);
});

test("non-web addresses cannot become social links", () => {
  const result = profileSchema.safeParse({
    ...identity,
    contacts: { github: "javascript:alert(1)" },
  });
  assert.equal(result.success, false);
});

test("mail links normalize pasted mailto prefixes exactly once", () => {
  const { contacts } = profileSchema.parse({
    ...identity,
    contacts: { email: " mailto:hello@example.org " },
  });
  assert.equal(contactLinks(contacts)[0]?.href, "mailto:hello@example.org");
});
