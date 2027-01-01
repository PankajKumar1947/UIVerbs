import { useIntensity } from "./intensity";
import { useState } from "react";
import { type ExampleProps, focus } from "./types";
export default function Styletype({
  variant: v,

  level,
}: ExampleProps) {
  const { value, control } = useIntensity(level);
  const [t, set] = useState("Shape"),
    [width, resize] = useState(100),
    serif = v === "editorial-serif",
    mono = v === "monospace",
    outline = v === "outline-text";
  return (
    <div
      className="flex size-full flex-col items-center justify-center gap-[3cqw] pt-[9cqw]"
      style={{
        background: serif
          ? "#f3e4d0"
          : mono
            ? "#172c28"
            : outline
              ? "#32217c"
              : v === "variable-type"
                ? "#ff985c"
                : "#c8fa67",
        color: mono ? "#b2ff9c" : outline ? "white" : "black",
      }}
    >
      <input
        type="text"
        aria-label="Edit headline"
        spellCheck={false}
        value={t}
        onChange={(e) => set(e.target.value)}
        maxLength={24}
        className="h-[31cqw] w-[92cqw] text-center leading-none"
        style={{
          fontFamily: serif ? "Georgia,serif" : mono ? "monospace" : undefined,
          fontWeight: serif
            ? 400
            : v === "variable-type"
              ? 100 + value * 8
              : 850,
          fontSize:
            Math.min(
              v === "oversized-display" ? 13 + value * 0.16 : 24,
              142 / Math.max(1, t.length),
            ) + "cqw",
          letterSpacing: (mono || serif ? value * 0.001 : -0.055) + "em",
          WebkitTextStroke: outline ? value * 0.012 + "cqw white" : undefined,
          color: outline ? "transparent" : undefined,
          caretColor: outline ? "white" : undefined,
          transform: "scaleX(" + width / 100 + ")",
        }}
      />
      <div className="flex items-center gap-[3cqw]">
        {control}
        <button
          className={focus}
          onClick={() => resize(width === 100 ? 75 : 100)}
        >
          Width {width}%
        </button>
      </div>
    </div>
  );
}
