"use client";

import { Button } from "@heroui/react";
import { useLayoutEffect, useRef, useState, type PointerEvent } from "react";
import type { Profile } from "@/entities/profile";
import { openShell, shellIdentity, type Shell } from "@/features/terminal-session";
import { moveFrame, place, viewport, type Drag, type Frame } from "./frame";
import { Trigger } from "./trigger";
import "./window.css";

type Dismissal = "close" | "minimize" | "hide";
type LightProps = {
  kind: "close" | "minimize" | "zoom";
  label: string;
  action: () => void;
  expanded?: boolean;
};

function TrafficLight({ kind, label, action, expanded }: LightProps) {
  const attributes = { "aria-label": label, title: label };
  return <Button type="button" className={"window-button window-" + kind} variant="ghost"
    isIconOnly {...attributes} onPress={action}>
    <span className="window-lens">
      <svg className="od-icon window-sign" viewBox="0 0 12 12" aria-hidden="true" focusable="false"
        fill="none" stroke="currentColor" strokeWidth="1.45" strokeLinecap="round">
        {kind === "close" ? <path d="m3.3 3.3 5.4 5.4m0-5.4L3.3 8.7"/> :
          kind === "minimize" ? <path d="M2.4 6h7.2"/> :
          <path fill="currentColor" stroke="none" d={expanded ? "M5.2 1.8v3.4H1.8ZM6.8 10.2V6.8h3.4Z" : "M2.5 2.5h5.3L2.5 7.8ZM9.5 9.5H4.2l5.3-5.3Z"}/>}
      </svg>
    </span>
  </Button>;
}

const coarse = () => matchMedia("(pointer: coarse)").matches;
const onButton = (target: EventTarget) => target instanceof Element && target.closest("button");

