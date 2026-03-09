import {
  useFontSize,
  FONT_SIZE_OPTIONS,
  type FontSizeLevel,
} from "./FontSizeContext";

const SIZE_CLASSES: Record<FontSizeLevel, string> = {
  small: "text-xs",
  medium: "text-sm",
  large: "text-base",
  "x-large": "text-lg",
};

export function FontSizeSelector() {
  const { fontSize, setFontSize } = useFontSize();

  return (
    <div className="flex items-center gap-1 bg-slate-800/50 backdrop-blur-sm px-2 py-1 rounded-full border border-slate-700">
      {FONT_SIZE_OPTIONS.map((opt) => (
        <button
          key={opt.value}
          onClick={() => setFontSize(opt.value)}
          aria-label={`Font size ${opt.value}`}
          className={`${SIZE_CLASSES[opt.value]} font-bold px-1.5 py-0.5 rounded-full transition-colors ${
            fontSize === opt.value
              ? "bg-amber-400 text-slate-900"
              : "text-slate-400 hover:text-white"
          }`}
        >
          {opt.label}
        </button>
      ))}
    </div>
  );
}
