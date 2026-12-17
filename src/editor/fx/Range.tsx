import { useRef, useState, type PointerEvent } from "react";
import { layout, turn, type Layer } from "../model";
import type { Studio } from "../studio";

// A temporary screen overlay. Pointer coordinates are inverted into percentages
// of the rotated effect frame. The rectangle never enters the output bitmap.
export function RangeOverlay({
  a,
  l,
  v,
}: {
  a: Studio;
  l: Layer;
  v: { x: number; y: number; k: number };
}) {
  const drag = useRef<{ id: number; x: number; y: number } | null>(null);
  const [trace, setTrace] = useState<[number, number][]>([]);
  const mask = a.range?.mask;
  const key = a.range?.key,
    f = l.effect;
  if (
    !f ||
    !key ||
    a.range?.id !== l.id ||
    l.locked ||
    !l.visible ||
    (!mask &&
      (key === "hole" ? f.exclude === "なし" : f.placement !== "自由範囲"))
  )
    return null;
  const b = f[key],
    w = l.w * v.k,
    h = l.h * v.k;
  const dy = layout(a.page).entries.find((e) => e.l.id === l.id)?.dy ?? 0;
  const left = v.x + l.x * v.k,
    top = v.y + (l.y + dy) * v.k;
  function position(e: PointerEvent<HTMLDivElement>) {
    const box = e.currentTarget.getBoundingClientRect();
    const d = turn(
      e.clientX - box.left - left,
      e.clientY - box.top - top,
      -l.angle,
    );
    const pct = (n: number) =>
      Math.min(100, Math.max(0, Math.round(50 + n * 100)));
    return { x: pct(d.x / w), y: pct(d.y / h) };
  }
  const end = () => {
    drag.current = null;
    a.range = null;
    a.notify();
  };
  return (
    <div
      className="fxOverlay"
      onPointerDown={(e) => {
        if (!e.isPrimary) return;
        const { x, y } = position(e);
        setTrace([[x, y]]);
        drag.current = { ...position(e), id: e.pointerId };
        e.currentTarget.setPointerCapture(e.pointerId);
      }}
      onPointerMove={(e) => {
        const start = drag.current;
        if (start?.id !== e.pointerId) return;
        const q = position(e);
        if (mask) {
          setTrace((path) =>
            mask.box
              ? [
                  [start.x, start.y],
                  [q.x, start.y],
                  [q.x, q.y],
                  [start.x, q.y],
                ]
              : path.at(-1)?.[0] === q.x && path.at(-1)?.[1] === q.y
                ? path
                : [
                    ...(path.length >= 160
                      ? path.filter((_, i) => i % 2 === 0)
                      : path),
                    [q.x, q.y],
                  ],
          );
          return;
        }
        const rect = {
          x: Math.min(99, start.x, q.x),
          y: Math.min(99, start.y, q.y),
          w: Math.max(1, Math.abs(start.x - q.x)),
          h: Math.max(1, Math.abs(start.y - q.y)),
        };
        a.patch({ effect: { ...f, [key]: rect } }, start);
      }}
      onPointerUp={(e) => {
        if (e.pointerId !== drag.current?.id) return;
        if (
          mask &&
          trace.length >= 3 &&
          new Set(trace.map((v) => v[0])).size > 1 &&
          new Set(trace.map((v) => v[1])).size > 1
        ) {
          const masks = [...(f.masks ?? [])];
          masks.splice(mask.index, 1, { mode: mask.mode, points: trace });
          a.patch({ effect: { ...f, masks } });
        }
        end();
      }}
      onPointerCancel={end}
    >
      <div
        style={{
          left: left - w / 2,
          top: top - h / 2,
          width: w,
          height: h,
          transform: "rotate(" + l.angle + "deg)",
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
              (v, i) => (
                <polygon
                  key={i}
                  points={v.points.join(" ")}
                  fillRule="evenodd"
                  fill={v.mode === "適用" ? "#17e6bc55" : "#ff607055"}
                  stroke={i === (f.masks?.length ?? 0) ? "white" : "#333"}
                  vectorEffect="non-scaling-stroke"
                  strokeWidth="2"
                />
              ),
            )}
          </svg>
        ) : (
          <i
            style={{
              left: b.x + "%",
              top: b.y + "%",
              width: b.w + "%",
              height: b.h + "%",
            }}
          />
        )}
      </div>
      <button onPointerDown={(e) => e.stopPropagation()} onClick={end}>
        {mask
          ? mask.mode + "を囲む"
          : (key === "hole" ? "除外" : "配置") + "枠をドラッグ"}{" "}
        ・ 終了
      </button>
    </div>
  );
}
