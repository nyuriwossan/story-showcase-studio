import { useRef, type PointerEvent } from "react";
import { layout, turn, type Layer } from "../model";
import type { Studio } from "../studio";
import type { View } from "../controls";
type Pt = [number, number];
export function Brush({ a, l, v }: { a: Studio; l: Layer; v: View }) {
  const line = useRef<Pt[]>([]),
    ptr = useRef<number | null>(null);
  const dy = layout(a.page).entries.find((o) => o.l === l)!.dy;
  function point(e: PointerEvent<SVGSVGElement>) {
    const rect = e.currentTarget.getBoundingClientRect();
    const m = turn(
      (e.clientX - rect.x - v.x) / v.k - l.x,
      (e.clientY - rect.y - v.y) / v.k - l.y - dy,
      -l.angle,
    );
    return [
      (m.x / l.w) * (l.mirrorX ? -1 : 1) + 0.5,
      (m.y / l.h) * (l.mirrorY ? -1 : 1) + 0.5,
    ].map((n) => Math.max(-10, Math.min(n, 10))) as Pt;
  }
  const stroke = useRef<SVGPolylineElement>(null);
  function move(e: PointerEvent<SVGSVGElement>) {
    if (ptr.current !== e.pointerId) return;
    if (line.current.length < 2048) line.current.push(point(e));
    stroke.current!.setAttribute(
      "points",
      line.current.map(([x, y]) => [x * l.w, y * l.h].join(",")).join(" "),
    );
  }
  const free = a.toolMode === "polygon";
  const cancel = () => {
    ptr.current = null;
    stroke.current?.removeAttribute("points");
  };
  return (
    <svg
      className="brush"
      aria-label="画像の切り抜き操作"
      onPointerDown={(e) => {
        if (!e.isPrimary) return;
        e.currentTarget.setPointerCapture(e.pointerId);
        ptr.current = e.pointerId;
        line.current = [];
        move(e);
      }}
      onPointerMove={move}
      onPointerCancel={cancel}
      onPointerUp={(e) => {
        if (e.pointerId !== ptr.current) return;
        move(e);
        cancel();
        const points = line.current;
        if (free && points.length < 3) return;
        a.photo((ph) => {
          if (free) ph.cut.polygon = points;
          else
            ph.cut.strokes.push({
              restore: a.toolMode === "restore",
              size: a.brushSize,
              points,
            });
        });
      }}
    >
      <g
        transform={`translate(${v.x + v.k * l.x} ${v.y + v.k * (l.y + dy)}) rotate(${l.angle}) scale(${v.k * (l.mirrorX ? -1 : 1)} ${v.k * (l.mirrorY ? -1 : 1)}) translate(${-l.w / 2} ${-l.h / 2})`}
      >
        <rect
          width={l.w}
          height={l.h}
          stroke="#15bca7"
          strokeWidth={1.5 / v.k}
          fill="none"
        />
        <polyline
          ref={stroke}
          fill={free ? "#35ddd838" : "none"}
          stroke={a.toolMode === "restore" ? "#31cda4" : "#f9886f"}
          opacity=".72"
          strokeLinecap="round"
          strokeLinejoin="round"
          strokeWidth={
            free ? 2 / v.k : (Math.min(l.w, l.h) * a.brushSize) / 100
          }
        />
      </g>
    </svg>
  );
}
