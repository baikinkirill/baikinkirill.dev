import type { Metadata } from "next";
import { HomePage } from "@/_pages/home";
import { profile } from "@/entities/profile";

export const metadata: Metadata = {
  title: `${profile.name} — ${profile.role}`,
  description: profile.bio || profile.role,
};

export default function Page() {
  return <HomePage profile={profile} />;
}
