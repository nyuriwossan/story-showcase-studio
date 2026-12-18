import { useEffect, useRef, useState } from "react";
export function Adjust({
  label,
  value,
  min,
  max,
  step,
  change,
  reset,
  defaultValue,
}: {
  label: string;
  value: number;
  min: number;
  max: number;
  step: number;
  change: (v: number, gesture: object) => void;
  reset: () => void;
  defaultValue: number;
}) {
  const gesture = useRef({});
  const [draft, edit] = useState<string>();
  const rounded = Number(value.toFixed(2));
  return (
    <div className="adjust">
      <span>{label}</span>
      <input
        type="range"
        aria-label={label}
        min={min}
        max={max}
        step={step}
        value={value}
        onPointerDown={() => {
          gesture.current = {};
          edit(undefined);
        }}
        onKeyDown={() => {
          gesture.current = {};
        }}
        onChange={(e) => change(e.currentTarget.valueAsNumber, gesture.current)}
      />
      <input
        type="number"
        inputMode={min < 0 ? undefined : step === 1 ? "numeric" : "decimal"}
        aria-label={label + " 数値"}
        min={min}
        max={max}
        step={step}
        value={draft ?? rounded}
        onFocus={() => {
          gesture.current = {};
        }}
        onChange={(e) => {
          edit(e.target.value);
          if (e.target.validity.valid && e.target.value !== "")
            change(e.target.valueAsNumber, gesture.current);
        }}
        onKeyDown={(e) => {
          if (e.key === "Enter") e.currentTarget.blur();
        }}
        onBlur={() => edit(undefined)}
      />
      <button
        aria-label={label + "を初期値に戻す"}
        title={"初期値 " + defaultValue}
        onClick={() => {
          edit(undefined);
          reset();
        }}
      >
        初期値
      </button>
    </div>
  );
}
export function useViewport() {
  useEffect(() => {
    const vv = window.visualViewport;
    function resize() {
      document.documentElement.style.setProperty(
        "--visible",
        (vv?.height ?? window.innerHeight) + "px",
      );
    }
    // Safari can report the previous visual viewport during keyboard dismissal.
    let settle = 0;
    function refresh() {
      resize();
      window.clearTimeout(settle);
      settle = window.setTimeout(resize, 240);
    }
    refresh();
    vv?.addEventListener("resize", refresh);
    vv?.addEventListener("scroll", refresh);
    window.addEventListener("resize", refresh);
    return () => {
      window.clearTimeout(settle);
      vv?.removeEventListener("resize", refresh);
      vv?.removeEventListener("scroll", refresh);
      window.removeEventListener("resize", refresh);
    };
  }, []);
}
