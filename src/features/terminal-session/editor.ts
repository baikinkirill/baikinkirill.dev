import type { Terminal } from "@xterm/xterm";
import type { Profile } from "@/entities/profile";
import {
  commandLink, documents, erase, home, type Links, nl, prompt, render,
  shellIdentity, text, vocabulary,
} from "./render";

export function attachEditor(term: Terminal, profile: Profile, onExit: () => void) {
  const history: string[] = [];
  let links: Links = new Map();
  let editing = "";
  let draft = "";
  let col = 0;
  let hpos = 0;

  // Keep the editable line on one row; committed text can wrap normally.
  function draw(before = "") {
    const room = Math.max(2, term.cols - shellIdentity.length - 7);
    const start = Math.max(0, col - room + 1);
    const view = editing.slice(start, start + room);
    const tail = Math.max(0, view.length - (col - start));
    term.write(before + erase + prompt + view + (tail ? `\x1b[${tail}D` : ""));
  }

  function replace(next: string, offset = next.length) {
    editing = next;
    col = Math.min(next.length, Math.max(0, offset));
    draw();
  }

  function reset() {
    editing = draft = "";
    col = 0;
    hpos = history.length;
  }

  function run(raw: string) {
    const line = text(raw).trim();
    if (line && history.at(-1) !== line) {
      history.push(line);
      if (history.length > 300) history.shift();
    }
    reset();
    if (line.toLowerCase() === "exit") return onExit();
    if (line.toLowerCase() === "clear") return draw(home);
    const result = render(line, profile, new Date());
    if (result.links) links = result.links;
    draw(erase + prompt + line + nl + (result.output ? result.output + nl + nl : ""));
    term.scrollToBottom();
  }

  function complete() {
    const chunk = editing.slice(0, col);
    const prefix = chunk.match(/\S*$/)?.[0].toLowerCase() ?? "";
    const scope = /^cat\s+/.test(chunk) ? documents : vocabulary;
    const matches = scope.filter(key => key.startsWith(prefix));
    const [word] = matches;
    if (!word) return;
    if (matches.length === 1) {
      const left = chunk.slice(0, col - prefix.length) + word;
      replace(left + editing.slice(col), left.length);
    } else {
      draw(erase + prompt + editing + nl + matches.map(commandLink).join("  ") + nl);
    }
  }

  function input(data: string) {
    switch (data) {
      case "\r": case "\n": return run(editing);
      case "\t": return complete();
      case "\x03": {
        const interrupted = editing;
        reset();
        return draw(erase + prompt + interrupted + "^C" + nl);
      }
      case "\x04": case "\x1b[3~":
        if (data === "\x04" && !editing) return onExit();
        return replace(editing.slice(0, col) + editing.slice(col + 1), col);
      case "\x0c": return draw(home);
      case "\x15": return replace(editing.slice(col), 0);
      case "\x0b": return replace(editing.slice(0, col));
      case "\x17": case "\x1b\x7f": {
        const left = editing.slice(0, col).replace(/\S+\s*$/, "");
        return replace(left + editing.slice(col), left.length);
      }
      case "\x7f": case "\b":
        if (col) replace(editing.slice(0, col - 1) + editing.slice(col), col - 1);
        return;
      case "\x1b[A": case "\x10":
        if (hpos === history.length) draft = editing;
        if (hpos > 0) replace(history[--hpos] ?? draft);
        return;
      case "\x1b[B": case "\x0e":
        if (hpos < history.length) replace(history[++hpos] ?? draft);
        return;
      case "\x1b[D": case "\x02": return replace(editing, col - 1);
      case "\x1b[C": case "\x06": return replace(editing, col + 1);
      case "\x1b[H": case "\x01": case "\x1bOH": return replace(editing, 0);
      case "\x1b[F": case "\x05": case "\x1bOF": return replace(editing);
    }
    if (!data || data.startsWith("\x1b") || (data.length === 1 && data < " ")) return;
    const add = text(data).slice(0, 512 - editing.length);
    if (add) replace(editing.slice(0, col) + add + editing.slice(col), col + add.length);
  }

  term.attachCustomKeyEventHandler(event => {
    if (event.key === "Escape" || (event.key === "Tab" && (event.shiftKey || !editing))) return false;
    if (event.metaKey && event.key.toLowerCase() === "k") {
      if (event.type === "keydown") {
        event.preventDefault();
        draw(home);
      }
      return false;
    }
    return !(event.ctrlKey && event.key.toLowerCase() === "c" && term.hasSelection());
  });
  term.onData(input);
  return { draw, run, get links() { return links; } };
}
