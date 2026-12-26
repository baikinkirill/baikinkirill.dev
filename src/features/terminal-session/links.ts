import type { Terminal } from "@xterm/xterm";
import type { attachEditor } from "./editor";
import { vocabulary, type Links } from "./render";

function target(line: string, index: number, links: Links) {
  const hint = line.startsWith("Type help ") && index >= 5 && index < 9;
  const command = hint ? "help" : line.match(/^  ([a-z]+)\s{2,}/)?.[1];
  if (command && vocabulary.includes(command) && index >= 0 && index < 15) {
    return `run/${command}`;
  }
  for (const [id, link] of links) {
    const left = line.indexOf(link.label);
    if (left >= 0 && index >= left && index < left + link.label.length) return id;
  }
}

export function attachLinks(host: HTMLElement, term: Terminal, editor: ReturnType<typeof attachEditor>) {
  const screen = host.querySelector(".xterm-screen");
  let touch: { x: number; y: number } | null = null;
  let lastTap = -Infinity;
  let disposed = false;

  function activate(id: string) {
    if (disposed || !host.closest("dialog")?.open) return;
    if (id.startsWith("run/") && vocabulary.includes(id.slice(4))) {
      editor.run(id.slice(4));
      if (!disposed && !matchMedia("(pointer: coarse)").matches) term.focus();
      return;
    }
    const link = editor.links.get(id);
    if (!link) return;
    if (link.url.startsWith("mailto:")) window.location.href = link.url;
    else window.open(link.url, "_blank", "noopener,noreferrer");
  }

  function start(event: PointerEvent) {
    if (event.pointerType === "touch") touch = { x: event.clientX, y: event.clientY };
  }

  // Touch has no hover: locate the tapped text in the visible buffer.
  function end(event: PointerEvent) {
    if (!touch || event.pointerType !== "touch" || !screen) return;
    const { x, y } = touch;
    touch = null;
    if (Math.hypot(event.clientX - x, event.clientY - y) > 8) return;
    const box = screen.getBoundingClientRect();
    const row = Math.floor((y - box.top) * term.rows / box.height);
    const index = Math.floor((x - box.left) * term.cols / box.width);
    const buffer = term.buffer.active;
    const line = buffer.getLine(buffer.viewportY + row)?.translateToString(true) ?? "";
    const id = target(line, index, editor.links);
    if (!id) return;
    event.preventDefault();
    lastTap = performance.now();
    activate(id);
  }

  host.addEventListener("pointerdown", start);
  host.addEventListener("pointerup", end);
  return {
    open(uri: string) {
      if (performance.now() - lastTap > 600 && uri.startsWith("profile:")) activate(uri.slice(8));
    },
    destroy() {
      disposed = true;
      host.removeEventListener("pointerdown", start);
      host.removeEventListener("pointerup", end);
    },
  };
}
