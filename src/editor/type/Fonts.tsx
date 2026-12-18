import { useEffect, useState } from "react";
import { catalog, bring, ensure, status, family, type Face } from "./fonts";
import type { Rich } from "./settings";
const key = "story-showcase-studio:" + import.meta.env.MODE + ":v6b:";
function read(k: string): string[] {
  try {
    return JSON.parse(localStorage.getItem(key + k) ?? "[]");
  } catch {
    return [];
  }
}
export function FontSelect({
  label,
  value,
  set,
  none = false,
}: {
  label: string;
  value: string;
  set: (value: string) => void;
  none?: boolean;
}) {
  return (
    <label>
      {label}
      <select
        aria-label={label}
        value={value}
        onChange={(e) => set(e.target.value)}
      >
        {none && <option value="">変更しない</option>}
        {value && !catalog.some((c) => c.id === value) && (
          <option value={value}>未導入 {value.slice(0, 13)}</option>
        )}
        {catalog.map((c) => (
          <option key={c.id} value={c.id}>
            {c.name}
          </option>
        ))}
      </select>
    </label>
  );
}
export function Fonts({
  r,
  set,
  fail,
}: {
  r: Rich;
  set: (v: Partial<Rich>) => void;
  fail: (e: unknown) => void;
}) {
  const [favorites, fav] = useState(() => read("favorites")),
    [history, recent] = useState(() => read("recent"));
  const [query, filter] = useState(""),
    [cat, choose] = useState("すべて"),
    [sample, preview] = useState("星降る湖の夜  Moonlight"),
    [chosen, select] = useState(r.ja);
  useEffect(() => {
    void ensure(chosen);
  }, [chosen]);
  const face = catalog.find((f) => f.id === chosen);
  function remember(k: string, ids: string[]) {
    try {
      localStorage.setItem(key + k, JSON.stringify(ids));
    } catch {
      fail("お気に入り・履歴を保存できません");
    }
  }
  function use(id: string, ja: boolean) {
    set(ja ? { ja: id } : { latin: id });
    show(id);
    const ids = [id, ...history.filter((x) => x !== id)].slice(0, 12);
    recent(ids);
    remember("recent", ids);
  }
  function show(id: string) {
    select(id);
    void ensure(id, true);
  }
  const list =
    cat === "最近"
      ? history.flatMap((id) => catalog.filter((f) => f.id === id))
      : catalog.filter(
          (f) =>
            cat === "すべて" ||
            cat === f.category ||
            (cat === "お気に入り" && favorites.includes(f.id)),
        );
  const weights = (f: Face) =>
    f.category === "端末"
      ? "端末依存"
      : f.min === f.max
        ? String(f.min)
        : f.min + "〜" + f.max;
  return (
    <>
      <FontSelect label="日本語書体" value={r.ja} set={(id) => use(id, true)} />
      <FontSelect
        label="欧文書体"
        value={r.latin}
        set={(id) => use(id, false)}
      />
      <label>
        書体を検索
        <input
          type="search"
          value={query}
          onChange={(e) => filter(e.target.value)}
        />
      </label>
      <label>
        分類
        <select value={cat} onChange={(e) => choose(e.target.value)}>
          {[
            "すべて",
            "お気に入り",
            "最近",
            ...new Set(catalog.map((f) => f.category)),
          ].map((c) => (
            <option key={c}>{c}</option>
          ))}
        </select>
      </label>
      <div className="fontList">
        {list
          .filter((f) =>
            (f.name + f.category).toLowerCase().includes(query.toLowerCase()),
          )
          .map((f) => (
            <button
              key={f.id}
              aria-pressed={chosen === f.id}
              onClick={() => show(f.id)}
            >
              {f.name} · {weights(f)}
            </button>
          ))}
      </div>
      <label>
        見本文字
        <input value={sample} onChange={(e) => preview(e.target.value)} />
      </label>
      {face?.category === "端末" && (
        <small>
          端末書体はOSが選択します。収録文字やウェイトを厳密に照合するには搭載・持ち込み書体を選んでください。
        </small>
      )}
      {face && (
        <>
          <strong>
            {face.name} · {face.category} · {weights(face)}
          </strong>
          <div
            className="specimen"
            style={{ fontFamily: family(chosen), fontWeight: r.weight }}
          >
            {sample}
          </div>
          {status.has(chosen) && <p role="alert">{status.get(chosen)}</p>}
          <div className="typeGrid">
            <button onClick={() => use(chosen, true)}>日本語に適用</button>
            <button onClick={() => use(chosen, false)}>欧文に適用</button>
            <button
              onClick={() => {
                const ids = favorites.includes(chosen)
                  ? favorites.filter((x) => x !== chosen)
                  : [...favorites, chosen];
                fav(ids);
                remember("favorites", ids);
              }}
            >
              {favorites.includes(chosen) ? "★ 登録解除" : "☆ お気に入り"}
            </button>
            {face.category === "持ち込み" ? (
              <small>{face.rights}</small>
            ) : (
              face.category !== "端末" && (
                <a
                  target="_blank"
                  rel="noreferrer"
                  href={import.meta.env.BASE_URL + "fonts/" + chosen + ".txt"}
                >
                  著作権・OFL ↗
                </a>
              )
            )}
          </div>
        </>
      )}
      <p>
        利用許諾のある書体だけを追加してください。端末内に保存し、作品ZIPには同梱しません。
      </p>
      <input
        type="file"
        aria-label="フォント追加"
        accept=".ttf,.otf,.woff,.woff2"
        onChange={(e) => {
          const f = e.target.files?.[0];
          e.target.value = "";
          if (f)
            void bring(f)
              .then((v) => {
                choose("持ち込み");
                filter("");
                show(v.id);
              })
              .catch(fail);
        }}
      />
      <button
        onClick={() => set({ ja: "serif", latin: "sans-serif", weight: 400 })}
      >
        書体を初期化
      </button>
    </>
  );
}
