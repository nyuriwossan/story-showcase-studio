import { useEffect, useState } from "react";
import { namespace } from "../io";
import { checks, type Check } from "./checks";
export type Row = {
  auto?: string;
  manual?: string;
  digest?: string;
  saved?: string;
  time?: string;
  verified?: boolean;
};
type Log = Partial<Record<Check, Row>>;
const key = namespace + ":phone-v1";
export const now = () => new Date().toLocaleString("ja-JP", { hour12: false });
export function useLog() {
  const [data, set] = useState<Log>(() => {
    try {
      return JSON.parse(localStorage.getItem(key) || "{}") ?? {};
    } catch {
      return {};
    }
  });
  const [temporary, warn] = useState(false);
  useEffect(() => {
    try {
      localStorage.setItem(key, JSON.stringify(data));
      warn(false);
    } catch {
      warn(true);
    }
  }, [data]);
  function record(id: Check, v: Row, replace = false) {
    set((old) => ({
      ...old,
      [id]: { ...(!replace ? old[id] : {}), ...v, time: now() },
    }));
  }
  const report = [
    "作品紹介画像工房　Phase 0 実機テスト",
    now(),
    location.origin + location.pathname,
    "自動判定と利用者の確認を分けて記録。端末・OS版は必要に応じて追記してください。",
    ...checks.map((id) => {
      const row = data[id];
      return [
        "【" + id + "】" + (row?.time || ""),
        row?.saved,
        "自動　" + (row?.auto || "未実施"),
        "本人確認　" + (row?.manual || "未確認"),
      ]
        .filter(Boolean)
        .join("\n");
    }),
  ].join("\n\n");
  return { data, record, report, temporary, reset: () => set({}) };
}
