import { useRef } from "react";
import { layout, turn, type Layer, type Values, type Page } from "../model";
import { frame } from "./layout";
import { resized } from "./transform";
import type { View } from "../controls";

export function Handles({
  l,
  page,
  v,
  preview,
  finish,
}: {
  l: Layer;
  page: Page;
  v: View;
  preview: (patch: Partial<Values> | null) => void;
  finish: (patch: Partial<Values>) => void;
}) {
  const drag = useRef<{
    id: number;
    x: number;
    y: number;
    k: number;
    base: Layer;
    patch?: Partial<Values>;
  } | null>(null);
  const b = frame(l),
    dy = layout(page).entries.find((e) => e.l.id === l.id)?.dy ?? 0;
  const cx = v.x + b.x * v.k,
    cy = v.y + (b.y + dy) * v.k;
  const halfW = (b.w * v.k) / 2,
    halfH = (b.h * v.k) / 2;
  // Spread touch targets for thin frames, keeping their visible dots on
  // the selected bounds. The centre remains available for moving text.
  const anchors = [
    [-1, -1],
    [1, -1],
    [-1, 1],
    [1, 1],
    [-1, 0],
    [1, 0],
    [0, 1],
    [0, -1],
  ];
  return (
    <>
      {anchors.map(([i, j]) => {
        const corner = !!(i && j);
        const top = !i && j < 0;
        const desktop = matchMedia("(min-width:861px)").matches;
        if (top && desktop && halfW < 90) return null;
        const side = top && desktop ? -halfW / 2 : 0;
        const shift = turn(
          i * Math.max(halfW, 45) + side,
          j * Math.max(halfH, 45),
          b.angle,
        );
        const point = turn(i * halfW + side, j * halfH, b.angle);
        const x = cx + shift.x,
          y = cy + shift.y;
        const marker = (n: number) => Math.max(-16, Math.min(16, n));
        const name =
          (i < 0 ? "左" : i > 0 ? "右" : "") +
          (j < 0 ? "上" : j > 0 ? "下" : "");
        return (
          <button
            key={name}
            className={"textHandle " + (corner ? "corner" : "edge")}
            aria-label={
              corner ? name + "隅で文字全体を拡縮" : name + "辺で文字枠を変更"
            }
            title={corner ? "文字と枠を一緒に拡縮" : "文字枠だけ変更"}
            style={{
              left: x - 22,
              top: y - 22,
              cursor: corner
                ? i === j
                  ? "nwse-resize"
                  : "nesw-resize"
                : i
                  ? "ew-resize"
                  : "ns-resize",
            }}
            onKeyDown={(e) => {
              const step = e.shiftKey ? 10 : 1;
              const dx =
                e.key === "ArrowRight"
                  ? step
                  : e.key === "ArrowLeft"
                    ? -step
                    : 0;
              const dy =
                e.key === "ArrowDown" ? step : e.key === "ArrowUp" ? -step : 0;
              if (dx || dy) {
                e.stopPropagation();
                e.preventDefault();
                finish(resized(l, i, j, dx, dy));
              }
            }}
            onPointerDown={(e) => {
              if (!e.isPrimary || e.button !== 0 || drag.current) return;
              e.preventDefault();
              e.currentTarget.setPointerCapture(e.pointerId);
              drag.current = {
                id: e.pointerId,
                x: e.clientX,
                y: e.clientY,
                k: v.k,
                base: l,
              };
            }}
            onPointerMove={(e) => {
              const d = drag.current;
              if (!d || d.id !== e.pointerId) return;
              const dx = e.clientX - d.x,
                dy = e.clientY - d.y;
              if (!d.patch && Math.hypot(dx, dy) < 2) return;
              d.patch = resized(d.base, i, j, dx / d.k, dy / d.k);
              preview(d.patch);
            }}
            onPointerUp={(e) => {
              const d = drag.current;
              if (d?.id !== e.pointerId) return;
              drag.current = null;
              if (d.patch) finish(d.patch);
            }}
            onLostPointerCapture={(e) => {
              if (drag.current?.id === e.pointerId) {
                drag.current = null;
                preview(null);
              }
            }}
          >
            <span
              style={{
                transform: `translate(${marker(point.x - shift.x)}px,${marker(point.y - shift.y)}px) rotate(${b.angle}deg)`,
              }}
            />
          </button>
        );
      })}
    </>
  );
}
