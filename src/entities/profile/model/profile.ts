const channels = [
  ["telegram", "Telegram"],
  ["github", "GitHub"],
  ["linkedin", "LinkedIn"],
  ["x", "X"],
  ["instagram", "Instagram"],
  ["email", "Email"],
] as const;

type Channel = (typeof channels)[number][0];

export type Profile = {
  readonly name: string;
  readonly role: string;
  readonly bio: string;
  readonly experience: readonly {
    readonly company: string;
    readonly role: string;
    readonly period: string;
  }[];
  readonly contacts: Readonly<Partial<Record<Channel, string>>>;
};

export const profile = {
  name: "Kirill Baikin",
  role: "Node.js Software Engineer at Yandex",
  bio: "",
  experience: [],
  contacts: {
    telegram: "https://t.me/baikinkirill",
    github: "https://github.com/baikinkirill",
    linkedin: "https://www.linkedin.com/in/baikinkirill",
    x: "https://x.com/baikinkirill",
    instagram: "https://instagram.com/baikinkirill",
    email: "kirill.baikin@icloud.com",
  },
} as const satisfies Profile;

export function contactLinks(contacts: Profile["contacts"]) {
  return channels.flatMap(([id, label]) => {
    const raw = contacts[id]?.trim();
    const value = id === "email" ? raw?.replace(/^mailto:/i, "") : raw;
    if (!value) return [];
    if (id === "email") {
      if (!/^[^\s@:?]+@[^\s@:?]+\.[^\s@:?]+$/.test(value)) {
        throw new TypeError("Invalid profile email address");
      }
    } else if (new URL(value).protocol !== "https:") {
      throw new TypeError(`${label} requires an HTTPS URL`);
    }
    const href = id === "email" ? `mailto:${value}` : value;
    return [{ id, label, value, href }];
  });
}
