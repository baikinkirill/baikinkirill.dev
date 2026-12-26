"use client";

import { Link, Tooltip } from "@heroui/react";
import { contactLinks, type Profile } from "@/entities/profile";
import "./contacts.css";

function OriginalMark({ channel, cx, cy }: {
  readonly channel: keyof Profile["contacts"];
  readonly cx: number;
  readonly cy: number;
}) {
  const id = `mark-${channel}`;
  // Extract the white ink from the strip and tint it without losing antialiasing.
  return (
    <svg className="od-icon social-glyph" width="64" height="64" viewBox="0 0 64 64"
      aria-hidden="true" focusable="false" xmlns="http://www.w3.org/2000/svg">
      <defs>
        <filter id={id} x="0" y="0" width="64" height="64" filterUnits="userSpaceOnUse" colorInterpolationFilters="sRGB">
          <feColorMatrix in="SourceGraphic" type="matrix" result="stencil" values="
          0 0 0 0 0
          0 0 0 0 0
          0 0 0 0 0
          1.0669456 0 0 0 -0.0669456"/>
          <feFlood floodColor="currentColor" result="ink"/>
          <feComposite in="ink" in2="stencil" operator="in"/>
        </filter>
      </defs>
      <g filter={`url(#${id})`}>
        <image x={32 - cx} y={32 - cy} width="682" height="148" href="/contacts/image.png"/>
      </g>
    </svg>
  );
}

export function ContactRow({ contacts }: { readonly contacts: Profile["contacts"] }) {
  return (
    <nav className="contacts od-cluster" aria-label="Contact links">
      {contactLinks(contacts).map(({ id, label, cx, cy, value, href }) => {
        const isMail = id === "email";
        return (
          <Tooltip key={id} delay={320} closeDelay={60}>
            <Link href={href} {...(isMail ? {} : { target: "_blank", rel: "noopener noreferrer" })}
              className="contact od-touch" aria-label={isMail ? `Email ${value}` : label}>
              <OriginalMark channel={id} cx={cx} cy={cy}/>
            </Link>
            <Tooltip.Content placement="bottom" offset={8} className="hint">
              {isMail ? value : label}
            </Tooltip.Content>
          </Tooltip>
        );
      })}
    </nav>
  );
}
