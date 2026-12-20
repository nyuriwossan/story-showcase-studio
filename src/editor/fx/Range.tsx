import { Move, MoveDiagonal2 } from "lucide-react";
import { useLayoutEffect, useRef, useState, type PointerEvent } from "react";
import {
  layout,
  resolveEffect,
  turn,
  find,
  type Layer,
  type Page,
  type Values,
} from "../model";
import type { Studio } from "../studio";
import type { View } from "../controls";

type Point = [number, number];
type Patch = Partial<Values>;
type Drag = {
  id: number;
  at: Point;
  client: Point;
  mode: string;
  trace: Point[];
  patch?: Patch;
};
// Work on a preview only. A released pointer commits exactly one edit.
export function RangeOverlay({
  a,
  l,
  v,
  draw,
}: {
  a: Studio;
  l: Layer;
  v: View;
  draw: (p: Page, draft?: boolean) => void;
}) {
  const drag = useRef<Drag | null>(null),
    [trace, setTrace] = useState<Point[]>([]),
    [patch, show] = useState<Patch>({});
  const range = a.range,
    mask = range?.mask,
    whole = range?.whole,
    key = range?.key,
    f = l.effect;
  const valid = !!(
    f &&
    range?.id === l.id &&
    l.visible &&
    !l.locked &&
    (whole ||
      mask ||
      (key === "hole" ? f.exclude !== "なし" : f.placement === "自由範囲"))
  );
  const base = resolveEffect(a.page, l),
    dy = layout(a.page).entries.find((e) => e.l.id === l.id)?.dy ?? 0;
  function clear() {
    drag.current = null;
    show({});
    setTrace([]);
    draw(a.page);
  }
  useLayoutEffect(() => {
    if (drag.current) clear();
    if (!valid && range) {
      a.range = null;
      a.notify();
    }
  }, [a.s, range, v.width, v.height, valid]);
  useLayoutEffect(() => {
    const cancel = () => {
      if (drag.current) clear();
    };
    window.addEventListener("blur", cancel);
    return () => {
      window.removeEventListener("blur", cancel);
      if (drag.current) draw(a.page);
    };
  }, []);
  if (!valid || !f || !key) return null;
  const b = (patch.effect ?? f)[key],
    orig = f[key],
    box = { ...base, ...patch };
  function position(e: PointerEvent<HTMLDivElement>): Point {
    const rect = e.currentTarget.getBoundingClientRect();
    const t = turn(
      (e.clientX - rect.left - v.x) / v.k - base.x,
      (e.clientY - rect.top - v.y) / v.k - dy - base.y,
      -base.angle,
    );
    return [
      50 + ((l.mirrorX ? -1 : 1) * 100 * t.x) / base.w,
      50 + ((l.mirrorY ? -1 : 1) * 100 * t.y) / base.h,
    ];
  }
  const pct = (n: number) => Math.min(100, Math.max(0, Math.round(n)));
  function move(e: PointerEvent<HTMLDivElement>) {
    const d = drag.current;
    if (!d || d.id !== e.pointerId || !f || !key) return;
    const dx = e.clientX - d.client[0],
      dy = e.clientY - d.client[1];
    if (!d.patch && Math.hypot(dx, dy) < 2) return;
    const [u, vv] = position(e),
      [sx, sy] = d.at,
      x = pct(u),
      y = pct(vv),
      ax = pct(sx),
      ay = pct(sy);
    if (mask) {
      if (mask.box)
        d.trace = [
          [ax, ay],
          [x, ay],
          [x, y],
          [ax, y],
        ];
      else if (d.trace.at(-1)?.[0] !== x || d.trace.at(-1)?.[1] !== y) {
        if (d.trace.length >= 160)
          d.trace = d.trace.filter((_, i) => i % 2 === 0);
        d.trace.push([x, y]);
      }
      setTrace([...d.trace]);
      return;
    }
    if (whole) {
      let { x, y, w, h, angle } = base;
      if (d.mode === "resize") {
        w = Math.min(32000, Math.max(1, w * (1 + (u - sx) / 50)));
        h = Math.min(32000, Math.max(1, h * (1 + (vv - sy) / 50)));
      } else {
        x += dx / v.k;
        y += dy / v.k;
      }
      d.patch = { x, y, w, h, angle, effect: { ...f, target: "free" } };
    } else {
      let rect = { ...orig };
      if (d.mode === "move") {
        rect.x = Math.min(100 - orig.w, pct(orig.x + u - sx));
        rect.y = Math.min(100 - orig.h, pct(orig.y + vv - sy));
      } else if (d.mode === "resize") {
        rect.w = Math.max(1, Math.min(100 - orig.x, pct(orig.w + u - sx)));
        rect.h = Math.max(1, Math.min(100 - orig.y, pct(orig.h + vv - sy)));
      } else
        rect = {
          x: Math.min(99, ax, x),
          y: Math.min(99, ay, y),
          w: Math.max(1, Math.abs(ax - x)),
          h: Math.max(1, Math.abs(ay - y)),
        };
      d.patch = { effect: { ...f, [key]: rect } };
    }
    show(d.patch);
    const p = structuredClone(a.page);
    Object.assign(find(p, l.id)!, d.patch);
    draw(p, true);
  }
  const label = mask
    ? mask.mode + "を囲む"
    : whole
      ? "効果全体"
      : key === "hole"
        ? "除外枠"
        : "配置枠";
  return (
    <div
      className="fxOverlay"
      data-target={label}
      onPointerDown={(e) => {
        if (!e.isPrimary || drag.current || e.button !== 0) {
          clear();
          return;
        }
        e.preventDefault();
        e.stopPropagation();
        const at = position(e);
        drag.current = {
          id: e.pointerId,
          at,
          client: [e.clientX, e.clientY],
          mode: (e.target as HTMLElement).dataset.action ?? "draw",
          trace: [[pct(at[0]), pct(at[1])]],
        };
        e.currentTarget.setPointerCapture(e.pointerId);
      }}
      onPointerMove={move}
      onPointerUp={(e) => {
        const d = drag.current;
        if (!d || d.id !== e.pointerId) return;
        move(e);
        drag.current = null;
        if (
          mask &&
          d.trace.length >= 3 &&
          new Set(d.trace.map((t) => t[0])).size > 1 &&
          new Set(d.trace.map((t) => t[1])).size > 1
        ) {
          const masks = [...(f.masks ?? [])];
          masks.splice(mask.index, 1, { mode: mask.mode, points: d.trace });
          d.patch = { effect: { ...f, masks } };
        }
        if (d.patch && a.single === l && !l.locked) {
          a.patch(d.patch);
          if (mask || key === "hole") {
            a.range = null;
            a.notify();
          }
        }
        clear();
      }}
      onPointerCancel={clear}
      onLostPointerCapture={() => {
        if (drag.current) clear();
      }}
    >
      <div
        style={{
          left: v.x + (box.x - box.w / 2) * v.k,
          top: v.y + (box.y + dy - box.h / 2) * v.k,
          width: box.w * v.k,
          height: box.h * v.k,
          transform:
            "rotate(" +
            box.angle +
            "deg) scale(" +
            (l.mirrorX ? -1 : 1) +
            "," +
            (l.mirrorY ? -1 : 1) +
            ")",
        }}
      >
        {mask ? (
          <svg
            width="100%"
            height="100%"
            viewBox="0 0 100 100"
            preserveAspectRatio="none"
          >
            {[...(f.masks ?? []), { points: trace, mode: mask.mode }].map(
              (m, i) => (
                <polygon
                  key={i}
                  points={m.points.join(" ")}
                  fillRule="evenodd"
                  fill={m.mode === "適用" ? "#17e6bc55" : "#ff607055"}
                  stroke="white"
                  vectorEffect="non-scaling-stroke"
                  strokeWidth="2"
                />
              ),
            )}
          </svg>
        ) : (
          <i
            data-action={key === "hole" ? "draw" : "move"}
            style={
              whole
                ? { inset: 0 }
                : {
                    left: b.x + "%",
                    top: b.y + "%",
                    width: b.w + "%",
                    height: b.h + "%",
                  }
            }
          >
            <span data-action="move">
              <Move size={21} />
            </span>
            <span data-action="resize">
              <MoveDiagonal2 size={22} />
            </span>
          </i>
        )}
      </div>
      <button
        onPointerDown={(e) => e.stopPropagation()}
        onClick={() => {
          clear();
          a.range = null;
          a.notify();
        }}
      >
        {label} · 終了
      </button>
    </div>
  );
}
