import { RangeOverlay } from "./fx/Range";
import { Handles } from "./type/Handles";
import { scaled } from "./type/transform";
import { find, layout, type Layer, type Values, type Page } from "./model";
import { fontVersion } from "./type/fonts";
import { useLayoutEffect, useRef, useState } from "react";
import {
  ZoomIn,
  ZoomOut,
  Maximize,
  MousePointer2,
  Hand,
  Magnet,
  ScanEye,
} from "lucide-react";

import { paint } from "./render";
import { mount } from "./controls";
import type { Studio } from "./studio";
import { IconButton } from "./ui";

import { Brush } from "./photo/Brush";
import type { Fit, Quality } from "./photo/settings";
export function Picture({
  a,
  page,
  limit = 1800,
  fit = "伸縮",
  alpha = false,
  width = page.width,
  height = layout(page).height,
}: {
  a: Studio;
  page: Page;
  width?: number;
  height?: number;
  limit?: number;
  fit?: Fit;
  alpha?: boolean;
}) {
  const ref = useRef<HTMLCanvasElement>(null);
  useLayoutEffect(() => {
    const el = ref.current!,
      k = Math.min(1, limit / Math.max(height, width));
    try {
      paint(
        el,
        a.p,
        page,
        a.lib,
        Math.max(1, Math.round(width * k)),
        Math.max(1, Math.round(height * k)),
        alpha,
        fit,
        limit <= 120 ? "draft" : "proof",
      );
    } catch (e) {
      a.fail(e);
    }
    return () => {
      el.width = el.height = 0;
    };
  }, [fontVersion, a.p, page, limit, alpha, width, height, fit]);
  return <canvas ref={ref} aria-label="作品プレビュー" />;
}
export function Board({
  a,
  preview,
  level,
  height,
  restoreHeight,
  right,
}: {
  a: Studio;
  preview: () => void;
  level: number;
  height: (v: number) => void;
  restoreHeight: number;
  right: boolean;
}) {
  const area = useRef<HTMLDivElement>(null),
    paper = useRef<HTMLCanvasElement>(null),
    host = useRef<HTMLDivElement>(null),
    controls = useRef<ReturnType<typeof mount> | null>(null);
  const [size, setSize] = useState({ width: 1, height: 1 }),
    [pan, setPan] = useState(false);
  useLayoutEffect(() => {
    if (a.toolMode !== "frame" || a.range) setPan(false);
  }, [a.toolMode, a.range]);
  const initial = { zoom: 1, x: 0, y: 0 };
  const camera = a.s.camera;
  const setCamera = (
    value: typeof camera | ((previous: typeof camera) => typeof camera),
  ) => {
    if (a.busy) return;
    a.s = {
      ...a.s,
      camera: typeof value === "function" ? value(a.s.camera) : value,
    };
    // Camera changes have no effect on the candidate's source project.
    if (a.trial) a.trial.base = a.s;
    if (a.typeTrial) a.typeTrial.base = a.s;
    a.schedule();
  };
  const chosen = a.single;
  const text =
    chosen?.type === "text" && chosen.visible && !chosen.locked && !pan
      ? chosen
      : null;
  const [handleKey, cancelHandle] = useState(0);
  const [mode, setMode] = useState<string | null>(null);
  const typePinch = !!text && text.id === mode;
  const [draft, setDraft] = useState<{
    base: Layer;
    patch: Partial<Values>;
  } | null>(null);
  const temp = draft && draft.base === text ? draft.patch : null;
  const page =
    a.typeTrial?.page ??
    (a.trial
      ? a.trial.view.project.pages.find((p) => p.id === a.page.id)!
      : temp
        ? structuredClone(a.page)
        : a.page);
  if (!a.trial && !a.typeTrial && temp && text)
    Object.assign(find(page, text.id)!, temp);
  const edited = text && find(page, text.id);
  const previewType = (patch: Partial<Values> | null) =>
    setDraft(text && patch ? { base: text, patch } : null);
  const finishType = (patch: Partial<Values>) => {
    setDraft(null);
    if (text) a.patch(patch);
  };
  const h = layout(page).height;
  const space = size.width < 520 ? 36 : 78;
  const fit = Math.max(
    0.001,
    Math.min(
      (size.width - space) / page.width,
      (size.height -
        (size.width < 520 ? Math.min(88, size.height * 0.3) : 74)) /
        h,
    ),
  );
  const k = fit * camera.zoom;
  const v = {
    ...size,
    k,
    x: (size.width - k * page.width) / 2 + camera.x,
    y: (size.height - k * h) / 2 + camera.y,
  };
  const zoom = (factor: number) =>
    setCamera((c) => {
      const z = Math.max(0.3, Math.min(8, c.zoom * factor));
      return { x: (c.x * z) / c.zoom, y: (c.y * z) / c.zoom, zoom: z };
    });
  const drag = useRef<{ x: number; y: number; ox: number; oy: number } | null>(
    null,
  );
  const pinch = useRef<{
    d: number;
    cx: number;
    cy: number;
    c: typeof camera;
    text?: Layer;
    patch?: Partial<Values>;
  } | null>(null);
  useLayoutEffect(() => {
    setDraft(null);
    pinch.current = null;
    if (!text || mode !== text.id) setMode(null);
  }, [text?.id, pan]);
  const latest = useRef(v);
  latest.current = v;
  const idle = useRef(0),
    lastFrame = useRef(-Infinity);
  function draw(p: Page, fast = false) {
    const v = latest.current,
      height = layout(p).height,
      max = Math.max(p.width, height);
    const draft = fast || a.quality === "軽量";
    // Align mobile still frames with physical display pixels. Avoid leaving
    // fractional downsampling of small previews entirely to the CSS compositor.
    const native = v.width < 520 ? 0 : Math.min(1, 1800 / max);
    const k = draft
      ? Math.min(1, 1100 / max)
      : Math.max(
          native,
          v.k *
            (window.devicePixelRatio || 1) *
            (a.quality === "高精細" ? 1.5 : 1),
        );
    const crop =
      !draft && (max * k > 3600 || p.width * height * k * k > 6500000);
    const ratio = crop
      ? Math.min(
          k / v.k,
          Math.sqrt(6000000 / (v.width * v.height)),
          4096 / Math.max(v.width, v.height),
        )
      : k / v.k;
    const scale = v.k * ratio;
    const left = crop
      ? Math.max(0, Math.min(p.width * scale - 1, Math.floor(-v.x * ratio)))
      : 0;
    const top = crop
      ? Math.max(0, Math.min(height * scale - 1, Math.floor(-v.y * ratio)))
      : 0;
    const W = Math.max(
        1,
        Math.round(
          Math.min(
            p.width * scale - left,
            crop ? v.width * ratio + 2 : Infinity,
          ),
        ),
      ),
      H = Math.max(
        1,
        Math.round(
          Math.min(
            height * scale - top,
            crop ? v.height * ratio + 2 : Infinity,
          ),
        ),
      );
    const c = paper.current!;
    try {
      Object.assign(
        c.style,
        crop
          ? {
              position: "absolute",
              left: left / ratio + "px",
              top: top / ratio + "px",
              width: W / ratio + "px",
              height: H / ratio + "px",
            }
          : { position: "static", width: "100%", height: "100%" },
      );
      paint(
        c,
        a.p,
        p,
        a.lib,
        W,
        H,
        false,
        "伸縮",
        draft ? "draft" : "proof",
        crop ? { left, top, scale } : undefined,
      );
      c.dataset.pass = draft ? "draft" : "proof";
    } catch (e) {
      a.fail(e);
    }
  }
  useLayoutEffect(() => {
    const el = area.current!,
      canvas = paper.current!;
    const observer = new ResizeObserver(() =>
      setSize({ width: el.clientWidth, height: el.clientHeight }),
    );
    observer.observe(el);
    const m = mount(host.current!, a, (p) => {
      clearTimeout(idle.current);
      draw(p, p !== a.page);
    });
    controls.current = m;
    return () => {
      observer.disconnect();
      m.destroy();
      clearTimeout(idle.current);
      canvas.width = canvas.height = 0;
    };
  }, [a]);

  useLayoutEffect(() => {
    controls.current?.update(v, pan || !!a.range, page);
  }, [fontVersion, a.s, pan, camera, size, a.toolMode, page, a.range]);
  useLayoutEffect(() => {
    const recent = performance.now() - lastFrame.current < 150;
    lastFrame.current = performance.now();
    const frame = requestAnimationFrame(() => {
      const fast =
        !!a.trial ||
        !!a.typeTrial ||
        (recent &&
          a.quality !== "軽量" &&
          (a.single?.photo !== undefined ||
            page.width * h > 2400000 ||
            camera.zoom !== 1));
      draw(page, fast || !!temp);
      if (fast && !temp)
        idle.current = window.setTimeout(() => draw(page), 140);
    });
    return () => {
      cancelAnimationFrame(frame);
      clearTimeout(idle.current);
    };
  }, [fontVersion, a.p, page, camera, size, a.quality]);
  const midpoint = (t: React.TouchList) => {
    const rect = area.current!.getBoundingClientRect();
    return {
      d: Math.max(
        1,
        Math.hypot(t[0].clientX - t[1].clientX, t[0].clientY - t[1].clientY),
      ),
      cx: (t[0].clientX + t[1].clientX) / 2 - rect.left - size.width / 2,
      cy: (t[0].clientY + t[1].clientY) / 2 - rect.top - size.height / 2,
    };
  };
  return (
    <div className="board">
      <div className={"viewbar" + (right ? " rightHand" : "")}>
        <button
          className="foldPanel"
          aria-expanded={level !== 0}
          aria-controls="workspacePanels"
          aria-label={level ? "パネルを折りたたむ" : "パネルを開く"}
          onClick={() => height(level ? 0 : restoreHeight)}
        >
          {level ? "▼" : "▲"}
        </button>
        <select
          className="panelHeight"
          aria-label="パネル高さ"
          value={level}
          onChange={(e) => height(Number(e.target.value))}
        >
          <option value="0">最小</option>
          <option value="1">標準</option>
          <option value="2">展開</option>
        </select>
        <div>
          <IconButton
            name="選択ツール"
            icon={MousePointer2}
            active={!pan}
            onClick={() => setPan(false)}
          />
          <IconButton
            name="手のひらツール"
            icon={Hand}
            active={pan}
            onClick={() => {
              a.range = null;
              setPan((x) => !x);
              a.notify();
            }}
          />
          <IconButton
            name="中央にスナップ"
            icon={Magnet}
            active={a.snap}
            onClick={() => {
              a.snap = !a.snap;
              a.notify();
            }}
          />
        </div>
        <div>
          <IconButton name="縮小" icon={ZoomOut} onClick={() => zoom(0.8)} />
          <button
            className="zoomText"
            title="キャンバスをフィット"
            aria-label="キャンバス表示倍率"
            onClick={() => setCamera(initial)}
          >
            {Math.round(camera.zoom * 100)}%
          </button>
          <IconButton name="拡大" icon={ZoomIn} onClick={() => zoom(1.25)} />
          <IconButton
            name="全体を表示"
            icon={Maximize}
            onClick={() => setCamera(initial)}
          />
        </div>
        <select
          className="quality"
          aria-label="プレビュー画質"
          title="プレビュー画質"
          value={a.quality}
          onChange={(e) => {
            a.quality = e.target.value as Quality;
            a.notify();
          }}
        >
          {["自動", "高精細", "軽量"].map((q) => (
            <option key={q}>{q}</option>
          ))}
        </select>
        <button onClick={preview} aria-label="完成プレビュー">
          <ScanEye />
          <span>プレビュー</span>
        </button>
      </div>
      <div
        className={"workplane" + (pan ? " panning" : "")}
        ref={area}
        onWheel={(e) => {
          if (!e.ctrlKey && !e.metaKey) zoom(Math.exp(-e.deltaY / 650));
        }}
        onPointerDownCapture={(e) => {
          if (pan) {
            drag.current = {
              x: e.clientX,
              y: e.clientY,
              ox: camera.x,
              oy: camera.y,
            };
            e.currentTarget.setPointerCapture(e.pointerId);
          }
        }}
        onPointerMoveCapture={(e) => {
          const d = drag.current;
          if (d && pan && !pinch.current)
            setCamera((c) => ({
              ...c,
              x: d.ox + e.clientX - d.x,
              y: d.oy + e.clientY - d.y,
            }));
        }}
        onPointerUpCapture={() => (drag.current = null)}
        onPointerCancelCapture={() => (drag.current = null)}
        onTouchStartCapture={(e) => {
          if (typePinch) e.stopPropagation();
          if (e.touches.length === 2) {
            cancelHandle((n) => n + 1);
            setDraft(null);
            controls.current?.cancel();
            pinch.current = {
              ...midpoint(e.touches),
              c: camera,
              text: typePinch && text ? text : undefined,
            };
            drag.current = null;
            e.stopPropagation();
          }
        }}
        onTouchMoveCapture={(e) => {
          const t = pinch.current;
          if (!t || e.touches.length < 2) return;
          e.stopPropagation();
          const { cx, cy, d } = midpoint(e.touches),
            z = Math.max(0.3, Math.min(8, (t.c.zoom * d) / t.d));
          if (t.text) {
            if (t.text === text) {
              t.patch = scaled(t.text, d / t.d);
              previewType(t.patch);
            }
            return;
          }
          setCamera({
            zoom: z,
            x: cx + ((t.c.x - t.cx) * z) / t.c.zoom,
            y: cy + ((t.c.y - t.cy) * z) / t.c.zoom,
          });
        }}
        onTouchEndCapture={(e) => {
          if (typePinch) e.stopPropagation();
          const t = pinch.current;
          if (e.touches.length < 2) {
            pinch.current = null;
            if (t?.text && t.text === text && t.patch) finishType(t.patch);
          }
        }}
        onTouchCancelCapture={() => {
          setDraft(null);
          pinch.current = null;
          controls.current?.cancel();
        }}
      >
        <div
          data-trial={!!a.trial || !!a.typeTrial}
          className={"sheetPaper" + (page.transparent ? " checks" : "")}
          style={{ width: k * page.width, height: k * h, left: v.x, top: v.y }}
        >
          <canvas ref={paper} aria-label="編集中のページ" />
          {page.blocks.map((b, i) => (
            <div
              key={b.id}
              className={"delimiter" + (a.s.scope === b.id ? " active" : "")}
              style={{ top: (layout(page).offsets.get(b.id) ?? 0) * k }}
            >
              <span>{i + 1}</span>
            </div>
          ))}
        </div>
        <div
          className="hit"
          ref={host}
          style={typePinch ? { pointerEvents: "none" } : undefined}
        />
        {chosen?.effect && a.range && !pan && (
          <RangeOverlay
            key={chosen.id + ":" + handleKey}
            a={a}
            l={chosen}
            v={v}
            draw={draw}
          />
        )}
        {edited && (
          <>
            {!typePinch && (
              <Handles
                key={edited.id + ":" + handleKey}
                l={edited}
                page={page}
                v={v}
                preview={previewType}
                finish={finishType}
              />
            )}
            <span className="modeLabel textMode">
              {edited.name} · {edited.rich?.vertical ? "縦" : "横"} ·{" "}
              {Math.round((edited.textScale ?? 1) * 100)}%<br />
              {typePinch ? "2本指で文字を拡縮" : "● 全体　■ 文字枠"}
            </span>
            <button
              className="pinchChoice"
              aria-pressed={typePinch}
              onClick={() => setMode(typePinch ? null : edited.id)}
            >
              {typePinch ? "文字ピンチを終了" : "文字ピンチ"}
            </button>
          </>
        )}
        {a.single?.type === "image" && !pan && !a.single.locked && (
          <span className="modeLabel">
            {
              {
                frame: "外枠",
                content: "内部画像",
                mask: "マスク",
                erase: "消しゴム",
                restore: "復元ブラシ",
                polygon: "自由形状",
              }[a.toolMode]
            }
            を操作中
          </span>
        )}
        {!pan &&
          a.single &&
          ["erase", "restore", "polygon"].includes(a.toolMode) && (
            <Brush a={a} l={a.single} v={v} />
          )}
        {a.toolMode !== "frame" && (
          <button className="finishTool" onClick={() => a.setTool("frame")}>
            操作を終了
          </button>
        )}
      </div>
      <div className="pageInfo">
        {page.name}　·　{page.width} × {h} px
      </div>
    </div>
  );
}
