import { useState, useRef, useEffect } from "react";
import { type ExampleProps, colors, focus, clamp } from "./types";
export default function Pricing({
  variant: v,
  duration,
  playing,
  reduced,
  level,
}: ExampleProps) {
  const [annual, toggle] = useState(false),
    [i, set] = useState(0),
    expand = v.startsWith("expand");
  return (
    <div className="flex size-full flex-col items-center justify-center gap-[2cqw] bg-[#e3dbff] pt-[7cqw]">
      <button
        aria-pressed={annual}
        className={focus}
        onClick={() => toggle(!annual)}
      >
        {annual ? "Yearly · save 20%" : "Monthly ⇄ Yearly"}
      </button>
      <div className={"flex w-5/6 gap-[2cqw] " + (expand ? "flex-col" : "")}>
        {["Solo", "Studio"].map((t, k) => (
          <button
            className={
              "flex flex-1 flex-wrap items-center justify-between rounded-[3cqw] p-[2cqw] transition-all " +
              (expand ? "" : "flex-col") +
              (i === k ? " bg-black text-white" : " bg-white")
            }
            style={{ transitionDuration: duration + "ms" }}
            key={t}
            aria-pressed={i === k}
            onClick={() => set(expand && i === k ? -1 : k)}
          >
            {t}
            <b
              className={expand ? "" : "text-[7cqw]"}
              style={{
                color: annual ? (i === k ? "#c3fd74" : "#286338") : "inherit",
                transition: "color " + duration + "ms",
              }}
            >
              ${(k ? 40 : 15) * (annual ? 0.8 : 1)} /mo
            </b>
            {expand && (i === k ? "−" : "+")}
            {(!expand || i === k) && (
              <span className="w-full text-[3cqw]">
                {k ? "10 seats · 1 TB" : "1 seat · 50 GB"}
              </span>
            )}
          </button>
        ))}
      </div>
    </div>
  );
}
