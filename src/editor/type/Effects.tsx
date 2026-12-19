import { Sampler } from "../Sampler";
import { useState } from "react";
import { effect, effects, type Effect } from "./settings";
import { NumberField } from "../ui";
export function Color({
  label,
  value,
  set,
}: {
  label: string;
  value: string;
  set: (c: string, g: object) => void;
}) {
  const [token, renew] = useState({});
  return (
    <label>
      {label}
      <input
        type="color"
        value={value}
        onFocus={() => renew({})}
        onChange={(e) => set(e.target.value, token)}
      />
      <Sampler target={label} apply={(c) => set(c, {})} />
    </label>
  );
}
export function Effects({
  fx,
  set,
}: {
  fx: Effect[];
  set: (fx: Effect[], g?: object) => void;
}) {
  const [kind, pick] = useState<Effect["kind"]>("グラデーション");
  return (
    <>
      <label>
        効果の種類
        <select
          value={kind}
          onChange={(e) => pick(e.target.value as typeof kind)}
        >
          {effects.map((v) => (
            <option key={v}>{v}</option>
          ))}
        </select>
      </label>
      <div className="typeGrid">
        <button onClick={() => set([...fx, effect(kind)])}>装飾を追加</button>
        <button onClick={() => set([])}>装飾を初期化</button>
      </div>
      <small>
        上から順に重ね、最後に文字を塗ります。塗り効果は後の指定が優先です。
      </small>
      {fx.map((e, i) => {
        const patch = (v: Partial<Effect>, g?: object) =>
          set(fx.with(i, { ...e, ...v }), g);
        const num = (
          k: "width" | "distance" | "angle" | "strength" | "blur",
          label: string,
          min: number,
          max: number,
          step = 1,
        ) => (
          <NumberField
            label={label}
            value={e[k]}
            min={min}
            max={max}
            step={step}
            slider
            onValue={(v, g) => patch({ [k]: v }, g)}
            reset={() => patch({ [k]: effect(e.kind)[k] })}
          />
        );
        const grad = ["グラデーション", "金属光沢"].includes(e.kind);
        return (
          <details key={i + e.kind}>
            <summary>
              {i + 1}　{e.kind}
            </summary>
            <div className="typeGrid">
              <button
                disabled={!i}
                onClick={() => set(fx.with(i - 1, e).with(i, fx[i - 1]))}
              >
                順序を上へ
              </button>
              <button onClick={() => set(fx.filter((_, j) => j !== i))}>
                削除
              </button>
            </div>
            {!["グラデーション", "虹色", "かすれ", "半透明"].includes(
              e.kind,
            ) && (
              <Color
                label="装飾色"
                value={e.color}
                set={(color, g) => patch({ color }, g)}
              />
            )}
            {["金属光沢", "二重縁取り", "ネオン", "グリッチ"].includes(
              e.kind,
            ) && (
              <Color
                label="副色"
                value={e.second}
                set={(second, g) => patch({ second }, g)}
              />
            )}
            {grad && (
              <>
                {e.stops.map((s, j) => (
                  <div key={j}>
                    <Color
                      label={"停止色 " + (j + 1)}
                      value={s.color}
                      set={(color, g) =>
                        patch({ stops: e.stops.with(j, { ...s, color }) }, g)
                      }
                    />
                    <NumberField
                      label="停止位置"
                      min={0}
                      max={1}
                      value={s.at}
                      step={0.01}
                      slider
                      onValue={(at, g) =>
                        patch({ stops: e.stops.with(j, { ...s, at }) }, g)
                      }
                      reset={() =>
                        patch({
                          stops: e.stops.with(j, {
                            ...s,
                            at: j / (e.stops.length - 1),
                          }),
                        })
                      }
                    />
                    {e.stops.length > 2 && (
                      <button
                        onClick={() =>
                          patch({ stops: e.stops.filter((_, n) => n !== j) })
                        }
                      >
                        停止点を削除
                      </button>
                    )}
                  </div>
                ))}
                <button
                  disabled={e.stops.length >= 12}
                  onClick={() =>
                    patch({
                      stops: [...e.stops, { color: "#ffffff", at: 0.5 }],
                    })
                  }
                >
                  停止点を追加
                </button>
              </>
            )}
            {(grad || ["虹色", "影", "立体"].includes(e.kind)) &&
              num("angle", "効果角度", -180, 180)}
            {[
              "縁取り",
              "二重縁取り",
              "ネオン",
              "中抜き",
              "下線",
              "上線",
              "背景付き",
              "かすれ",
              "打ち消し",
            ].includes(e.kind) && num("width", "太さ", 0.1, 60, 0.1)}
            {["影", "外側発光", "内側発光", "ネオン"].includes(e.kind) &&
              num("blur", "ぼかし", 0, 100)}
            {["立体", "影", "グリッチ", "下線", "上線"].includes(e.kind) &&
              num("distance", "距離", 0, 100)}
            {!grad && e.kind !== "虹色" && num("strength", "強度", 0, 1, 0.01)}
          </details>
        );
      })}
    </>
  );
}
