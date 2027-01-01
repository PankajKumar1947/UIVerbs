import { useIntensity } from "./intensity";
import { useState } from "react";
import { type ExampleProps, colors, focus } from "./types";
export default function Stylelayout({
  variant: v,

  level,
}: ExampleProps) {
  const { value, control } = useIntensity(level);
  const [offset, set] = useState(0),
    areas: Record<string, string[]> = {
      "bento-grid": ["aabc", "aadd"],
      masonry: ["abc", "abe", "ade", "fde"],
      "asymmetric-grid": ["aabb", "aacd", "aacd"],
      "editorial-grid": ["aaa", "aaa", "bcd"],
      "modular-grid": ["abc", "def"],
      "split-screen": ["ab"],
    },
    rows = areas[v],
    slots = [...new Set(rows.join(""))];
  return (
    <div className="flex size-full flex-col items-center justify-center gap-[3cqw] bg-[#242322] pt-[10cqw] text-white">
      <div
        className="grid h-[37cqw] gap-[1cqw]"
        style={{
          width: 50 + 0.43 * value + "cqw",
          gridTemplateAreas: rows
            .map((r) => '"' + r.split("").join(" ") + '"')
            .join(" "),
          gridTemplateColumns: "repeat(" + rows[0].length + ",1fr)",
          gridTemplateRows: "repeat(" + rows.length + ",1fr)",
        }}
      >
        {slots.map((a, k) => {
          const j = (offset + k) % slots.length;
          return (
            <button
              key={a}
              aria-label={"Promote tile " + (j + 1)}
              onClick={() => set(k ? j : (offset + 1) % slots.length)}
              className="grid place-items-center overflow-hidden rounded-[1.6cqw] text-[6cqw] leading-none font-bold text-black hover:brightness-110"
              style={{ background: colors[j] || "#efe8de", gridArea: a }}
            >
              {v === "editorial-grid"
                ? ["Issue", "Art", "Life", "Form"][j]
                : ["✺", "◓", "▧", "✦", "◉", "◩"][j]}
            </button>
          );
        })}
      </div>
      <div className="flex items-center gap-[4cqw]">
        {control}
        <button
          className={focus}
          onClick={() => set((offset + 1) % slots.length)}
        >
          Reorder
        </button>
      </div>
    </div>
  );
}
