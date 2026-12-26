import { readFile } from "node:fs/promises";
import { join } from "node:path";
import { cache } from "react";
import { profileSchema } from "./model/profile";

export const readProfile = cache(async () => {
  const file = await readFile(join(process.cwd(), "profile.json"), "utf8");
  return profileSchema.parse(JSON.parse(file));
});