export function TerminalKey({ profile }: { readonly profile: Profile }) {
  const trigger = useRef<HTMLButtonElement>(null);
  const modal = useRef<HTMLDialogElement>(null);
  const screen = useRef<HTMLDivElement>(null);
  const terminal = useRef<Shell | null>(null);
  const dimensions = useRef<HTMLSpanElement>(null);
  const drag = useRef<Drag | null>(null);
  const frame = useRef<Frame | null>(null);
  const previous = useRef<Date | null>(null);
  const full = useRef(false);
  const finish = useRef(0);
  const boot = useRef<AbortController | null>(null);
  const [active, setActive] = useState(false);
  const [expanded, setExpanded] = useState(false);
  const [leaving, setLeaving] = useState<Dismissal | null>(null);

  function refit() {
    if (!modal.current?.open) return;
    place(modal.current, frame.current, full.current);
    terminal.current?.size();
  }

  function toggleSize() {
    if (!modal.current?.open || finish.current) return;
    full.current = !full.current;
    setExpanded(full.current);
    refit();
    if (!coarse()) terminal.current?.focus();
  }

  function dismiss(how: Dismissal) {
    if (!modal.current?.open || finish.current) return;
    boot.current?.abort();
    drag.current = null;
    setLeaving(how);
    const complete = () => {
      finish.current = 0;
      if (how === "close") {
        terminal.current?.destroy();
        terminal.current = null;
        if (dimensions.current) dimensions.current.textContent = "";
        frame.current = null;
        full.current = false;
        setExpanded(false);
      }
      modal.current?.close();
    };
    if (matchMedia("(prefers-reduced-motion: reduce)").matches) complete();
    else finish.current = window.setTimeout(complete, 140);
  }

  async function show() {
    const dialog = modal.current;
    if (!dialog || dialog.open || finish.current) return;
    setLeaving(null);
    setActive(true);
    place(dialog, frame.current, full.current);
    dialog.showModal();
    dialog.focus({ preventScroll: true });
    if (!terminal.current) {
      boot.current?.abort();
      const controller = new AbortController();
      boot.current = controller;
      const { signal } = controller;
      if (document.fonts) {
        await Promise.allSettled([400, 700].map(weight =>
          document.fonts.load(`${weight} 16px "JetBrains Mono"`, "root@localhost")));
      }
      if (signal.aborted || !dialog.open || !screen.current) return;
      const shell = await openShell(screen.current, profile, () => dismiss("close"), (cols, rows) => {
        if (dimensions.current) dimensions.current.textContent = `${cols}×${rows}`;
      }, previous.current, signal);
      if (!shell) return;
      if (signal.aborted || !dialog.open) {
        shell.destroy();
        return;
      }
      boot.current = null;
      terminal.current = shell;
      previous.current = new Date();
    }
    refit();
    if (!coarse()) terminal.current.focus();
  }

  useLayoutEffect(() => {
    if (!active) return;
    const view = window.visualViewport;
    view?.addEventListener("resize", refit);
    view?.addEventListener("scroll", refit);
    window.addEventListener("resize", refit);
    return () => {
      view?.removeEventListener("resize", refit);
      view?.removeEventListener("scroll", refit);
      window.removeEventListener("resize", refit);
    };
  }, [active]);

  useLayoutEffect(() => () => {
    boot.current?.abort();
    clearTimeout(finish.current);
    terminal.current?.destroy();
    terminal.current = null;
  }, []);

  function startDrag(event: PointerEvent<HTMLElement>, resize = false) {
    const dialog = modal.current;
    if (!dialog || event.button !== 0 || !event.isPrimary || full.current || onButton(event.target) ||
        dialog.hasAttribute("data-compact")) return;
    const rect = dialog.getBoundingClientRect();
    const view = viewport();
    drag.current = {
      pointer: event.pointerId, resize, x: event.clientX, y: event.clientY,
      left: rect.left - view.x, top: rect.top - view.y, width: rect.width, height: rect.height,
    };
    event.currentTarget.setPointerCapture(event.pointerId);
  }

  function move(event: PointerEvent<HTMLElement>) {
    const start = drag.current;
    if (!start || start.pointer !== event.pointerId) return;
    frame.current = moveFrame(start, event.clientX, event.clientY);
    refit();
  }

  function endDrag() {
    if (!drag.current) return;
    drag.current = null;
    if (!coarse()) terminal.current?.focus();
  }

  const pointerEvents = {
    onPointerMove: move, onPointerUp: endDrag, onPointerCancel: endDrag, onLostPointerCapture: endDrag,
  };

  return <>
    <Trigger ref={trigger} active={active} show={show} />
    <dialog ref={modal} id="profile-terminal" className="profile-terminal" aria-label={"Terminal — " + shellIdentity}
      data-leaving={leaving ?? undefined} data-maximized={expanded || undefined}
      onCancel={event => { event.preventDefault(); dismiss("hide"); }}
      onClick={event => { if (event.target === event.currentTarget) dismiss("hide"); }}
      onClose={event => {
        if (event.currentTarget.open) return;
        boot.current?.abort();
        setActive(false);
        setLeaving(null);
        trigger.current?.focus({ preventScroll: true });
      }}>
      <div className="term-window">
        <header className="term-titlebar" onPointerDown={event => startDrag(event)} {...pointerEvents}
          onDoubleClick={event => { if (!onButton(event.target)) toggleSize(); }}>
          <div className="window-controls" role="group" aria-label="Window controls">
            <TrafficLight kind="close" label="Close terminal" action={() => dismiss("close")} />
            <TrafficLight kind="minimize" label="Minimize terminal" action={() => dismiss("minimize")} />
            <TrafficLight kind="zoom" expanded={expanded}
              label={expanded ? "Restore window" : "Maximize terminal"} action={toggleSize} />
          </div>
          <div className="term-caption">
            <span className="od-truncate">{shellIdentity}:~</span>
            <span className="term-size" ref={dimensions} />
          </div>
          <span aria-hidden="true" className="title-balance" />
        </header>
        <div className="term-content" onMouseDown={event => {
          if (event.target === event.currentTarget) terminal.current?.focus();
        }}>
          <div ref={screen} className="term-screen" />
        </div>
        <div className="term-resizer" aria-hidden="true" onPointerDown={event => startDrag(event, true)} {...pointerEvents} />
      </div>
    </dialog>
  </>;
}
