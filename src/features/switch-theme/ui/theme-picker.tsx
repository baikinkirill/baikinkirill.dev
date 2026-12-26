"use client";

import { Button } from "@heroui/react";
import { useTheme } from "next-themes";
import { useLayoutEffect, useSyncExternalStore } from "react";
import "./theme-picker.css";

const modes = ["light", "dark"] as const;

function subscribeToTheme(onChange: () => void) {
  const observer = new MutationObserver(onChange);
  observer.observe(document.documentElement, { attributeFilter: ["data-theme"] });
  return () => observer.disconnect();
}

function getAppliedTheme() {
  const theme = document.documentElement.getAttribute("data-theme");
  return theme === "light" || theme === "dark" ? theme : undefined;
}

function getServerTheme() {
  return undefined;
}

function ThemeIcon({ dark }: { readonly dark: boolean }) {
  return (
    <svg
      className="od-icon theme-glyph"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.85"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      focusable="false"
    >
      {dark ? (
        <path d="M20.7 14.35A9.1 9.1 0 0 1 9.65 3.3a9.12 9.12 0 1 0 11.05 11.05Z" />
      ) : (
        <>
          <circle cx="12" cy="12" r="4.25" />
          <path d="M12 1.65v2.23m0 16.24v2.23M1.65 12h2.23m16.24 0h2.23M4.67 4.67l1.58 1.58m11.5 11.5 1.58 1.58m0-14.66-1.58 1.58m-11.5 11.5-1.58 1.58" />
        </>
      )}
    </svg>
  );
}

export function ThemePicker() {
  const { setTheme } = useTheme();
  // Read the applied attribute so --bg is current even when the provider
  // updates the DOM after committing its React state.
  const theme = useSyncExternalStore(subscribeToTheme, getAppliedTheme, getServerTheme);

  useLayoutEffect(() => {
    if (!theme) return;

    const meta = document.querySelector<HTMLMetaElement>('meta[name="theme-color"]');
    const background = getComputedStyle(document.documentElement).getPropertyValue("--bg").trim();
    if (meta && background) meta.content = background;
  }, [theme]);

  return (
    <div className="theme-picker od-row" role="group" aria-label="Theme" data-selected={theme}>
      {modes.map((value) => (
        <Button
          key={value}
          variant="ghost"
          isIconOnly
          className="mode-button od-touch"
          aria-label={value === "dark" ? "Dark mode" : "Light mode"}
          aria-pressed={theme === value}
          onPress={() => setTheme(value)}
        >
          <ThemeIcon dark={value === "dark"} />
        </Button>
      ))}
    </div>
  );
}
