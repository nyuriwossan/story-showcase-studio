import { fillVacancy, unpark } from "./design/engine";
import { missingLinks, detachMissing } from "./decor/link";
import { rememberFaces } from "./type/fonts";
import { roots, descendants } from "./model";
import { defaults as defaultsText } from "./type/settings";
import {
  clonePage,
  drop,
  duplicate,
  editable,
  focus,
  group,
  insert,
  normalize,
  selected,
  ungroup,
} from "./commands";
import {
  blank,
  blankPage,
  blockHeight,
  current,
  find,
  initialState,
  layout,
  makeLayer,
  now,
  parent,
  scopeOf,
  used,
  verifyProject,
  type Session,
  type Values,
} from "./model";
import { persist, prepare, restore, importWork, type Library } from "./storage";
import { defaults, type Photo, type Quality } from "./photo/settings";
import type { Layer, Asset } from "./model";
export type Loaded = { session: Session; lib: Library; revision: number };
type Edit = (s: Session) => void;
const message = (e: unknown) => (e instanceof Error ? e.message : String(e));
export class Studio {
  appearance?: { project: string; layer: Layer };
  warningLayer = "";
  jumpTo(page: string, target?: string) {
    this.navigate(page);
    if (target) {
      const owner = roots(this.page).find((r) =>
        descendants([r]).some((l) => l.id === target),
      );
      if (!owner) return this.fail("対象が変わりました。再確認してください");
      this.select(owner.id, false);
      this.warningLayer = target;
      this.notify();
    }
    window.dispatchEvent(new Event("sss-inspect"));
  }
  direct = false;
  typeTrial: import("./type/Compare").TypeTrial | null = null;
  trial: import("./Trial").Trial | null = null;

