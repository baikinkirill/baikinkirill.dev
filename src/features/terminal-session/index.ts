import type { ITerminalOptions } from "@xterm/xterm";
import type { Profile } from "@/entities/profile";
import { attachEditor } from "./editor";
import { attachLinks } from "./links";
import { banner } from "./render";
import { attachTouch } from "./touch";

export { shellIdentity } from "./render";

export type Shell = {
  focus(): void;
  size(): void;
  destroy(): void;
};

const fontSize = (host: HTMLElement) => host.clientWidth < 540 ? 14 : 16;

function options(host: HTMLElement, open: (uri: string) => void): ITerminalOptions {
  const colors = getComputedStyle(host);
  const token = (key: string) => colors.getPropertyValue(`--tty-${key}`).trim();
  return {
    fontFamily: '"JetBrains Mono", "SFMono-Regular", Menlo, Consolas, monospace',
    fontSize: fontSize(host),
    fontWeight: 400,
    fontWeightBold: 700,
    lineHeight: 1.32,
    letterSpacing: 0,
    scrollback: 2500,
    cursorStyle: "block",
    cursorInactiveStyle: "outline",
    cursorBlink: !matchMedia("(prefers-reduced-motion: reduce)").matches,
    allowTransparency: false,
    allowProposedApi: false,
    rightClickSelectsWord: true,
    macOptionIsMeta: true,
    screenReaderMode: true,
    scrollOnUserInput: true,
    theme: {
      background: token("bg"), foreground: token("fg"), cursor: token("cursor"),
      cursorAccent: token("bg"), selectionBackground: token("selection"),
      red: token("red"), brightRed: token("red"),
      green: token("green"), brightGreen: token("green"),
      blue: token("blue"), brightBlue: token("blue"),
      cyan: token("cyan"), brightCyan: token("cyan"),
      black: token("bg"), brightBlack: token("muted"),
      white: token("fg"), brightWhite: token("white"),
    },
    linkHandler: {
      allowNonHttpProtocols: true,
      activate: (_event, uri) => open(uri),
    },
  };
}

export async function openShell(
  host: HTMLElement,
  profile: Profile,
  onExit: () => void,
  onSize: (cols: number, rows: number) => void,
  previous: Date | null,
  signal: AbortSignal,
): Promise<Shell | null> {
  if (signal.aborted) return null;
  const [{ Terminal }, { FitAddon }] = await Promise.all([
    import("@xterm/xterm"),
    import("@xterm/addon-fit"),
  ]);
  if (signal.aborted) return null;

  const term = new Terminal(options(host, uri => links.open(uri)));
  const fit = new FitAddon();
  term.loadAddon(fit);
  term.open(host);
  const input = term.textarea;
  input?.setAttribute("aria-label", "Terminal input");
  input?.setAttribute("autocapitalize", "none");
  input?.setAttribute("enterkeyhint", "go");
  input?.setAttribute("autocomplete", "off");
  input?.setAttribute("autocorrect", "off");

  const editor = attachEditor(term, profile, onExit);
  const links = attachLinks(host, term, editor);
  const detachTouch = attachTouch(host, term, links.tap);
  let ready = false;
  let disposed = false;
  term.onResize(({ cols, rows }) => {
    onSize(cols, rows);
    if (ready) editor.draw();
  });

  function size() {
    if (disposed || !host.clientWidth || !host.clientHeight) return;
    const next = fontSize(host);
    if (term.options.fontSize !== next) term.options.fontSize = next;
    fit.fit();
    onSize(term.cols, term.rows);
  }

  size();
  const observer = new ResizeObserver(size);
  observer.observe(host);
  editor.draw(banner(profile, previous));
  ready = true;
  return {
    focus() { term.focus(); },
    size,
    destroy() {
      if (disposed) return;
      disposed = true;
      observer.disconnect();
      detachTouch();
      links.destroy();
      term.dispose();
      host.replaceChildren();
    },
  };
}
