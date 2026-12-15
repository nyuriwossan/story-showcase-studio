import {
  type Pair,
  type Adapter,
  type Sink,
  pick,
  boxes,
  rotate,
  color,
} from "./common";
import { surface } from "../render";

export function mount(host: HTMLElement, initial: Pair, sink: Sink): Adapter {
  const ctx = surface(360, 640),
    el = ctx.canvas;
  host.append(el);
  let pair = initial,
    ids: number[] = [],
    action = "",
    pointer = -1;
  let start = initial,
    x0 = 0,
    y0 = 0,
    cx = 0,
    cy = 0;
  const rad = Math.PI / 180;
  // Axis-aligned bounds around all transformed corners, including rotated boxes.
  function bounds() {
    const xs: number[] = [],
      ys: number[] = [];
    for (const i of ids) {
      const p = pair[i],
        [w, h] = boxes[i];
      for (const dx of [-1, 1])
        for (const dy of [-1, 1]) {
          const [x, y] = rotate(
            (dx * w * p.size) / 2,
            (dy * h * p.size) / 2,
            p.turn * rad,
          );
          xs.push(p.x + x);
          ys.push(p.y + y);
        }
    }
    const left = Math.min(...xs),
      right = Math.max(...xs),
      top = Math.min(...ys),
      bottom = Math.max(...ys);
    return {
      left,
      right,
      top,
      bottom,
      x: (left + right) / 2,
      y: (top + bottom) / 2,
    };
  }
  function paint() {
    ctx.clearRect(0, 0, 360, 640);
    if (!ids.length) return;
    const { left, right, top, bottom, x } = bounds();
    ctx.lineWidth = 2;
    ctx.strokeStyle = color;
    ctx.fillStyle = color;
    ctx.strokeRect(left, top, right - left, bottom - top);
    ctx.beginPath();
    ctx.moveTo(x, top);
    ctx.lineTo(x, top - 33);
    ctx.stroke();
    for (const [a, b] of [
      [x, top - 33],
      [right, bottom],
    ]) {
      ctx.beginPath();
      ctx.arc(a, b, 10, 0, 2 * Math.PI);
      ctx.fill();
    }
  }
  function point(e: PointerEvent) {
    const b = el.getBoundingClientRect();
    return [
      ((e.clientX - b.left) * 360) / b.width,
      ((e.clientY - b.top) * 640) / b.height,
    ];
  }
  el.onpointerdown = (e) => {
    if (pointer !== -1) return;
    pointer = e.pointerId;
    el.setPointerCapture(pointer);
    [x0, y0] = point(e);
    start = pair;
    action = "";
    if (ids.length) {
      const b = bounds();
      cx = b.x;
      cy = b.y;
      if (Math.hypot(x0 - b.right, y0 - b.bottom) < 26) action = "size";
      else if (Math.hypot(x0 - b.x, y0 - b.top + 33) < 26) action = "turn";
    }
    if (!action) {
      const hit = [1, 0].find((i) => {
        const p = pair[i],
          [u, v] = rotate(x0 - p.x, y0 - p.y, -p.turn * rad);
        return (
          Math.abs(u) <= (boxes[i][0] * p.size) / 2 &&
          Math.abs(v) <= (boxes[i][1] * p.size) / 2
        );
      });
      ids = pick(ids, hit ?? -1, sink.multiple());
      sink.selected(ids);
      paint();
      action = "drag";
    }
  };
  el.onpointermove = (e) => {
    if (e.pointerId !== pointer || !ids.length) return;
    const [x, y] = point(e);
    const a =
      action === "turn"
        ? Math.atan2(y - cy, x - cx) - Math.atan2(y0 - cy, x0 - cx)
        : 0;
    const k =
      action === "size"
        ? Math.max(
            0.25,
            Math.min(
              3,
              Math.hypot(x - cx, y - cy) / Math.hypot(x0 - cx, y0 - cy),
            ),
          )
        : 1;
    pair = start.map((p, i) => {
      if (!ids.includes(i)) return p;
      if (action === "drag") return { ...p, x: p.x + x - x0, y: p.y + y - y0 };
      const [dx, dy] = rotate(p.x - cx, p.y - cy, a);
      return {
        x: cx + k * dx,
        y: cy + k * dy,
        size: p.size * k,
        turn: p.turn + a / rad,
      };
    }) as Pair;
    paint();
    sink.change(pair);
  };
  el.onlostpointercapture =
    el.onpointerup =
    el.onpointercancel =
      (e) => {
        if (e.pointerId === pointer) pointer = -1;
      };
  return {
    sync(next) {
      pair = next;
      paint();
    },
    destroy() {
      el.remove();
      el.width = 0;
    },
    bytes: () => el.width * el.height * 4,
  };
}
