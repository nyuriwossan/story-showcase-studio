import { find, type Layer, type Page, type Session } from "../model";
import type { Studio } from "../studio";
import { available, ensure, holdFonts, usage, warnings } from "./fonts";
import { direction, formatOf } from "./transform";
import type { Style } from "./settings";

export type TypeTrial = {
  base: Session;
  page: Page;
  label: string;
  key: string;
  patch: Partial<Layer>;
  after: () => void;
  busy: boolean;
  failed: boolean;
  message: string;
  retry: () => void;
};
export function styled(
  l: Layer,
  page: Page,
  s: { style: Style; fill: string; fontSize?: number },
): Partial<Layer> {
  const r = formatOf(l);
  // A built-in style respects the author's current line direction and fit.
  const rich = {
    ...r,
    ...s.style,
    ...(s.fontSize
      ? {}
      : {
          vertical: r.vertical,
          align: r.align,
          cross: r.cross,
          fit: r.fit,
          min: r.min,
          wrap: r.wrap,
        }),
    runs: r.runs,
    rubies: r.rubies,
    tcy: r.tcy,
  };
  return {
    ...direction(l, rich, page),
    fill: s.fill,
    binding: "fixed",
    ...(s.fontSize ? { fontSize: s.fontSize } : {}),
  };
}
// Keep only the latest waiting choice while a previous font is in flight.
let loading = Promise.resolve();
export function compare(
  a: Studio,
  key: string,
  label: string,
  patch: Partial<Layer>,
  after = () => {},
  specimen?: string,
) {
  if (!a.single || a.single.locked || a.busy) return;
  const page = structuredClone(a.page);
  const layer = find(page, a.single.id)!;
  Object.assign(layer, patch);
  const ids = [
    ...new Set([
      ...(specimen ? [specimen] : []),
      ...usage(layer).map((u) => u.id),
    ]),
  ];
  const task: TypeTrial = {
    base: a.s,
    page,
    label,
    key,
    patch,
    after,
    busy: true,
    failed: false,
    message: "書体を読み込み中…",
    retry: () => compare(a, key, label, patch, after, specimen),
  };
  a.trial = null;
  a.typeTrial = task;
  a.notify();
  // Debounce comparisons. Never let an earlier request change the current choice.
  window.setTimeout(() => {
    loading = loading.then(async () => {
      if (a.typeTrial !== task) return;
      const release = holdFonts([layer], ids);
      try {
        for (const id of ids) {
          if (a.typeTrial !== task) return;
          await ensure(id, true);
        }
        await document.fonts.ready;
        if (a.typeTrial !== task) return;
        task.failed = ids.some((id) => !available(id));
        task.message = task.failed
          ? "取得失敗・代替表示"
          : (warnings(layer)[0] ?? "");
      } catch {
        task.failed = true;
        task.message = "読み込み失敗・代替表示";
      } finally {
        release();
        if (a.typeTrial === task) {
          task.busy = false;
          a.notify();
        }
      }
    });
  }, 80);
}
export function TypeBar({ a }: { a: Studio }) {
  const t = a.typeTrial;
  if (!t) return null;
  return (
    <div className="trial typeTrial">
      <div role="status" title={t.message}>
        試し表示 · {t.label} {t.message}
      </div>
      <div className="trialActions">
        {t.failed && <button onClick={t.retry}>再取得</button>}
        <button
          className="primary"
          disabled={t.busy || t.failed}
          onClick={() => {
            if (t.base !== a.s) return;
            a.patch(t.patch);
            if (a.s !== t.base) t.after();
            a.typeTrial = null;
            a.notify();
          }}
        >
          確定
        </button>
        <button
          onClick={() => {
            a.typeTrial = null;
            a.notify();
          }}
        >
          キャンセル
        </button>
      </div>
    </div>
  );
}
