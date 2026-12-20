import { useState, useRef } from "react";
import { createPortal } from "react-dom";
import { Pipette } from "lucide-react";
import { Modal } from "./Dialogs";
import { prepare } from "./storage";
import { rgb } from "./output";
const key = "story-showcase-studio:" + import.meta.env.MODE + ":v9:picks";
function readHistory(): string[] {
  try {
    return JSON.parse(localStorage.getItem(key) || "[]")
      .filter(
        (x: unknown) => typeof x === "string" && /^#[a-f0-9]{6}$/i.test(x),
      )
      .slice(0, 8);
  } catch {
    return [];
  }
}
export function Sampler({
  target,
  apply,
}: {
  target: string;
  apply: (hex: string) => void;
}) {
  const [open, set] = useState(false);
  const close = () => set(false);
  return (
    <>
      <button
        className="pick9"
        type="button"
        title={target + "のスポイト"}
        aria-label={target + "のスポイト"}
        onClick={(e) => {
          e.preventDefault();
          set(true);
        }}
      >
        <Pipette size={18} />
      </button>
      {open &&
        createPortal(
          <div onClick={(e) => e.stopPropagation()}>
            <Modal title="スポイト" close={close}>
              <div className="modalBody">
                <Dropper
                  target={target}
                  cancel={close}
                  save={(c) => {
                    apply(c);
                    close();
                  }}
                />
              </div>
            </Modal>
          </div>,
          document.body,
        )}
    </>
  );
}
export function Dropper({
  target,
  save,
  cancel,
}: {
  target: string;
  cancel?: () => void;
  save: (c: string) => void;
}) {
  const [source, from] = useState(""),
    [recent, history] = useState(readHistory);
  const ticket = useRef(0);
  const ref = useRef<HTMLCanvasElement>(null),
    [zoom, Z] = useState(1),
    [radius, R] = useState(0),
    [color, C] = useState(""),
    [size, W] = useState(0);
  return (
    <div className="sample9">
      <p>取得元　{source || "スクリーンショットを選択"}（端末内のみ）</p>
      <p>
        適用先　<strong>{target}</strong>
      </p>
      <input
        type="file"
        accept="image/png,image/jpeg,image/webp"
        onChange={async (e) => {
          const f = e.target.files?.[0];
          if (!f) return;
          const id = ++ticket.current;
          C("");
          W(0);
          from("");
          e.target.value = "";
          try {
            const m = await prepare(f, f.name, true),
              c = ref.current;
            if (!c || id !== ticket.current) return;
            from(f.name);
            c.dataset.file = f.name;
            c.width = m.asset.width;
            c.height = m.asset.height;
            c.getContext("2d")!.drawImage(m.image, 0, 0);
            W(c.width);
            C("");
          } catch (e) {
            alert(String(e));
          }
        }}
      />
      <label>
        拡大 ×{zoom}
        <input
          type="range"
          min=".25"
          max="8"
          step=".25"
          value={zoom}
          onChange={(e) => Z(+e.target.value)}
        />
      </label>
      <label>
        近傍半径 {radius}px
        <input
          type="range"
          min="0"
          max="20"
          value={radius}
          onChange={(e) => {
            R(+e.target.value);
            C("");
          }}
        />
      </label>
      <div hidden={!size} className="scroll8">
        <canvas
          ref={ref}
          style={{
            width: size * zoom,
            imageRendering: "pixelated",
            maxWidth: "none",
            cursor: "crosshair",
          }}
          onClick={(e) => {
            from(e.currentTarget.dataset.file!);
            const c = e.currentTarget,
              b = c.getBoundingClientRect(),
              x = Math.floor(((e.clientX - b.left) * c.width) / b.width),
              y = Math.floor(((e.clientY - b.top) * c.height) / b.height),
              l = Math.max(0, x - radius),
              t = Math.max(0, y - radius);
            const d = c
              .getContext("2d")!
              .getImageData(
                l,
                t,
                Math.min(c.width, x + radius + 1) - l,
                Math.min(c.height, y + radius + 1) - t,
              ).data;
            C(
              "#" +
                [0, 1, 2]
                  .map((i) => {
                    let n = 0;
                    for (; i < d.length; i += 4) n += d[i];
                    return Math.round((n * 4) / d.length)
                      .toString(16)
                      .padStart(2, "0");
                  })
                  .join(""),
            );
          }}
        />
      </div>
      <p>最近の色</p>
      {recent.map((x) => (
        <button
          type="button"
          key={x}
          onClick={() => {
            C(x);
            from("色履歴");
          }}
        >
          {x}
        </button>
      ))}
      <footer className="pickCommit">
        <strong>適用先　{target}</strong>
        <div aria-live="polite">
          {color && (
            <span
              style={{
                backgroundColor: color,
                display: "inline-block",
                border: "1px solid #809897",
                borderRadius: 6,
                verticalAlign: "middle",
                width: 30,
                height: 20,
              }}
            />
          )}{" "}
          {color
            ? color.toUpperCase() + "　RGB(" + rgb(color).join(", ") + ")"
            : "画像または履歴から色を選択"}
        </div>
        <div className="pickActions">
          {
            <button
              type="button"
              onClick={
                cancel ??
                (() => {
                  ticket.current++;
                  W(0);
                  C("");
                  from("");
                  if (ref.current) ref.current.width = 0;
                })
              }
            >
              キャンセル
            </button>
          }
          <button
            disabled={!color}
            className="primary"
            type="button"
            onClick={() => {
              const next = [
                color,
                ...readHistory().filter((x) => x !== color),
              ].slice(0, 8);
              try {
                localStorage.setItem(key, JSON.stringify(next));
              } catch {}
              history(next);
              save(color);
            }}
          >
            {cancel ? "この色を適用" : "保存・プロファイル登録"}
          </button>
        </div>
      </footer>
    </div>
  );
}
