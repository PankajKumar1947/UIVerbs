import { useState, useRef, useEffect } from "react";
import { type ExampleProps, colors, focus, clamp } from "./types";
export default function Features({
  variant: v,
  duration,
  playing,
  reduced,
  level,
}: ExampleProps) {
  const [i, set] = useState(0),
    sticky = v.startsWith("sticky"),
    bento = v.startsWith("bento"),
    ref = useRef<HTMLDivElement>(null);
  return (
    <div
      className={
        "grid size-full gap-[2cqw] bg-[#152338] p-[5cqw] pt-[14cqw] " +
        (sticky || bento ? "grid-cols-[2fr_3fr]" : "grid-rows-[auto_1fr]")
      }
    >
      <div
        ref={ref}
        onScroll={(e) => {
          const el = e.currentTarget;
          if (sticky) set(Math.round(el.scrollTop / el.clientHeight));
        }}
        className={
          sticky
            ? "min-h-0 snap-y snap-mandatory overflow-auto"
            : bento
              ? "grid gap-[1cqw]"
              : "flex justify-between"
        }
      >
        {["Revenue", "Orders", "Visitors"].map((t, k) => (
          <button
            key={t}
            aria-pressed={k === i}
            className={
              "rounded-[3cqw] px-[3cqw] py-[1cqw] font-bold transition-colors " +
              (sticky ? "block h-full w-full snap-start" : "")
            }
            style={{
              background: i === k ? colors[k] : "#ffffff20",
              color: i === k ? "black" : "white",
              transitionDuration: duration + "ms",
            }}
            onClick={() => {
              set(k);
              if (sticky)
                ref.current!.scrollTop = k * ref.current!.clientHeight;
            }}
          >
            {sticky ? "0" + (k + 1) + " " : ""}
            {t}
          </button>
        ))}
      </div>
      <div
        className="flex flex-col rounded-[4cqw] p-[3cqw] transition-colors"
        style={{ background: colors[i], transitionDuration: duration + "ms" }}
      >
        <b className="text-[7cqw]">{["$48,200", "3,175", "92,015"][i]}</b>
        <div className="flex flex-1 items-end gap-[1cqw]">
          {Array.from({ length: 9 }, (_, k) => (
            <span
              key={k}
              className="flex-1 rounded-t-full bg-black transition-all"
              style={{
                height: 20 + ((k * 23 + i * 47) % 81) + "%",
                transitionDuration: duration + "ms",
              }}
            />
          ))}
        </div>
      </div>
    </div>
  );
}
