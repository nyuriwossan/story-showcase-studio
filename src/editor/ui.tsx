import { useRef, useState, type ButtonHTMLAttributes } from "react";
import { RotateCcw, type LucideIcon } from "lucide-react";
export function IconButton({
  name,
  icon: Icon,
  active,
  ...props
}: {
  name: string;
  icon: LucideIcon;
  active?: boolean;
} & ButtonHTMLAttributes<HTMLButtonElement>) {
  return (
    <button
      {...props}
      type="button"
      title={name}
      aria-label={name}
      aria-pressed={active}
    >
      <Icon />
    </button>
  );
}
export function NumberField({
  label,
  value,
  min,
  max,
  onValue,
  reset,
  step = 1,
  slider = false,
  steppers = false,
  unit = "",
}: {
  label: string;
  value: number;
  min: number;
  max: number;
  onValue: (v: number, g: object) => void;
  reset?: () => void;
  step?: number;
  slider?: boolean;
  steppers?: boolean;
  unit?: string;
}) {
  const [draft, set] = useState<string>();
  const token = useRef({});
  const valid =
    draft === undefined ||
    (draft !== "" && Number.isFinite(+draft) && +draft >= min && +draft <= max);
  return (
    <div
      className={
        "numeric" +
        (/^(内部[XY角倍]|マスク[XY角幅高]|文字全体の倍率|文字回転|固定角度|固定 [XY]|ずらし [XY]|配置[左上幅高] %|除外[左上幅高] %|回転|角度$|位置[XY]|[XY]$|倍率|横倍率|縦倍率)/.test(
          label,
        )
          ? " precisionOnly"
          : "") +
        (slider ? " slider" : "") +
        (steppers ? " steps" : "")
      }
    >
      <span>{label}</span>
      {slider && (
        <input
          type="range"
          aria-label={label + " スライダー"}
          min={min}
          max={max}
          step={step}
          value={value}
          onPointerDown={() => (token.current = {})}
          onKeyDown={() => (token.current = {})}
          onChange={(e) => onValue(+e.target.value, token.current)}
        />
      )}
      {steppers && (
        <button
          className="down"
          aria-label={label + "を小さく"}
          disabled={value <= min}
          onClick={() => onValue(Math.max(min, value - step), {})}
        >
          −
        </button>
      )}
      <input
        type="number"
        aria-label={label}
        aria-invalid={!valid}
        min={min}
        max={max}
        step={step}
        value={draft ?? +value.toFixed(2)}
        inputMode={min >= 0 ? "decimal" : undefined}
        onFocus={() => (token.current = {})}
        onChange={(e) => {
          const v = e.target.value;
          set(v);
          if (v !== "" && +v >= min && +v <= max && Number.isFinite(+v))
            onValue(+v, token.current);
        }}
        onBlur={() => set(undefined)}
        onKeyDown={(e) => {
          if (e.key === "Enter") e.currentTarget.blur();
        }}
      />
      {steppers && (
        <button
          className="up"
          aria-label={label + "を大きく"}
          disabled={value >= max}
          onClick={() => onValue(Math.min(max, value + step), {})}
        >
          ＋
        </button>
      )}
      {unit && <small>{unit}</small>}
      {reset && (
        <IconButton
          name={label + "をリセット"}
          icon={RotateCcw}
          onClick={() => {
            set(undefined);
            reset();
          }}
        />
      )}
    </div>
  );
}
export function TextField({
  label,
  value,
  commit,
  multiline = false,
}: {
  label: string;
  value: string;
  commit: (value: string, token: object) => void;
  multiline?: boolean;
}) {
  const [draft, set] = useState<string>();
  const composing = useRef(false),
    token = useRef({});
  const apply = (v: string) => {
    if (v !== value) commit(v, token.current);
  };
  const common = {
    "aria-label": label,
    value: draft ?? value,
    maxLength: multiline ? 2000 : 160,
    onFocus: () => {
      token.current = {};
    },
    onChange: (
      e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>,
    ) => {
      set(e.target.value);
      if (multiline && !composing.current) apply(e.target.value);
    },
    onCompositionStart: () => (composing.current = true),
    onCompositionEnd: (
      e: React.CompositionEvent<HTMLInputElement | HTMLTextAreaElement>,
    ) => {
      composing.current = false;
      if (multiline) apply(e.currentTarget.value);
    },
    onBlur: (e: React.FocusEvent<HTMLInputElement | HTMLTextAreaElement>) => {
      apply(e.target.value);
      set(undefined);
    },
    onKeyDown: (
      e: React.KeyboardEvent<HTMLInputElement | HTMLTextAreaElement>,
    ) => {
      if (
        e.key === "Enter" &&
        !multiline &&
        !composing.current &&
        !e.nativeEvent.isComposing
      )
        e.currentTarget.blur();
    },
  };
  return multiline ? <textarea rows={2} {...common} /> : <input {...common} />;
}
