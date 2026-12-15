import { useEffect, useState } from "react";
export function Adjust({
  label,
  value,
  min,
  max,
  step,
  change,
}: {
  label: string;
  value: number;
  min: number;
  max: number;
  step: number;
  change: (v: number) => void;
}) {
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
        onChange={(e) => change(e.currentTarget.valueAsNumber)}
      />
      <input
        type="number"
        inputMode={min < 0 ? undefined : step === 1 ? "numeric" : "decimal"}
        aria-label={label + " 数値"}
        min={min}
        max={max}
        step={step}
        value={draft ?? rounded}
        onChange={(e) => {
          edit(e.target.value);
          if (e.target.validity.valid && e.target.value !== "")
            change(e.target.valueAsNumber);
        }}
        onKeyDown={(e) => {
          if (e.key === "Enter") e.currentTarget.blur();
        }}
        onBlur={() => edit(undefined)}
      />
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
    resize();
    vv?.addEventListener("resize", resize);
    window.addEventListener("resize", resize);
    return () => {
      vv?.removeEventListener("resize", resize);
      window.removeEventListener("resize", resize);
    };
  }, []);
}
