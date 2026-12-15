import { useRef, useState } from "react";
import { initial } from "./model";
import { categories, type Field } from "./trial";
export type Reset = (fields: readonly Field[], label: string) => void;

export function Category({
  number,
  title,
  reset,
}: {
  number: string;
  title: keyof typeof categories;
  reset: Reset;
}) {
  return (
    <h2 className="category">
      <span>
        {number}　{title}
      </span>
      <button
        aria-label={title + "を一括リセット"}
        onClick={() => reset(categories[title], title)}
      >
        一括リセット
      </button>
    </h2>
  );
}

const discrete: [string, Field[]][] = [
  ["画像の位置", ["x", "y"]],
  ["マスク", ["mask"]],
  ["合成", ["blend"]],
  ["画像表示", ["visible"]],
  ["ぼかし", ["blur"]],
  ["縮小方式", ["portable"]],
  ["本文", ["body"]],
  ["縦書き", ["vertical"]],
  ["書体", ["font"]],
  ["血飛沫", ["blood"]],
  ["前面", ["front"]],
  ["出力サイズ", ["dim"]],
  ["背景透過", ["transparent"]],
  ["ガイド", ["guide"]],
];
export function TrialTools({
  undo,
  redo,
  reset,
  clear,
}: {
  undo?: () => void;
  redo?: () => void;
  reset: Reset;
  clear: () => void;
}) {
  return (
    <div className="trialTools">
      <div className="historyTools">
        <button disabled={!undo} onClick={undo}>
          取り消す
        </button>
        <button disabled={!redo} onClick={redo}>
          やり直す
        </button>
        <button className="resetAll" onClick={clear}>
          全体リセット
        </button>
      </div>
      <details>
        <summary>その他の項目を個別にリセット</summary>
        <p>選んだ項目だけを試験開始時の値に戻します。</p>
        {discrete.map(([label, keys]) => (
          <button key={label} onClick={() => reset(keys, label)}>
            {label}を戻す
          </button>
        ))}
      </details>
    </div>
  );
}

export function Seed({
  value,
  change,
  reset,
}: {
  value: number;
  change: (n: number, gesture?: object) => void;
  reset: Reset;
}) {
  const input = useRef<HTMLInputElement>(null),
    gesture = useRef({});
  const [draft, setDraft] = useState<string>(),
    [message, say] = useState("");
  const valid =
    draft === undefined || (/^[0-9]+$/.test(draft) && +draft <= 1000000);
  async function copy() {
    try {
      await navigator.clipboard.writeText(String(value));
      say("シードをコピーしました。");
    } catch {
      input.current?.focus();
      input.current?.select();
      say("選択した数値を長押ししてコピーしてください。");
    }
  }
  return (
    <details
      className="seedDetails"
      onToggle={() => {
        say("");
        setDraft(undefined);
      }}
    >
      <summary>詳細設定　シード</summary>
      <p>
        0〜1,000,000 の整数で配置を再現できます。初期値は {initial.seed} です。
      </p>
      <div className="seedRow">
        <input
          type="text"
          aria-label="シード値"
          inputMode="numeric"
          ref={input}
          value={draft ?? value}
          aria-invalid={!valid}
          onFocus={() => {
            gesture.current = {};
            say("");
          }}
          onBlur={() => setDraft(undefined)}
          onChange={(e) => {
            const v = e.target.value;
            setDraft(v);
            say("");
            if (/^[0-9]+$/.test(v) && +v <= 1000000)
              change(+v, gesture.current);
          }}
          onKeyDown={(e) => {
            if (e.key === "Enter") e.currentTarget.blur();
          }}
        />
        <button disabled={!valid} onClick={copy}>
          シードをコピー
        </button>
        <button
          aria-label="シードを初期値に戻す"
          onClick={() => {
            setDraft(undefined);
            say("");
            reset(["seed"], "シード");
          }}
        >
          初期値
        </button>
      </div>
      {!valid && <strong>範囲内の整数を入力してください。</strong>}
      {message && <p role="status">{message}</p>}
    </details>
  );
}