  s: Session;
  lib: Library;
  revision: number;
  past: Session[] = [];
  future: Session[] = [];
  private listeners = new Set<() => void>();
  private counter = 0;
  private timer?: number;
  private deadline?: number;
  private saving: Promise<void> = Promise.resolve();
  private merge?: object;
  status = "保存済み";
  error = "";
  warning = "";
  busy = false;
  dirty = false;
  quality: Quality = "自動";
  tool: "frame" | "content" | "mask" | "erase" | "restore" | "polygon" =
    "frame";
  range: {
    id: string;
    key: "hole" | "region";
    whole?: boolean;
    mask?: {
      mode: import("./fx/layout").Mask["mode"];
      index: number;
      box: boolean;
    };
  } | null = null;
  brushSize = 8;
  get toolMode() {
    return this.single?.type === "image" &&
      this.single.visible &&
      !this.single.locked
      ? this.tool
      : "frame";
  }
  setTool(t: Studio["tool"]) {
    this.tool = t;
    this.notify();
  }
  photo = (action: (ph: Photo, l: Layer, s: Session) => void, token?: object) =>
    this.edit((s) => {
      const l = editable(s)[0];
      if (l?.type !== "image") return;
      l.photo ??= defaults();
      action(l.photo, l, s);
      l.updatedAt = now();
    }, token);
  multi = false;
  snap = true;
  constructor(data: Loaded) {
    this.s = data.session;
    this.lib = data.lib;
    this.revision = data.revision;
    if (!this.revision) this.status = "未保存";
  }
  subscribe = (fn: () => void) => {
    this.listeners.add(fn);
    return () => {
      this.listeners.delete(fn);
    };
  };
  snapshot = () => this.counter;
  notify = () => {
    if (
      this.range &&
      (this.range.id !== this.single?.id ||
        this.single?.locked ||
        !this.single?.visible)
    )
      this.range = null;
    if (this.typeTrial?.base !== this.s) this.typeTrial = null;
    if (this.trial?.base !== this.s) this.trial = null;
    this.counter++;
    this.listeners.forEach((l) => l());
  };
  fail = (e: unknown) => {
    this.warning = message(e);
    this.notify();
  };
  get p() {
    return this.s.project;
  }
  get page() {
    return current(this.s);
  }
  get chosen() {
    return selected(this.s);
  }
  get single() {
    return this.chosen.length === 1 ? this.chosen[0] : undefined;
  }
  start = () => {
    if (!this.revision) this.schedule();
  };
  schedule() {
    this.dirty = true;
    this.status = "未保存";
    clearTimeout(this.timer);
    this.deadline ??= window.setTimeout(() => this.save(), 2000);
    this.timer = window.setTimeout(() => this.save(), 600);
    this.notify();
  }
  save(manual = false) {
    clearTimeout(this.timer);
    clearTimeout(this.deadline);
    this.deadline = undefined;
    const snap = this.s;
    const task = async () => {
      if (snap.project.id !== this.p.id) return;
      this.status = "保存中…";
      this.notify();
      const v = await persist(snap, this.lib, this.revision, manual);
      this.revision = v.revision;
      this.error = "";
      this.dirty = this.s !== snap;
      this.status = this.dirty
        ? "未保存"
        : manual
          ? "手動保存済み"
          : "保存済み";
      this.notify();
    };
    const pending = this.saving.then(task);
    this.saving = pending.catch((e) => {
      this.error = "保存失敗　" + message(e) + "　作品ZIPで退避できます。";
      this.status = "保存失敗";
      this.dirty = true;
      this.notify();
    });
    return this.saving;
  }
  async change(loader: () => Promise<Loaded | null>) {
    if (this.busy) return false;
    this.busy = true;
    this.notify();
    try {
      if (this.dirty) await this.save();
      else await this.saving;
      const data = await loader();
      if (!data) throw Error("保存した作品がありません");
      if (this.error)
        throw Error(
          "現在の作品の保存に失敗しました。まずZIPを出力してください",
        );
      if (
        data.session.project.id === this.p.id &&
        data.revision !== this.revision
      )
        throw Error("別のタブで更新されました。開き直してください");
      // Commit the complete new work (including imported media) before switching
      // the editor. On failure the previous session and undo history remain live.
      const version = await persist(data.session, data.lib, data.revision);
      this.s = data.session;
      this.lib = data.lib;
      this.revision = version.revision;
      this.multi = false;
      this.tool = "frame";
      this.past = [];
      this.future = [];
      this.warning = "";
      this.merge = undefined;
      this.status = "保存済み";
      this.dirty = false;
      return true;
    } catch (e) {
      this.fail(e);
      return false;
    } finally {
      this.busy = false;
      this.notify();
    }
  }
  open = (key: string, manual = false) =>
    this.change(() => restore(key, manual));
  create = (width = 800, height = 1120, file?: File) =>
    this.change(async () => {
      const project = blank(),
        page = project.pages[0],
        session = initialState(project),
        lib: Library = new Map();
      if (file) {
        const media = await prepare(file, file.name);
        const a = media.asset;
        width = a.width;
        height = a.height;
        if (Math.min(width, height) < 64 || Math.max(width, height) > 8192)
          throw Error(
            "画像原寸での新規作成は各辺64〜8192pxです。通常の追加をお使いください。",
          );
        lib.set(a.id, media);
        project.assets.push(a);
        const layer = makeLayer(
          "image",
          a.name.slice(0, 80),
          { x: width / 2, y: height / 2, w: width, h: height },
          a.id,
        );
        layer.photo = defaults();
        insert(session, layer);
      }
      Object.assign(page, { width, height });
      verifyProject(project);
      return { session, lib, revision: 0 };
    });
  positionImage = (original: boolean) => {
    this.setTool("frame");
    this.photo((ph, l, s) => {
      const page = current(s),
        asset = this.lib.get(l.assetId!)!.asset,
        b = parent(page, l);
      const W = page.width,
        H = b ? blockHeight(b) : layout(page).height;
      const k = original ? 1 : Math.min(W / asset.width, H / asset.height);
      const w = Math.max(1, asset.width * k),
        h = Math.max(1, asset.height * k);
      Object.assign(l, {
        x: original ? Math.round((W - w) / 2) + w / 2 : W / 2,
        y: original ? Math.round((H - h) / 2) + h / 2 : H / 2,
        w,
        h,
        angle: 0,
      });
      ph.content = { ...defaults().content, detail: ph.content.detail };
    });
  };
  import = (f: File) => this.change(() => importWork(f));
  select(k: string, additive = this.multi) {
    if (this.busy) return;
    this.warningLayer = "";
    this.tool = "frame";
    const l = find(this.page, k),
      sel = this.s.selection;
    this.s = {
      ...this.s,
      selection: !l
        ? []
        : additive
          ? sel.includes(k)
            ? sel.filter((x) => x !== k)
            : [...sel, k]
          : [k],
      scope: l ? (parent(this.page, l)?.id ?? null) : this.s.scope,
    };
    this.merge = undefined;
    this.schedule();
  }
  target(k: string | null) {
    if (!this.busy) {
      this.s = { ...this.s, scope: k, selection: [] };
      this.schedule();
    }
  }
  navigate(id: string) {
    if (!this.busy) {
      this.s = { ...this.s };
      focus(this.s, id);
      this.schedule();
    }
  }
  edit = (action: Edit, merge?: object) => {
    if (this.busy) return;
    try {
      const next = structuredClone(this.s);
      action(next);
      const pg = current(next),
        lost = missingLinks(pg);
      if (lost.length) {
        const names = lost.map((v) => v.name).join("、");
        if (
          window.confirm(
            "連動先がなくなります。" +
              names +
              " を現在位置で独立させますか？ キャンセルで削除の確認に進みます。",
          )
        )
          detachMissing(pg, false);
        else if (
          window.confirm(
            "連動装飾も削除しますか？ キャンセルで操作全体を取り消します。",
          )
        )
          detachMissing(pg, true);
        else return;
      }
      normalize(next);
      rememberFaces(next.project, descendants(roots(current(next))));
      const refs = used(next.project);
      next.project.assets = next.project.assets.filter((a) => refs.has(a.id));
      if (JSON.stringify(next.project) === JSON.stringify(this.p)) return;
      const stamp = now();
      next.project.updatedAt = stamp;
      current(next).updatedAt = stamp;
      if (
        next.project.publication.pages.join() !==
        this.p.publication.pages.join()
      )
        next.project.publication.updatedAt = stamp;
      if (
        next.project.theme.ink !== this.p.theme.ink ||
        next.project.theme.background !== this.p.theme.background
      )
        next.project.theme.updatedAt = stamp;
      for (const b of current(next).blocks) {
        if (JSON.stringify(b) !== JSON.stringify(scopeOf(this.page, b.id)))
          b.updatedAt = stamp;
      }
      verifyProject(next.project);
      if (!merge || merge !== this.merge)
        this.past = [...this.past.slice(-39), this.s];
      this.future = [];
      this.merge = merge;
      this.s = next;
      this.warning = "";
      const keep = new Set(
        [this.s, ...this.past].flatMap((s) =>
          s.project.assets.map((a) => a.id),
        ),
      );
      for (const id of this.lib.keys()) if (!keep.has(id)) this.lib.delete(id);
      this.schedule();
    } catch (e) {
      this.fail(e);
    }
  };
  travel = (back: boolean) => {
    if (this.busy) return;
    const prev = (back ? this.past : this.future).pop();
    if (!prev) return;
    (back ? this.future : this.past).push(this.s);
    this.s =
      prev.pageId === this.page.id ? { ...prev, camera: this.s.camera } : prev;
    this.merge = undefined;
    this.warning = "";
    this.schedule();
  };
  patch = (
    props: Partial<Values & { name: string; binding: "linked" | "fixed" }>,
    gesture?: object,
  ) =>
    this.edit((s) => {
      for (const l of editable(s)) {
        if (l.type === "group" && props.w)
          l.h = (l.initial.h * props.w) / l.initial.w;
        else if (l.type === "group" && props.h)
          l.w = (l.initial.w * props.h) / l.initial.h;
        Object.assign(l, props);
        l.updatedAt = now();
      }
    }, gesture);
  toggle = (id: string, key: "locked" | "visible") =>
    this.edit((s) => {
      const l = find(current(s), id)!;
      if (key === "visible" && l.locked) return;
      if (key === "visible" && l.mark?.parked) {
        unpark(l);
        l.visible = false;
      }
      l[key] = !l[key];
      l.updatedAt = now();
    });
  reset = (keys?: (keyof Values)[]) =>
    this.edit((s) => {
      for (const l of editable(s)) {
        if (keys) {
          for (const k of keys) Object.assign(l, { [k]: l.initial[k] });
          if (l.type === "group" && keys.some((k) => k === "w" || k === "h")) {
            l.w = l.initial.w;
            l.h = l.initial.h;
          }
        } else {
          delete l.rich;
          delete l.textScale;
          delete l.mirrorX;
          delete l.mirrorY;
          Object.assign(l, structuredClone(l.initial));
          if (l.type === "image") l.photo = defaults();
          if (l.type === "group") l.isolate = false;
          if (l.type === "shape" || l.type === "background") l.gradient = false;
        }
        if (!keys || keys.includes("fill")) l.binding = "fixed";
        l.updatedAt = now();
      }
    });
  clear = () => {
    if (
      window.confirm(
        "現在のページを初期化しますか？ ブロックと全レイヤーを空にして自動保存します。「元に戻す」で取り消せます。手動保存した版・他ページ・元画像・バックアップは残ります。",
      )
    )
      this.edit((s) => {
        const p = current(s);
        delete p.fixBackground;
        delete p.grid;
        delete p.design;
        delete p.transparent;
        delete p.pins;
        delete p.person;
        Object.assign(p, blankPage(p.name), {
          id: p.id,
          createdAt: p.createdAt,
        });
        s.camera = { x: 0, y: 0, zoom: 1 };
        s.scope = null;
        s.selection = [];
      });
  };
  pageAdd = (copy = false) =>
    this.edit((s) => {
      const p = current(s),
        n = copy
          ? clonePage(p)
          : blankPage(
              "ページ " + (s.project.pages.length + 1),
              p.width,
              p.height,
            );
      s.project.pages.splice(s.project.pages.indexOf(p) + 1, 0, n);
      focus(s, n.id);
    });
  add = (kind: "text" | Values["shape"]) =>
    this.edit((s) => {
      const p = current(s),
        b = scopeOf(p, s.scope),
        h = b ? blockHeight(b) : layout(p).height;
      const label = {
        text: "テキスト",
        ellipse: "楕円",
        rect: "長方形",
        triangle: "三角形",
        line: "直線",
      }[kind];
      const text = kind === "text";
      const w = p.width * (text ? 0.68 : 0.38);
      insert(
        s,
        makeLayer(text ? "text" : "shape", label, {
          x: p.width / 2,
          y: h / 2,
          w,
          h: Math.min(
            h * 0.7,
            text
              ? w * 0.2
              : kind === "line"
                ? Math.max(3, w * 0.025)
                : w * 0.74,
          ),
          ...(text ? { rich: defaultsText() } : {}),
          shape: text ? "rect" : kind,
          fontSize: Math.min(240, Math.max(14, p.width * 0.07)),
          fill: text
            ? p.layers.some((l) => l.type === "image")
              ? "#ffffff"
              : s.project.theme.ink
            : "#edb971",
        }),
      );
    });
  reuse = (a: Asset) => {
    this.tool = "frame";
    this.edit((s) => this.insertImage(s, a, 0));
  };
  private insertImage(s: Session, a: Asset, n: number) {
    const p = current(s),
      b = scopeOf(p, s.scope),
      h = b ? blockHeight(b) : layout(p).height;
    const k = Math.min(1, (p.width * 0.76) / a.width, (h * 0.76) / a.height);
    const l = makeLayer(
      "image",
      a.name.slice(0, 80),
      {
        x:
          Math.round((p.width - a.width * k) / 2 + (n % 6) * p.width * 0.023) +
          (a.width * k) / 2,
        y:
          Math.round((h - a.height * k) / 2 + (n % 6) * h * 0.023) +
          (a.height * k) / 2,
        w: Math.max(1, a.width * k),
        h: Math.max(1, a.height * k),
      },
      a.id,
    );
    l.photo = defaults();
    insert(s, l);
    if (!b) fillVacancy(p, l);
  }
  addImages = async (files: File[], replace?: string) => {
    if (!files.length || this.busy) return;
    const key = this.p.id,
      pg = this.page.id;
    try {
      const items: Awaited<ReturnType<typeof prepare>>[] = [];
      for (const f of files) {
        items.push(await prepare(f, f.name));
      }
      if (this.p.id !== key || this.page.id !== pg || this.busy) return;
      for (const item of items)
        if (!this.lib.has(item.asset.id)) this.lib.set(item.asset.id, item);
      this.tool = "frame";
      this.edit((s) => {
        items.forEach(({ asset: a }, n) => {
          if (!s.project.assets.some((x) => x.id === a.id))
            s.project.assets.push(a);
          if (replace) {
            const l = find(current(s), replace);
            if (!l || l.locked || l.type !== "image")
              throw Error("差し替え対象を確認してください");
            l.assetId = a.id;
            l.updatedAt = now();
          } else this.insertImage(s, a, n);
        });
      });
    } catch (e) {
      this.fail(e);
    }
  };
  shortcut = (e: KeyboardEvent) => {
    if (
      e.isComposing ||
      e.target instanceof HTMLInputElement ||
      e.target instanceof HTMLTextAreaElement ||
      e.target instanceof HTMLSelectElement ||
      document.querySelector("dialog[open]")
    )
      return;
    const cmd = e.ctrlKey || e.metaKey,
      k = e.key.toLowerCase();
    if (cmd && k === "z") this.travel(!e.shiftKey);
    else if (cmd && k === "y") this.travel(false);
    else if (cmd && k === "s") this.save(true);
    else if (cmd && k === "d") this.edit(duplicate);
    else if (cmd && k === "g") this.edit(e.shiftKey ? ungroup : group);
    else if (k === "delete" || k === "backspace") this.edit(drop);
    else if (k === "escape") this.select("");
    else if (k.startsWith("arrow")) {
      const n = e.shiftKey ? 10 : 1;
      this.edit((s) => {
        for (const l of editable(s)) {
          l.x += k === "arrowleft" ? -n : k === "arrowright" ? n : 0;
          l.y += k === "arrowup" ? -n : k === "arrowdown" ? n : 0;
          l.updatedAt = now();
        }
      });
    } else return;
    e.preventDefault();
  };
}
