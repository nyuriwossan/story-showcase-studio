import { useEffect, useState } from "react";
import {
  snapshot,
  write,
  backup,
  splitBackup,
  inspectParts,
  apply,
  inspect,
  cleanup,
  preferences,
  prefKey,
  type Entry,
  type Info,
} from "./vault";
import { hydrate, restore, persist, type Library } from "./storage";
import {
  identity,
  now,
  uid,
  initialState,
  current,
  find,
  roots,
  used,
  type Project,
  type Version,
} from "./model";
import { clonePage, cloneBlock, insert, normalize } from "./commands";
import { applyTheme, arrange } from "./design/engine";
import { clearStandardCache } from "./type/fonts";
import { download } from "../io";
import { Picture, type Props } from "./Desk";
const kinds = [
  "画像",
  "フォント",
  "配色",
  "エフェクト",
  "エフェクトセット",
  "装飾",
  "装飾セット",
  "文字スタイル",
  "画像加工",
  "レイヤー",
  "グループ",
  "ブロック",
  "レイアウト",
  "ページ",
  "テーマ",
  "作品構成",
];
const empty: Info = { tags: "", folder: "", fav: false, trash: false };
function merge(p: Project, src: Project) {
  for (const k of ["assets", "art", "fonts"] as const)
    for (const item of src[k] ?? []) {
      if (!p[k]?.some((x) => x.id === item.id)) {
        if (k === "assets") p.assets.push(item as Project["assets"][number]);
        else (p[k] ??= []).push(item as { id: string; name: string });
      }
    }
  p.particles = [
    ...new Set([...(p.particles ?? []), ...(src.particles ?? [])]),
  ];
}
export function Home({
  a,
  tab,
  ids,
  close,
}: Props & { tab: string; ids: string[] }) {
  const [data, D] = useState<Awaited<ReturnType<typeof snapshot>>["data"]>(),
    [msg, M] = useState(""),
    [query, Q] = useState(""),
    [trash, T] = useState(false),
    [fav, F] = useState(false),
    [name, N] = useState(""),
    [kind, K] = useState(kinds[0]),
    [link, L] = useState(false),
    [preview, P] = useState<{ v: Version; lib: Library }>(),
    [input, I] = useState<Awaited<ReturnType<typeof inspect>>>(),
    [parts, partsSet] = useState<Blob[]>([]),
    [mode, R] = useState("別作品"),
    [size, S] = useState(""),
    [busy, B] = useState(false);
  const id = a.p.id;
  async function refresh() {
    const { data } = await snapshot();
    D(data);
    const refs = new Map(
      [
        ...data.works,
        ...data.manual,
        ...data.vault.map(([, entry]) => entry.v),
      ].flatMap((v) =>
        v.snapshot.assets.map((x) => [x.hash, x.bytes] as const),
      ),
    );
    const detail =
      "参照画像 " +
      refs.size +
      " 点 " +
      ([...refs.values()].reduce((n, k) => n + k, 0) / 1e6).toFixed(2) +
      " MB、作品・版・登録情報 " +
      (new Blob([JSON.stringify(data)]).size / 1e6).toFixed(2) +
      " MB（概算）";

    const e = await navigator.storage?.estimate?.();
    S(
      Math.round((e?.usage ?? 0) / 1e6) +
        " / " +
        Math.round((e?.quota ?? 0) / 1e6) +
        " MB（同一サイト推定） · " +
        detail,
    );
  }
  async function run(action: () => Promise<unknown>) {
    B(true);
    M("処理中…");
    try {
      if (a.dirty) await a.save();
      if (a.error) throw Error(a.error);
      await action();
      await refresh();
      M("完了");
    } catch (e) {
      M(String(e));
    } finally {
      B(false);
    }
  }
  useEffect(() => {
    run(refresh);
  }, []);
  function info(key: string, patch: Partial<Info>) {
    run(() =>
      write((tx) =>
        tx
          .objectStore("meta")
          .put(
            { ...empty, ...data?.info.find(([k]) => key === k)?.[1], ...patch },
            "info:" + key,
          ),
      ),
    );
  }
  async function open(v: Version, copy = false) {
    if (
      await a.change(async () => {
        if (!copy) return restore(v.projectId);
        const { project, lib } = await hydrate(v.snapshot);
        Object.assign(project, identity());
        project.name = project.name.slice(0, 160) + "（復元）";
        return { session: initialState(project), lib, revision: 0 };
      })
    )
      close();
    else throw Error(a.warning);
  }
  function put(key: string, e: Entry) {
    return write((tx) => tx.objectStore("vault").put(e, key));
  }
  async function useItem(e: Entry) {
    const v = e.linked
      ? ((await snapshot()).data.works.find((v) => v.projectId === e.linked) ??
        e.v)
      : e.v;
    let { project, lib } = await hydrate(v.snapshot);
    let pg = project.pages.find((q) => q.id === e.v.pageId);
    if (e.linked && (!pg || (e.layer && !find(pg, e.layer)))) {
      if (!confirm("連動元が変更されました。登録時の内容を使用しますか"))
        return;
      const saved = await hydrate(e.v.snapshot);
      project = saved.project;
      lib = saved.lib;
      pg = project.pages.find((q) => q.id === e.v.pageId);
    }
    if (!pg) throw Error("連動元のページがありません");
    const src = find(pg, e.layer ?? "");
    for (const [k, m] of lib) a.lib.set(k, m);
    const before = a.s;
    a.edit((s) => {
      const p = s.project,
        q = current(s),
        dst = find(q, s.selection[0]);
      merge(p, project);
      switch (e.kind) {
        case "作品構成":
          p.pages.push(...project.pages.map(clonePage));
          break;
        case "ページ":
          p.pages.push(clonePage(pg));
          break;
        case "テーマ":
          if (pg.design) applyTheme(q, pg.design);
          else throw Error("テーマのあるページを選択してください");
          break;
        case "レイアウト":
          if (pg.grid) arrange(q, pg.grid);
          else throw Error("配置なし");
          break;
        case "ブロック": {
          const b = pg.blocks.find((t) => t.id === e.v.scope) ?? pg.blocks[0];
          if (!b) throw Error("ブロックなし");
          const copy = cloneBlock(b);
          q.blocks.push(copy);
          q.order.push(copy.id);
          break;
        }
        case "配色":
          p.theme = {
            ...p.theme,
            ink: project.theme.ink,
            background: project.theme.background,
          };
          q.background = pg.background;
          q.linked = pg.linked;
          break;
        case "エフェクトセット":
          p.sets = [...(p.sets ?? []), ...(project.sets ?? [])];
          break;
        case "装飾セット":
          p.decorSets = [...(p.decorSets ?? []), ...(project.decorSets ?? [])];
          break;
        case "フォント":
        case "文字スタイル":
          if (!dst?.rich || !src?.rich || dst.locked)
            throw Error("文字を選択してください");
          if (e.kind === "フォント")
            Object.assign(dst.rich, { ja: src.rich.ja, latin: src.rich.latin });
          else {
            const { runs, rubies, tcy } = dst.rich;
            dst.rich = { ...src.rich, runs, rubies, tcy };
            dst.fill = src.fill;
            dst.fontSize = src.fontSize;
          }
          break;
        case "画像加工":
          if (!src?.photo || !dst?.photo || dst.locked)
            throw Error("画像を選択してください");
          dst.photo.fx = structuredClone(src.photo.fx);
          break;
        default: {
          if (!src) throw Error("素材がありません");
          const copy = roots(clonePage(pg))[roots(pg).indexOf(src)];
          delete copy.slot;
          insert(s, copy);
        }
      }
    });
    if (a.s === before)
      throw Error(a.warning || "適用先・登録内容を確認してください");
  }
  const entries =
    data?.vault.filter(([, e]) =>
      tab === "素材"
        ? kinds.includes(e.kind)
        : !kinds.includes(e.kind) && e.v.projectId === id,
    ) ?? [];
  return (
    <>
      <p role="status">{msg}</p>
      <fieldset disabled={busy}>
        {tab !== "バックアップ" && (
          <>
            <input
              type="search"
              aria-label="検索"
              placeholder="名前・タグ・フォルダ・メモ"
              onChange={(e) => Q(e.target.value)}
            />
            <label>
              <input type="checkbox" onChange={() => F(!fav)} />
              お気に入りのみ
            </label>
            <input
              placeholder="保存名"
              value={name}
              maxLength={100}
              onChange={(e) => N(e.target.value)}
            />
            {tab === "素材" && (
              <>
                <select value={kind} onChange={(e) => K(e.target.value)}>
                  {kinds.map((k) => (
                    <option key={k}>{k}</option>
                  ))}
                </select>
                <label>
                  <input type="checkbox" onChange={() => L(!link)} />
                  使用時に元作品の最新版を参照
                </label>
                <p>
                  現在のページ・選択を登録。適用後は独立します。持込書体は別途再導入してください。
                </p>
              </>
            )}
            <button
              className="primary"
              onClick={() =>
                run(async () => {
                  await a.save();
                  if (a.error) throw Error(a.error);
                  const v = (await snapshot()).data.works.find(
                    (v) => v.projectId === id,
                  )!;
                  const type = tab === "素材" ? kind : "手動";
                  if (
                    (type === "テーマ" && !a.page.design) ||
                    (type === "レイアウト" && !a.page.grid) ||
                    (type === "ブロック" && !a.page.blocks.length) ||
                    (type === "装飾セット" && !a.p.decorSets?.length) ||
                    (type === "エフェクトセット" && !a.p.sets?.length)
                  )
                    throw Error("対応するデータを作成・選択してください");
                  const expected: Record<string, string> = {
                    画像: "image",
                    画像加工: "image",
                    文字スタイル: "text",
                    フォント: "text",
                    グループ: "group",
                    エフェクト: "effect",
                    装飾: "decoration",
                  };
                  if (
                    (expected[type] && a.single?.type !== expected[type]) ||
                    (type === "レイヤー" && !a.single)
                  )
                    throw Error("対応するレイヤーを1つ選択してください");
                  await put(uid(), {
                    kind: type,
                    v,
                    name: name || a.page.name,
                    date: now(),
                    layer: a.single?.id,
                    linked: link ? id : undefined,
                  });
                })
              }
            >
              {tab === "素材" ? "素材登録" : "名前付き保存版を作成"}
            </button>
          </>
        )}
        {tab === "ホーム" && (
          <>
            <button onClick={() => T(!trash)}>
              {trash ? "作品一覧へ" : "ゴミ箱"}
            </button>
            {data?.works.map((v) => {
              const key = v.projectId,
                t = data.info.find(([k]) => key === k)?.[1] ?? empty;
              if (
                t.trash !== trash ||
                (fav && !t.fav) ||
                ![v.snapshot.name, t.folder, t.tags].join(" ").includes(query)
              )
                return null;
              return (
                <article key={key}>
                  <strong>
                    {v.snapshot.name} {key === id ? "· 編集中" : ""}
                  </strong>
                  <p>
                    {t.folder}　{t.tags}
                  </p>
                  {trash ? (
                    <>
                      <button onClick={() => info(key, { trash: false })}>
                        復元
                      </button>
                      <button
                        disabled={data.vault.some(
                          ([, e]) => e.v.projectId === key && e.kind !== "自動",
                        )}
                        onClick={() =>
                          confirm(
                            "作品と手動保存・自動版を完全削除します。名前付き版や登録素材がある作品は保護されます。",
                          ) &&
                          run(() =>
                            write((tx) => {
                              const store = tx.objectStore("vault"),
                                r = store.getAllKeys(),
                                rows = store.getAll();
                              rows.onsuccess = () => {
                                for (const [i, e] of rows.result.entries())
                                  if (e.v.projectId === key) {
                                    if (e.kind !== "自動") {
                                      tx.abort();
                                      return;
                                    }
                                    store.delete(r.result[i]);
                                  }
                                tx.objectStore("works").delete(key);
                                tx.objectStore("manual").delete(key);
                                tx.objectStore("meta").delete("info:" + key);
                              };
                            }),
                          )
                        }
                      >
                        完全削除
                      </button>
                      {data.vault.some(
                        ([, e]) => e.v.projectId === key && e.kind !== "自動",
                      ) && <p>名前付き版・置換前版・登録素材を保護中</p>}
                    </>
                  ) : (
                    <>
                      <button onClick={() => run(() => open(v))}>開く</button>
                      <button onClick={() => run(() => open(v, true))}>
                        複製
                      </button>
                      <button onClick={() => info(key, { fav: !t.fav })}>
                        {t.fav ? "★" : "☆"}
                      </button>
                      {(["tags", "folder"] as const).map((k, i) => (
                        <button
                          key={k}
                          onClick={() => {
                            const value = prompt("入力", t[k]);
                            if (value !== null)
                              info(key, { [k]: value.slice(0, 200) });
                          }}
                        >
                          {i ? "フォルダ" : "タグ"}
                        </button>
                      ))}
                      {key !== id && (
                        <>
                          <button onClick={() => info(key, { trash: true })}>
                            ゴミ箱へ
                          </button>
                          <button
                            disabled={!ids.length}
                            onClick={() =>
                              run(async () => {
                                const dest = await restore(key);
                                if (!dest) return;
                                const p = dest.session.project;
                                merge(p, a.p);
                                p.pages.push(
                                  ...a.p.pages
                                    .filter((t) => ids.includes(t.id))
                                    .map(clonePage),
                                );
                                p.assets = p.assets.filter((t) =>
                                  used(p).has(t.id),
                                );
                                normalize(dest.session);
                                await persist(
                                  dest.session,
                                  new Map([...dest.lib, ...a.lib]),
                                  dest.revision,
                                  false,
                                  false,
                                );
                              })
                            }
                          >
                            選択ページをここへコピー
                          </button>
                        </>
                      )}
                    </>
                  )}
                </article>
              );
            })}
            <h3>現在の作品の保存版</h3>
          </>
        )}
        {tab !== "バックアップ" &&
          entries
            .filter(
              ([, e]) =>
                (!fav || e.fav) &&
                [e.kind, e.name, e.note, e.tags].join(" ").includes(query),
            )
            .map(([key, e]) => (
              <article key={key}>
                <strong>
                  {e.kind} · {e.name}
                </strong>
                <p>
                  {e.tags}　{e.note}　{e.linked ? "連動" : "独立"}　{e.date}
                </p>
                {!!e.history?.length && (
                  <details>
                    <summary>使用履歴 {e.history.length} 件</summary>
                    {e.history.map((t) => (
                      <p key={t}>{t}</p>
                    ))}
                  </details>
                )}
                <button
                  onClick={() =>
                    run(async () =>
                      P({ v: e.v, lib: (await hydrate(e.v.snapshot)).lib }),
                    )
                  }
                >
                  過去版プレビュー
                </button>
                {tab === "素材" ? (
                  <>
                    <button
                      onClick={() =>
                        run(async () => {
                          await useItem(e);
                          await put(key, {
                            ...e,
                            date: now(),
                            history: [now(), ...(e.history ?? [])],
                          });
                        })
                      }
                    >
                      適用
                    </button>
                    <button
                      onClick={() => run(() => put(key, { ...e, fav: !e.fav }))}
                    >
                      {e.fav ? "★" : "☆"}
                    </button>
                    <button
                      onClick={() =>
                        run(() =>
                          put(key, {
                            ...e,
                            tags: (prompt("タグ", e.tags) ?? e.tags)?.slice(
                              0,
                              200,
                            ),
                            note: (prompt("メモ", e.note) ?? e.note)?.slice(
                              0,
                              500,
                            ),
                          }),
                        )
                      }
                    >
                      タグ・メモ
                    </button>
                    <button
                      onClick={() =>
                        confirm("登録素材を削除しますか") &&
                        run(() =>
                          write((tx) => tx.objectStore("vault").delete(key)),
                        )
                      }
                    >
                      素材削除
                    </button>
                  </>
                ) : (
                  <button onClick={() => run(() => open(e.v, true))}>
                    別作品として復元
                  </button>
                )}
              </article>
            ))}
        {preview && (
          <Picture
            a={{ ...a, lib: preview.lib } as typeof a}
            p={preview.v.snapshot}
            q={preview.v.snapshot.pages.find((t) => t.id === preview.v.pageId)!}
          />
        )}
        {tab === "バックアップ" && (
          <>
            <p>
              容量が逼迫したら端末外に退避してください。{size} · 最終生成{" "}
              {localStorage.getItem(prefKey("backup")) ?? "未作成"}
            </p>
            <p>
              サイトデータの消去で作品を失うことがあります。原本を含むため、同梱許諾を確認してください。持込書体本体は除外。移行後に「フォント追加」で同じ原本を選んでください。
            </p>
            <button
              className="primary"
              onClick={() =>
                run(async () => {
                  const b = await backup();
                  download(b, "studio-9.zip");
                  localStorage.setItem(prefKey("backup"), now());
                })
              }
            >
              全データZIP
            </button>
            <button
              onClick={() =>
                run(async () => {
                  partsSet([]);
                  partsSet(await splitBackup());
                })
              }
            >
              分割バックアップ
            </button>
            {parts.length > 0 && (
              <>
                <p>
                  全{parts.length}
                  個を保存してください。複数の控えを混ぜず、同じフォルダーへまとめます。
                </p>
                {parts.map((b, i) => (
                  <button
                    key={i}
                    onClick={() =>
                      download(
                        b,
                        "studio9-" + (i + 1) + "-of-" + parts.length + ".sss9",
                      )
                    }
                  >
                    分割 {i + 1} / {parts.length} を保存（
                    {(b.size / 1e6).toFixed(2)} MB）
                  </button>
                ))}
                <button onClick={() => partsSet([])}>分割一覧を閉じる</button>
              </>
            )}
            <button
              onClick={() =>
                confirm(
                  "どの作品・版・素材からも参照されない画像を整理しますか",
                ) && run(cleanup)
              }
            >
              未使用画像整理
            </button>
            <button
              onClick={() =>
                confirm(
                  "再取得できる標準書体のキャッシュを整理しますか。オフラインでは再取得できません",
                ) && run(clearStandardCache)
              }
            >
              標準書体キャッシュ整理
            </button>
            <label>
              <input
                type="checkbox"
                defaultChecked={localStorage.getItem(prefKey("mute")) !== "1"}
                onChange={(e) =>
                  localStorage.setItem(
                    prefKey("mute"),
                    e.target.checked ? "0" : "1",
                  )
                }
              />
              起動時にバックアップを案内
            </label>
            <button
              onClick={async () =>
                alert(
                  (await navigator.storage?.persist?.())
                    ? "永続化済み"
                    : "永続化できません",
                )
              }
            >
              永続化を要求
            </button>
            <h3>端末移行</h3>
            <p>
              全データZIPを1個、または分割した .sss9
              を全て同時に選択。順番は自動で整え、完全な組だけ復元します。
            </p>
            <input
              type="file"
              multiple
              aria-label="全データZIPまたは分割の全ファイル"
              onChange={(e) => {
                I(undefined);
                const files = Array.from(e.target.files ?? []);
                e.target.value = "";
                if (files.length)
                  run(async () =>
                    I(
                      files.length === 1
                        ? await inspect(files[0])
                        : await inspectParts(files),
                    ),
                  );
              }}
            />
            {input && (
              <>
                <p>
                  同じ原本で再導入する持込書体　
                  {input.data.fonts.map((x) => x.name).join("、") || "なし"}
                </p>
                <p>
                  検査済み {input.data.works.length} 作品 · ID競合{" "}
                  {
                    input.data.works.filter((v) =>
                      data?.works.some((t) => t.projectId === v.projectId),
                    ).length
                  }
                </p>
                <select value={mode} onChange={(e) => R(e.target.value)}>
                  {["別作品", "改名追加", "置換"].map((x) => (
                    <option key={x}>{x}</option>
                  ))}
                </select>
                {mode === "改名追加" && (
                  <input
                    placeholder="接頭辞"
                    value={name}
                    onChange={(e) => N(e.target.value)}
                  />
                )}
                <button
                  onClick={() =>
                    confirm(mode + "で適用しますか") &&
                    run(async () => {
                      await apply(input, mode, name, id);
                      I(undefined);
                    })
                  }
                >
                  復元を実行
                </button>
                <button onClick={() => I(undefined)}>キャンセル</button>
              </>
            )}
            <button
              onClick={() =>
                run(async () => {
                  const prefs = await preferences();
                  if (!prefs) throw Error("移行設定なし");
                  if (
                    confirm(
                      "端末の表示設定・お気に入りを移行設定に変更しますか",
                    )
                  ) {
                    const before = prefs.map(
                      ([k]) =>
                        [prefKey(k), localStorage.getItem(prefKey(k))] as const,
                    );
                    try {
                      for (const [k, v] of prefs)
                        localStorage.setItem(prefKey(k), v);
                    } catch (e) {
                      for (const [k] of before) localStorage.removeItem(k);
                      for (const [k, v] of before)
                        if (v !== null) localStorage.setItem(k, v);
                      throw e;
                    }
                  }
                })
              }
            >
              移行設定を反映（再読込後）
            </button>
          </>
        )}
      </fieldset>
    </>
  );
}
