import type { Metadata } from "next";
import { connection } from "next/server";
import { HomePage } from "@/_pages/home";
import { readProfile } from "@/entities/profile/index.server";

export async function generateMetadata(): Promise<Metadata> {
  await connection();
  const { name, role, bio } = await readProfile();
  return { title: `${name} — ${role}`, description: bio || role };
}

export default async function Page() {
  await connection();
  return <HomePage profile={await readProfile()} />;
}
