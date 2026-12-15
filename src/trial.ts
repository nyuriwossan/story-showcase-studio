import { useState } from "react";
import { initial, type Scene, type Work } from "./model";

export type Frame = { work: Work; dim: string; guide: boolean };
export const defaults = (work: Work): Frame => ({
  work,
  dim: "1080×1920",
  guide: false,
});

export const categories = {
  画像と合成: [
    "x",
    "y",
    "turn",
    "opacity",
    "size",
    "offset",
    "mask",
    "blend",
    "blur",
    "visible",
    "portable",
    "fade",
  ],
  日本語組版: ["body", "vertical", "font"],
  粒子: ["seed", "blood", "front", "range"],
  出力試験: ["transparent", "dim", "guide"],
} as const;
export type Field = (typeof categories)[keyof typeof categories][number];

export function resetFields(frame: Frame, fields: readonly Field[]): Frame {
  const next = {
    ...frame,
    work: { ...frame.work, scene: { ...frame.work.scene } },
  };
  for (const k of fields) {
    if (k === "dim") next.dim = defaults(frame.work).dim;
    else if (k === "guide") next.guide = false;
    else {
      Object.assign(next.work.scene, { [k]: initial[k] });
      if (k === "font") next.work.font = undefined;
    }
  }
  return next;
}

type History = {
  past: Frame[];
  current: Frame;
  future: Frame[];
  gesture?: object;
};
const fresh = (current: Frame): History => ({ past: [], current, future: [] });
function unchanged(a: Frame, b: Frame) {
  return (
    a.dim === b.dim &&
    a.guide === b.guide &&
    a.work.image === b.work.image &&
    a.work.font === b.work.font &&
    (Object.keys(initial) as (keyof Scene)[]).every(
      (k) => a.work.scene[k] === b.work.scene[k],
    )
  );
}

// Only the current trial, with shared Blob references. No persisted history.
export function useTrial(start: Work) {
  const [history, replace] = useState(() => fresh(defaults(start)));
  function edit(transform: (f: Frame) => Frame, gesture?: object) {
    replace((h) => {
      const current = transform(h.current);
      if (unchanged(current, h.current)) return h;
      const merge = gesture && gesture === h.gesture;
      return {
        past: merge ? h.past : [...h.past.slice(-11), h.current],
        current,
        future: [],
        gesture,
      };
    });
  }
  function patch(values: Partial<Scene>, gesture?: object) {
    edit(
      (f) => ({
        ...f,
        work: { ...f.work, scene: { ...f.work.scene, ...values } },
      }),
      gesture,
    );
  }
  const { current, past, future } = history;
  return {
    current,
    patch,
    edit,
    open: (work: Work) => replace(fresh({ ...current, work })),
    undo: past.length
      ? {
          target: past.at(-1)!,
          commit: () =>
            replace({
              current: past.at(-1)!,
              past: past.slice(0, -1),
              future: [current, ...future],
            }),
        }
      : null,
    redo: future.length
      ? {
          target: future[0],
          commit: () =>
            replace({
              current: future[0],
              past: [...past, current],
              future: future.slice(1),
            }),
        }
      : null,
  };
}
