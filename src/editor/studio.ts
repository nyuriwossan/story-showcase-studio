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
export type Loaded = { session: Session; lib: Library; revision: number };
type Edit = (s: Session) => void;
const message = (e: unknown) => (e instanceof Error ? e.message : String(e));
export class Studio {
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
  create = () =>
    this.change(async () => ({
      session: initialState(blank()),
      lib: new Map(),
      revision: 0,
    }));
  import = (f: File) => this.change(() => importWork(f));
  select(k: string, additive = this.multi) {
    if (this.busy) return;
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
      normalize(next);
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
        } else Object.assign(l, l.initial);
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
  addImage = async (file: File) => {
    const key = this.p.id,
      pg = this.page.id;
    try {
      const item = await prepare(file, file.name);
      if (this.p.id !== key || this.page.id !== pg || this.busy) return;
      const a = item.asset;
      if (!this.lib.has(a.id)) this.lib.set(a.id, item);
      this.edit((s) => {
        if (!s.project.assets.some((x) => x.id === a.id))
          s.project.assets.push(a);
        const p = current(s),
          b = scopeOf(p, s.scope),
          h = b ? blockHeight(b) : layout(p).height;
        const k = Math.min((p.width * 0.76) / a.width, (h * 0.76) / a.height);
        insert(
          s,
          makeLayer(
            "image",
            file.name.slice(0, 80),
            { x: p.width / 2, y: h / 2, w: a.width * k, h: a.height * k },
            a.id,
          ),
        );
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
