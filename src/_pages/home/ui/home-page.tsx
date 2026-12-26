import type { Profile } from "@/entities/profile";
import { ContactRow } from "@/features/contact-links";
import { ThemePicker } from "@/features/switch-theme";
import { TerminalKey } from "@/widgets/profile-terminal";
import "./home.css";

export function HomePage({ profile }: { readonly profile: Profile }) {
  const { name, role, contacts } = profile;
  const nameClass = name.length > 26 ? "name-extended" : name.length > 16 ? "name-long" : undefined;

  return (
    <div className="page">
      <header className="page-tools">
        <ThemePicker />
      </header>
      <main className="identity od-stack" aria-labelledby="name">
        <TerminalKey profile={profile} />
        <div className="intro od-stack">
          <h1 className={nameClass} id="name">{name}</h1>
          <p className="occupation">{role}</p>
        </div>
        <ContactRow contacts={contacts} />
      </main>
    </div>
  );
}
