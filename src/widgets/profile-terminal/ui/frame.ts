export type Frame = { left: number; top: number; width: number; height: number };
export type Drag = Frame & { pointer: number; resize: boolean; x: number; y: number };

function clamp(n: number, low: number, high: number) {
  return Math.max(low, Math.min(high, n));
}

export function viewport() {
  const view = window.visualViewport;
  return {
    x: view?.offsetLeft || 0, y: view?.offsetTop || 0,
    w: view?.width || window.innerWidth, h: view?.height || window.innerHeight,
  };
}

export function moveFrame(start: Drag, x: number, y: number): Frame {
  const dx = x - start.x, dy = y - start.y;
  const { left, top, width, height } = start;
  if (!start.resize) return { left: left + dx, top: top + dy, width, height };
  const { w, h } = viewport();
  return {
    left, top,
    width: clamp(width + dx, 480, w - left - 16),
    height: clamp(height + dy, 300, h - top - 16),
  };
}

// Keep the normal frame independent from the maximized frame and the keyboard.
export function place(dialog: HTMLDialogElement, saved: Frame | null, maximized: boolean) {
  const view = viewport();
  const compact = view.w < 700 || view.h < 480;
  const edge = maximized ? 0 : compact ? 8 : 16;
  const fitW = Math.max(1, view.w - edge * 2);
  const fitH = Math.max(1, view.h - edge * 2);
  const wide = maximized || compact;
  const width = wide ? fitW : clamp(saved?.width ?? view.w * .8,
    Math.min(saved ? 480 : 780, fitW), saved ? fitW : Math.min(1152, fitW));
  const height = wide ? fitH : clamp(saved?.height ?? view.h * .78,
    Math.min(saved ? 300 : 512, fitH), saved ? fitH : Math.min(760, fitH));
  const left = wide ? edge : clamp(saved?.left ?? (view.w - width) / 2, edge, view.w - width - edge);
  const top = wide ? edge : clamp(saved?.top ?? (view.h - height) / 2, edge, view.h - height - edge);
  Object.assign(dialog.style, {
    width: Math.round(width) + "px", height: Math.round(height) + "px",
    left: Math.round(view.x + left) + "px", top: Math.round(view.y + top) + "px",
  });
  dialog.toggleAttribute("data-compact", compact);
}
