"use client";

import { Link, Tooltip } from "@heroui/react";
import type { IconType } from "react-icons";
import {
  RiAtLine,
  RiGithubFill,
  RiInstagramLine,
  RiLinkedinFill,
  RiTelegram2Fill,
  RiTwitterXFill,
} from "react-icons/ri";
import { contactLinks, type Profile } from "@/entities/profile";
import "./contacts.css";

const contactIcons = {
  telegram: RiTelegram2Fill,
  github: RiGithubFill,
  linkedin: RiLinkedinFill,
  x: RiTwitterXFill,
  instagram: RiInstagramLine,
  email: RiAtLine,
} satisfies Record<keyof Profile["contacts"], IconType>;

export function ContactRow({ contacts }: { readonly contacts: Profile["contacts"] }) {
  return (
    <nav className="contacts od-cluster" aria-label="Contact links">
      {contactLinks(contacts).map(({ id, label, value, href }) => {
        const Icon = contactIcons[id];
        const isMail = id === "email";
        const title = isMail ? value : label;
        return (
          <Tooltip key={id} delay={320} closeDelay={60}>
            <Link
              href={href}
              {...(isMail ? {} : { target: "_blank", rel: "noopener noreferrer" })}
              className="contact od-touch"
              aria-label={isMail ? `Email ${value}` : label}
            >
              <Icon aria-hidden="true" />
            </Link>
            <Tooltip.Content placement="bottom" offset={8} className="hint">
              {title}
            </Tooltip.Content>
          </Tooltip>
        );
      })}
    </nav>
  );
}
