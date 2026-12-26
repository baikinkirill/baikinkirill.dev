import { z } from "zod";

const social = z.string().trim().pipe(z.url({ protocol: /^https$/ }).or(z.literal(""))).optional();

export const profileSchema = z.object({
  name: z.string().trim().min(1),
  role: z.string().trim().min(1),
  bio: z.string().default(""),
  experience: z.array(z.object({
    company: z.string(),
    role: z.string(),
    period: z.string(),
  })).default([]),
  contacts: z.object({
    telegram: social,
    github: social,
    linkedin: social,
    x: social,
    instagram: social,
    email: z.string().trim().transform(value => value.replace(/^mailto:/i, ""))
      .pipe(z.email().or(z.literal(""))).optional(),
  }),
});

export type Profile = Readonly<z.infer<typeof profileSchema>>;

// Visual centers in the original 682 × 148 strip, in display order.
export const channels = [
  ["telegram", "Telegram", 61.5, 73],
  ["github", "GitHub", 166, 70.5],
  ["linkedin", "LinkedIn", 267.5, 70],
  ["x", "X", 366, 71],
  ["instagram", "Instagram", 466, 71],
  ["email", "Email", 566, 71],
] as const;

export function contactLinks(contacts: Profile["contacts"]) {
  return channels.flatMap(([id, label, cx, cy]) => {
    const value = contacts[id];
    if (!value) return [];
    const href = id === "email" ? `mailto:${value}` : value;
    return [{ id, label, cx, cy, value, href }];
  });
}
