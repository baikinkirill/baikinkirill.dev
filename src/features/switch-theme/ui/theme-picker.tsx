"use client";

import { Button } from "@heroui/react";
import { useTheme } from "next-themes";
import { useLayoutEffect, useSyncExternalStore } from "react";
import { RiMoonLine, RiSunLine } from "react-icons/ri";
import "./theme-picker.css";

const modes = [
  { value: "light", label: "Light mode", Icon: RiSunLine },
  { value: "dark", label: "Dark mode", Icon: RiMoonLine },
] as const;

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
      {modes.map(({ value, label, Icon }) => (
        <Button
          key={value}
          variant="ghost"
          isIconOnly
          className="mode-button od-touch"
          aria-label={label}
          aria-pressed={theme === value}
          onPress={() => setTheme(value)}
        >
          <Icon size={20} aria-hidden="true" />
        </Button>
      ))}
    </div>
  );
}
