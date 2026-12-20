import type { Studio } from "../studio";
import { compare } from "./Compare";
import { useEffect, useState } from "react";
import {
  catalog,
  bring,
  ensure,
  available,
  covered,
  status,
  family,
  type Face,
} from "./fonts";
import type { Rich } from "./settings";
const key = "story-showcase-studio:" + import.meta.env.MODE + ":v9:";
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
  a,
  r,
  set,
  fail,
}: {
  a: Studio;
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
    if (!a.typeTrial) void ensure(chosen);
  }, [chosen]);
  const [importing, importingSet] = useState(false);
  const [target, aim] = useState("自動");
  const face = catalog.find((f) => f.id === chosen);
  function remember(k: string, ids: string[]) {
    try {
      localStorage.setItem(key + k, JSON.stringify(ids));
    } catch {
      fail("お気に入り・履歴を保存できません");
    }
  }
  function show(id: string, ja?: boolean) {
    select(id);
    const f = catalog.find((v) => v.id === id);
    if (!f) return;
    const japanese =
      ja ?? (target === "自動" ? f.lang !== "en" : target === "日本語");
    compare(
      a,
      "face-" + id,
      (japanese ? "日本語 · " : "欧文 · ") + f.name,
      { rich: { ...r, ...(japanese ? { ja: id } : { latin: id }) } },
      () => {
        const ids = [id, ...history.filter((x) => x !== id)].slice(0, 12);
        recent(ids);
        remember("recent", ids);
      },
      id,
    );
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
      <FontSelect
        label="日本語書体"
        value={r.ja}
        set={(id) => show(id, true)}
      />
      <FontSelect
        label="欧文書体"
        value={r.latin}
        set={(id) => show(id, false)}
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
      <label>
        一覧で試す対象
        <select value={target} onChange={(e) => aim(e.target.value)}>
          <option>自動</option>
          <option>日本語</option>
          <option>欧文</option>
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
              aria-pressed={a.typeTrial?.key === "face-" + f.id}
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
            {face.name} · {face.category} · {weights(face)} ·{" "}
            {available(face.id)
              ? "使用可能"
              : status.get(face.id)?.includes("失敗")
                ? "失敗・代替表示"
                : status.has(face.id)
                  ? "確認中"
                  : "未取得"}
          </strong>
          <div
            className="specimen"
            style={{ fontFamily: family(chosen), fontWeight: r.weight }}
          >
            {sample}
          </div>
          {available(chosen) && !covered(chosen, sample) && (
            <small>見本に未収録の文字があり、代替字形を含みます。</small>
          )}
          {status.has(chosen) && <p role="alert">{status.get(chosen)}</p>}
          <div className="typeGrid">
            <button disabled={importing} onClick={() => show(chosen, true)}>
              日本語で試す
            </button>
            <button disabled={importing} onClick={() => show(chosen, false)}>
              欧文で試す
            </button>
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
        disabled={importing}
        aria-label="フォント追加"
        accept=".ttf,.otf,.woff,.woff2"
        onChange={(e) => {
          const f = e.target.files?.[0];
          e.target.value = "";
          if (f) {
            importingSet(true);
            void bring(f)
              .then((v) => {
                choose("持ち込み");
                filter("");
                show(v.id);
              })
              .catch(fail)
              .finally(() => importingSet(false));
          }
        }}
      />
      {importing && <p role="status">書体を確認しています…</p>}
      <button
        onClick={() => set({ ja: "serif", latin: "sans-serif", weight: 400 })}
      >
        書体を初期化
      </button>
    </>
  );
}
