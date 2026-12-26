import assert from "node:assert/strict";
import { test } from "node:test";
import type { Profile } from "@/entities/profile";
import { render } from "./render";

const profile: Profile = {
  name: "Example",
  role: "Engineer at Example Inc",
  bio: "",
  experience: [],
  contacts: { github: "", email: "hello@example.org" },
};

test("cat resolves relative profile documents without treating other paths as files", () => {
  const { output, links } = render("cat ./contact.txt ../contact", profile, new Date());
  assert.deepEqual(Array.from(links?.values() ?? []), [
    { url: "mailto:hello@example.org", label: "hello@example.org" },
  ]);
  assert.ok(output.includes("../contact: No such file or directory"));
});

test("profile text cannot inject terminal control sequences", () => {
  const { output } = render("whoami", { ...profile, bio: "one\x1b[2Jtwo\u009b" }, new Date());
  assert.ok(output.includes("one [2Jtwo "));
  assert.ok(!output.includes("\x1b[2J"));
});
