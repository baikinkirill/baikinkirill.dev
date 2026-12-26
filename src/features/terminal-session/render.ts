import { contactLinks, type Profile } from "@/entities/profile";

const profileCommands = [
  ["whoami", "About me"],
  ["experience", "Work experience"],
  ["contact", "Contact links"],
] as const;
const menu = [
  ...profileCommands,
  ["help", "List commands"],
  ["clear", "Clear the screen"],
  ["exit", "End session"],
] as const;

export const documents: readonly string[] = profileCommands.map(([name]) => name);
export const vocabulary: readonly string[] = [
  ...menu.map(([name]) => name), "ls", "cat", "pwd", "echo", "date",
];
export const shellIdentity = "root@localhost";
export const nl = "\r\n";
export const erase = "\r\x1b[2K";
export const home = "\x1b[2J\x1b[H\x1b[3J";

// Only the renderer may introduce terminal control sequences.
export function text(value: string) {
  return value.replace(/\p{Cc}/gu, " ");
}

const sgr = (code: string, value: string) => `\x1b[${code}m${value}\x1b[0m`;
const dim = (value: string) => sgr("90", value);
const bright = (value: string) => sgr("1;37", value);
const red = (value: string) => sgr("31", value);
const osc = (id: string, label: string) => `\x1b]8;;profile:${id}\x1b\\${label}\x1b]8;;\x1b\\`;
export const commandLink = (name: string) => osc(`run/${name}`, sgr("36", name));
export const prompt = `${sgr("1;32", shellIdentity)}:${sgr("1;34", "~")}${bright("#")} `;

export function banner(profile: Profile, previous: Date | null) {
  return [
    bright(`Welcome to ${text(profile.name)}'s terminal.`),
    ...(previous ? [dim(`Last session: ${previous.toUTCString()}`)] : []),
    `Type ${commandLink("help")} to list commands.`,
  ].join(nl) + nl + nl;
}

export type Links = ReadonlyMap<string, { url: string; label: string }>;

function contacts(profile: Profile) {
  const links = new Map<string, { url: string; label: string }>();
  const rows = contactLinks(profile.contacts).map(({ label, value, href }) => {
    const prefix = `  ${label.padEnd(11)}`;
    const url = text(href).trim();
    const display = text(value).trim();
    if (!/^(https?:\/\/|mailto:)/i.test(url)) return prefix + display;
    const id = `url/${url}`;
    links.set(id, { url, label: display });
    return prefix + osc(id, sgr("4;36", display));
  });
  return { output: rows.join(nl), links };
}

function experience(profile: Profile) {
  const [role = "", company = ""] = text(profile.role).split(" at ");
  return [{ role, company, period: "Present" }, ...profile.experience]
    .map(job => bright(text(job.company || job.role))
      + (job.period ? dim(`  ·  ${text(job.period)}`) : "")
      + (job.company ? nl + text(job.role) : ""))
    .join(nl + nl);
}

function help() {
  const rows = menu.map(([name, description]) =>
    `  ${commandLink(name)}${" ".repeat(14 - name.length)}${description}`);
  rows.splice(profileCommands.length, 0, "");
  return rows.join(nl);
}

// The clock is an input. Only return links actually printed by this command.
export function render(line: string, profile: Profile, now: Date): { output: string; links?: Links } {
  const [word = "", ...args] = line.split(/\s+/);
  const name = word.toLowerCase();
  switch (name) {
    case "": return { output: "" };
    case "help": return { output: help() };
    case "ls": return { output: documents.map(commandLink).join("  ") };
    case "pwd": return { output: "/root" };
    case "echo": return { output: line.slice(word.length).trimStart() };
    case "date": return { output: now.toUTCString() };
    case "cat":
      if (!args.length) return { output: `usage: cat [${documents.join(" | ")}]` };
      break;
    default:
      if (!documents.includes(name)) {
        return { output: red("zsh: command not found: ") + word + "  " + dim("→ ") + commandLink("help") };
      }
  }

  const files = name === "cat" ? args : [name];
  let contact: ReturnType<typeof contacts> | undefined;
  const output = files.map(file => {
    switch (file.replace(/^\.\//, "").replace(/\.txt$/, "").toLowerCase()) {
      case "whoami":
        return [bright(text(profile.name)), text(profile.role), text(profile.bio)].filter(Boolean).join(nl);
      case "experience": return experience(profile);
      case "contact":
        contact ??= contacts(profile);
        return contact.output;
      default: return red("cat: ") + file + ": No such file or directory";
    }
  }).join(nl);
  return contact ? { output, links: contact.links } : { output };
}
