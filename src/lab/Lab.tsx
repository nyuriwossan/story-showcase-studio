import { Finished } from "../Finished";
import { useLayoutEffect, useRef, useState } from "react";
import { initialPair, type Adapter, type Pair } from "./common";
import { mount } from "./canvas";
import { initial } from "../model";
import { draw, surface } from "../render";
import { download } from "../io";

export function Lab({
  img,
  close,
}: {
  img: HTMLImageElement;
  close: () => void;
}) {
  const [mode, choose] = useState("Canvas 2D"),
    [selected, select] = useState<number[]>([]),
    [memory, bytes] = useState(0),
    [message, note] = useState("");
  const [file, setFile] = useState<File>();
  const host = useRef<HTMLDivElement>(null),
    canvas = useRef<HTMLCanvasElement>(null),
    multi = useRef<HTMLInputElement>(null);
  const model = useRef(initialPair()),
    adapter = useRef<Adapter | null>(null);
  function render(pair: Pair) {
    setFile(undefined);
    model.current = pair;
    const ctx = surface(720, 1280);
    try {
      draw(ctx, { ...initial, ...pair[0] }, img, pair[1]);
      const el = canvas.current!;
      el.getContext("2d")!.drawImage(ctx.canvas, 0, 0);
      el.dataset.pose = JSON.stringify(pair);
    } finally {
      ctx.canvas.width = 0;
    }
  }
  useLayoutEffect(() => {
    let live = true;
    async function init() {
      select([]);
      bytes(0);
      note("");
      const connect =
        mode === "Konva" ? (await import("./konva")).mount : mount;
      if (!live) return;
      const a = connect(host.current!, model.current, {
        change: render,
        selected: select,
        multiple: () => !!multi.current?.checked,
      });
      adapter.current = a;
      bytes(a.bytes());
      render(model.current);
    }
    init().catch((e) => note(String(e)));
    return () => {
      live = false;
      adapter.current?.destroy();
      adapter.current = null;
    };
  }, [mode]);
  function reset() {
    const v = initialPair();
    adapter.current?.sync(v);
    render(v);
  }
  function save() {
    const c = surface(720, 1280),
      v = model.current;
    draw(c, { ...initial, ...v[0] }, img, v[1]);
    c.canvas.toBlob((b) => {
      c.canvas.width = 0;
      if (b) {
        const image = new File([b], "compare.png", { type: b.type });
        if (v === model.current) setFile(image);
        download(image, image.name);
      } else note("PNG作成失敗");
    });
  }
  return (
    <main className="lab">
      <article>
        <div className="row">
          {["Canvas 2D", "Konva"].map((v) => (
            <button key={v} aria-pressed={mode === v} onClick={() => choose(v)}>
              {v}
            </button>
          ))}
          <label>
            <input type="checkbox" ref={multi} />
            複数
          </label>
        </div>
        <div className="frame">
          <canvas width="720" height="1280" ref={canvas} />
          <div ref={host} className="control" />
        </div>
        <footer>
          <span data-selected>
            選択　
            {selected.map((i) => (i ? "名前" : "画像")).join("・") || "なし"}
          </span>
          <button onClick={reset}>位置を戻す</button>
        </footer>
      </article>
      <section>
        <h2>操作方式の比較</h2>
        <p>
          風景画像と「花房
          紫苑」をタップして選択。内側をドラッグすると移動、右下の丸で拡縮、上の丸で回転します。
        </p>
        <p>
          「複数」をオンにして両方をタップ。余白で選択を解除します。方式を切り替えても位置と角度はそのままです。
        </p>
        <output data-memory={memory}>
          {message ||
            (memory
              ? "操作用Canvasの理論容量　" +
                (memory / 1048576).toFixed(2) +
                " MiB"
              : "読込中")}
        </output>
        <p>
          固定素材による比較専用です。元の試作に戻ると比較用の変更は破棄されます。
        </p>
        <button onClick={save}>比較PNG</button>
        <button onClick={close}>試作に戻る</button>
        {file && <Finished pages={[file]} back="比較に戻る" />}
      </section>
    </main>
  );
}
