import { useState } from "react";
import { defaults, style } from "./type/settings";
import { defaults as photo } from "./photo/settings";
import { selected } from "./commands";
import type { Layer } from "./model";
import type { Studio } from "./studio";

// Only transfer value properties. Content, bindings, local assets and geometry stay with the target.
export function compatible(source: Layer, target: Layer) {
  const choices = new Map<string, (l: Layer) => void>();
  choices.set("不透明度", (l) => (l.opacity = source.opacity));
  if (![source.type, target.type].some((t) => t === "group" || t === "filter"))
    choices.set("合成", (l) => (l.blend = source.blend));
  if (source.type !== target.type) return choices;
  if (source.decor && target.decor) {
    const { color, second, ink, accent, light, dark, txt } = source.decor;
    choices.set("装飾配色", (l) =>
      Object.assign(l.decor!, { color, second, ink, accent, light, dark, txt }),
    );
  } else if (
    !source.decor &&
    !target.decor &&
    ["shape", "text", "background"].includes(source.type)
  )
    choices.set("塗り色", (l) => {
      l.fill = source.fill;
      l.binding = "fixed";
    });
  if (target.type === "text") {
    choices.set("書体・組版・文字装飾", (l) => {
      const r = (l.rich ??= defaults()),
        s = source.rich ?? defaults();
      Object.assign(
        r,
        style.parse(
          Object.fromEntries(
            Object.keys(style.shape).map((k) => [k, s[k as keyof typeof s]]),
          ),
        ),
      );
      if (!source.rich) r.ja = r.latin = source.font;
      l.font = source.font;
      l.fontSize = source.fontSize;
    });
  }
  if (target.type === "image")
    choices.set("画像加工", (l) => {
      (l.photo ??= photo()).fx = structuredClone((source.photo ?? photo()).fx);
    });
  if (source.effect && target.effect)
    choices.set("効果配色", (l) => {
      l.effect!.colors = [...source.effect!.colors];
      l.effect!.palette = source.effect!.palette;
    });
  return choices;
}
export function Appearance({ a, l }: { a: Studio; l: Layer }) {
  const [open, show] = useState(false);
  const source =
    a.appearance?.project === a.p.id ? a.appearance.layer : undefined;
  const options = source
    ? compatible(source, l)
    : new Map<string, (l: Layer) => void>();
  return (
    <details open={open} onToggle={(e) => show(e.currentTarget.open)}>
      <summary>設定のみコピー・貼り付け</summary>
      <button
        onClick={() => {
          const layer = structuredClone(l);
          if (l.binding === "linked") layer.fill = a.p.theme.ink;
          a.appearance = { project: a.p.id, layer };
          a.notify();
        }}
      >
        設定をコピー
      </button>
      {source && (
        <form
          key={source.id}
          onSubmit={(e) => {
            e.preventDefault();
            const keys = new FormData(e.currentTarget)
              .getAll("part")
              .map(String);
            if (!keys.length) return;
            a.edit((s) => {
              const t = selected(s)[0];
              if (t?.id === l.id && !t.locked)
                for (const k of keys) options.get(k)?.(t);
            });
          }}
        >
          <p>
            コピー元　{source.name}
            。位置・本文・素材参照は維持します。塗り色は固定色になります。
          </p>
          {[...options.keys()].map((k) => (
            <label key={k}>
              <input type="checkbox" name="part" value={k} />
              {k}
            </label>
          ))}
          <button disabled={source.id === l.id}>選んだ設定を貼り付け</button>
        </form>
      )}
    </details>
  );
}
