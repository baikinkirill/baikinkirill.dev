import type { Terminal } from "@xterm/xterm";

type Gesture = {
  x: number;
  y: number;
  rowHeight: number;
  scrolling: boolean;
};

// xterm 6 draws a virtual viewport. Native touch scrolling moves the page,
// so keep one-finger drags in its buffer and leave pinch zoom to the browser.
export function attachTouch(
  host: HTMLElement,
  term: Terminal,
  tapLink: (x: number, y: number) => boolean,
) {
  let gesture: Gesture | undefined;
  const cancel = () => { gesture = undefined; };

  function start(event: TouchEvent) {
    cancel();
    const touch = event.touches[0];
    if (!touch || event.touches.length !== 1) return;
    if (event.target instanceof Element && event.target.closest(".scrollbar")) return;
    const screen = host.querySelector(".xterm-screen");
    const rowHeight = screen ? screen.getBoundingClientRect().height / term.rows : 0;
    if (rowHeight > 0) {
      gesture = { x: touch.clientX, y: touch.clientY, rowHeight, scrolling: false };
    }
  }

  function move(event: TouchEvent) {
    const touch = event.touches[0];
    if (!touch || event.touches.length !== 1) return cancel();
    if (!gesture) return;
    if (event.cancelable) event.preventDefault();
    const delta = gesture.y - touch.clientY;
    if (!gesture.scrolling && Math.hypot(gesture.x - touch.clientX, delta) < 10) return;
    gesture.scrolling = true;
    const lines = Math.trunc(delta / gesture.rowHeight);
    if (!lines) return;
    // Keep the fractional row so small, continuous movements add up.
    gesture.y -= lines * gesture.rowHeight;
    term.scrollLines(lines);
  }

  function end(event: TouchEvent) {
    const previous = gesture;
    cancel();
    if (!previous || previous.scrolling) return;
    if (tapLink(previous.x, previous.y) && event.cancelable) event.preventDefault();
  }

  const controller = new AbortController();
  const options = { signal: controller.signal, capture: true };
  host.addEventListener("touchstart", start, { ...options, passive: true });
  host.addEventListener("touchmove", move, { ...options, passive: false });
  host.addEventListener("touchend", end, options);
  host.addEventListener("touchcancel", cancel, options);
  return () => controller.abort();
}
