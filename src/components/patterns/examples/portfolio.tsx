import { useState, useRef, useEffect } from "react";
import { type ExampleProps, colors, focus, clamp } from "./types";
export default function Portfolio({
  variant: v,
  duration,
  playing,
  reduced,
  level,
}: ExampleProps) {
  const [filter, set] = useState(false),
    [i, preview] = useState(0),
    [detail, open] = useState<number | null>(null),
    split = v.startsWith("split"),
    row = v.startsWith("horizontal"),
    ref = useRef<HTMLButtonElement | null>(null);
  const names = ["Index", "Halo", "Flora", "Folds", "Wave"],
    art = (k: number) => (
      <span
        className="grid size-full place-items-center rounded-[2cqw] text-[12cqw] font-bold transition-colors"
        style={{ background: colors[k], transitionDuration: duration + "ms" }}
      >
        {["◩", "◉", "✿", "◈", "≋"][k]}
      </span>
    );
  return (
    <div className="relative size-full bg-[#eee9de] px-[5cqw] pt-[12cqw]">
      <div inert={detail !== null}>
        <button
          className="mb-[2cqw] font-bold"
          onClick={() => {
            set(!filter);
            preview(0);
          }}
        >
          {filter ? "Print · Show all" : "All work · Filter print"}
        </button>
        <div className="flex gap-[3cqw]">
          <div
            className={
              "h-[40cqw] flex-1 overflow-auto " +
              (split
                ? "grid"
                : row
                  ? "flex snap-x gap-[2cqw]"
                  : "columns-3 gap-[2cqw]")
            }
          >
            {names.map((t, k) =>
              filter && k % 2 ? null : (
                <button
                  key={t}
                  onFocus={() => preview(k)}
                  onPointerEnter={() => preview(k)}
                  onClick={(e) => {
                    ref.current = e.currentTarget;
                    open(k);
                  }}
                  className={
                    "block snap-start break-inside-avoid text-left font-bold " +
                    (row ? "w-[36cqw] shrink-0" : "w-full")
                  }
                >
                  {!split && (
                    <span
                      className="block"
                      style={{ height: (row ? 32 : k % 2 ? 24 : 15) + "cqw" }}
                    >
                      {art(k)}
                    </span>
                  )}
                  {t} ↗
                </button>
              ),
            )}
          </div>
          {split && <div className="w-1/2">{art(i)}</div>}
        </div>
      </div>
      {detail !== null && (
        <div className="absolute inset-0 grid grid-rows-[1fr_auto] gap-[2cqw] bg-black p-[5cqw] pt-[13cqw]">
          <div>{art(detail)}</div>
          <button
            autoFocus
            className="text-white"
            onClick={() => {
              open(null);
              requestAnimationFrame(() => ref.current?.focus());
            }}
          >
            ← {names[detail]} / {detail % 2 ? "Digital" : "Print"} · Back
          </button>
        </div>
      )}
    </div>
  );
}
