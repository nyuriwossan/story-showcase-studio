import { frame } from "./type/layout";
import { turn, type Layer } from "./model";
import { defaults, geometry } from "./photo/settings";
import Konva from "konva/lib/Core";
import { Rect } from "konva/lib/shapes/Rect";
import { Transformer } from "konva/lib/shapes/Transformer";
import {
  current,
  angle,
  layout,
  now,
  find,
  type Page,
  type Box,
} from "./model";
import type { Studio } from "./studio";
export type View = {
  x: number;
  y: number;
  k: number;
  width: number;
  height: number;
};
type Pose = Omit<Box, "opacity">;
export function mount(
  el: HTMLDivElement,
  app: Studio,
  redraw: (p: Page) => void,
) {
  const stage = new Konva.Stage({ container: el, width: 1, height: 1 });
  const layer = new Konva.Layer(),
    nodes = new Map<string, Rect>();
  const tr = new Transformer({
    enabledAnchors: ["top-left", "top-right", "bottom-left", "bottom-right"],
    anchorSize: 12,
    anchorCornerRadius: 6,
    rotateAnchorOffset: matchMedia(
      "(max-width:860px),(orientation:landscape) and (max-height:540px)",
    ).matches
      ? 31
      : 29,
    keepRatio: true,
    flipEnabled: false,
    borderStroke: "#35cab1",
    borderStrokeWidth: 1.8,
    anchorFill: "#fff",
    anchorStroke: "#087e72",
    anchorStrokeWidth: 2,
    anchorStyleFunc: (n) => {
      // Shrink the hit region on tiny objects to leave room for direct dragging.
      const w = Math.abs(tr.width()),
        h = Math.abs(tr.height());
      const touch = matchMedia(
        "(max-width:860px),(orientation:landscape) and (max-height:540px)",
      ).matches;
      n.hitStrokeWidth(touch ? Math.max(2, Math.min(32, w - 16, h - 16)) : 20);
    },
    boundBoxFunc: (old, b) => (Math.min(b.width, b.height) < 5 ? old : b),
  });
  stage.add(layer);
  layer.add(tr);
  let view: View,
    active = false,
    aborting = false,
    base: Page,
    raf = 0;

  function inner(l: Layer) {
    const part = app.toolMode;
    if (
      l.type !== "image" ||
      l.id !== app.single?.id ||
      (part !== "content" && part !== "mask")
    )
      return;
    const media = app.lib.get(l.assetId!)!.asset;
    const ph = l.photo ?? defaults();
    const box = geometry(l.w, l.h, media.width, media.height, ph, part);
    return {
      part,
      ph,
      box: {
        ...box,
        x: box.x * (l.mirrorX ? -1 : 1),
        y: box.y * (l.mirrorY ? -1 : 1),
        angle: box.angle * (!!l.mirrorX !== !!l.mirrorY ? -1 : 1),
      },
    };
  }
  function selected() {
    // The single text selection has separate CSS-sized scale and reflow controls.
    const text = app.single?.type === "text";
    tr.enabledAnchors(
      text
        ? []
        : [
            ...(app.single?.decor
              ? ["middle-left", "middle-right", "top-center", "bottom-center"]
              : []),
            "top-left",
            "top-right",
            "bottom-left",
            "bottom-right",
          ],
    );
    tr.rotateAnchorOffset(
      text && matchMedia("(max-width:860px)").matches
        ? 79
        : matchMedia("(max-width:860px)").matches
          ? 31
          : 29,
    );
    tr.nodes(
      app.s.selection.flatMap((id) => {
        const n = nodes.get(id);
        return n && n.draggable() ? [n] : [];
      }),
    );
  }
  function update(v: View, pan: boolean, page = app.page) {
    if (active) return;
    view = v;
    stage.size({
      width: Math.max(1, Math.round(v.width)),
      height: Math.max(1, Math.round(v.height)),
    });
    const { entries } = layout(page);
    const visible = new Set(
      entries.filter((o) => o.l.visible).map(({ l }) => l.id),
    );
    nodes.forEach((n, id) => {
      if (!visible.has(id)) {
        n.destroy();
        nodes.delete(id);
      }
    });
    for (const { l, dy } of entries) {
      if (!l.visible) continue;
      let n = nodes.get(l.id);
      if (!n) {
        n = new Rect({ id: l.id, fill: "transparent" });
        nodes.set(l.id, n);
        layer.add(n);
      }
      const resolved = frame(l);
      const box =
          inner(l)?.box ??
          (resolved === l
            ? undefined
            : {
                w: resolved.w,
                h: resolved.h,
                x: (l.w - resolved.w) / 2,
                y: (resolved.h - l.h) / 2,
                angle: 0,
              }),
        shift = box ? turn(box.x, box.y, l.angle) : { x: 0, y: 0 };
      const w = (box?.w ?? l.w) * v.k,
        h = (box?.h ?? l.h) * v.k;
      const active =
        !l.decor?.target &&
        (!l.effect || l.effect.target === "free") &&
        !l.locked &&
        (app.toolMode === "frame" || !!box);
      n.setAttrs({
        x: v.x + v.k * (l.x + shift.x),
        y: v.y + v.k * (l.y + dy + shift.y),
        width: w,
        height: h,
        offsetX: w / 2,
        offsetY: h / 2,
        scaleX: 1,
        scaleY: 1,
        rotation: l.angle + (box?.angle ?? 0),
        draggable: active,
        listening: active,
      });
      n.moveToTop();
    }
    tr.moveToTop();
    selected();
    tr.visible(!pan);
    stage.listening(!pan);
    layer.draw();
  }
  stage.on("mousedown touchstart", (e) => {
    if (app.toolMode !== "frame") return;
    if (e.target === stage) {
      app.select("");
      tr.nodes([]);
      return;
    }
    const node = nodes.get(e.target.id());
    if (!node) return;
    const add = app.multi || ("shiftKey" in e.evt && e.evt.shiftKey);
    if (add || !app.s.selection.includes(node.id())) app.select(node.id(), add);
    selected();
  });
  function read() {
    const byId = new Map<string, Pose>();
    for (const { l, dy: offset } of layout(base).entries) {
      const n = nodes.get(l.id);
      if (!n || !n.draggable() || l.locked || !app.s.selection.includes(l.id))
        continue;
      const expanded = frame(l),
        dx = ((l.w - expanded.w) * n.scaleX()) / 2,
        dy = ((expanded.h - l.h) * n.scaleY()) / 2,
        shift = turn(dx, dy, n.rotation());
      byId.set(l.id, {
        x: (n.x() - view.x) / view.k - shift.x,
        y: (n.y() - view.y) / view.k - offset - shift.y,
        w:
          expanded === l ? (n.width() * n.scaleX()) / view.k : l.w * n.scaleX(),
        h:
          expanded === l
            ? (n.height() * n.scaleY()) / view.k
            : l.h * n.scaleY(),
        angle: angle(n.rotation()),
        ...(l.type === "text"
          ? { textScale: (l.textScale ?? 1) * n.scaleY() }
          : {}),
      });
    }
    return byId;
  }
  function apply(l: Layer, pose: Pose) {
    const detail = inner(l);
    if (!detail) {
      Object.assign(l, pose);
      return;
    }
    const { part, ph, box } = detail,
      t = ph[part],
      v = turn(pose.x - l.x, pose.y - l.y, -l.angle);
    t.x = ((v.x * 100) / l.w) * (l.mirrorX ? -1 : 1);
    t.y = ((v.y * 100) / l.h) * (l.mirrorY ? -1 : 1);
    t.angle =
      angle(pose.angle - l.angle) * (!!l.mirrorX !== !!l.mirrorY ? -1 : 1);
    if (part === "content") ph.content.zoom *= pose.w / box.w;
    else {
      ph.mask.width = (pose.w * 100) / l.w;
      ph.mask.height = (pose.h * 100) / l.h;
    }
    l.photo = ph;
  }
  function start() {
    if (!active) {
      base = app.page;
      active = true;
    }
  }
  function move() {
    if (aborting) return;
    start();
    if (raf) return;
    raf = requestAnimationFrame(() => {
      raf = 0;
      const p = structuredClone(base);
      for (const [id, pose] of read()) apply(find(p, id)!, pose);
      redraw(p);
    });
  }
  function end() {
    if (!active || aborting) return;
    cancelAnimationFrame(raf);
    raf = 0;
    active = false;
    const values = read();
    app.edit((s) => {
      const p = current(s);
      for (const [id, pose] of values) {
        const l = find(p, id);
        if (l) {
          apply(l, pose);
          l.updatedAt = now();
        }
      }
    });
    update(view, false);
    redraw(app.page);
  }
  layer.on("dragstart", start);
  layer.on("dragmove", (e) => {
    if (!nodes.has(e.target.id())) return;
    const n = e.target;
    if (app.snap && app.toolMode === "frame" && tr.nodes().length === 1) {
      const centerX = view.x + (app.page.width * view.k) / 2,
        centerY = view.y + (layout(app.page).height * view.k) / 2;
      if (Math.abs(n.x() - centerX) < 6) n.x(centerX);
      if (Math.abs(n.y() - centerY) < 6) n.y(centerY);
    }
    move();
  });
  layer.on("dragend", end);
  tr.on("transformstart", start);
  tr.on("transform", move);
  tr.on("transformend", end);
  function cancel() {
    aborting = true;
    cancelAnimationFrame(raf);
    raf = 0;
    if (tr.isTransforming()) tr.stopTransform();
    for (const n of nodes.values()) if (n.isDragging()) n.stopDrag();
    active = false;
    aborting = false;
    if (view) {
      update(view, false);
      redraw(app.page);
    }
  }
  return {
    update,
    cancel,
    destroy() {
      aborting = true;
      cancelAnimationFrame(raf);
      tr.detach();
      stage.destroy();
      nodes.clear();
    },
  };
}
