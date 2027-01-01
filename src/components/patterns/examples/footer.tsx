import { useState, useRef, useEffect } from "react";
import { type ExampleProps, colors, focus, clamp } from "./types";
export default function Footer({
  variant: v,
  duration,
  playing,
  reduced,
  level,
}: ExampleProps) {
  const [i, set] = useState(-1),
    reveal = v.startsWith("reveal"),
    map = v.startsWith("expanding"),
    r = useRef<HTMLDivElement>(null);
  return (
    <div
      ref={r}
      tabIndex={0}
      className="relative size-full overflow-auto bg-[#fca18a]"
    >
      {reveal && (
        <button
          className="relative z-10 h-[75%] w-full rounded-b-[6cqw] bg-[#272235] text-[8cqw] font-bold text-white"
          onClick={() =>
            r.current?.scrollTo({
              top: r.current.clientHeight,
              behavior: reduced ? "instant" : "smooth",
            })
          }
        >
          Last project ↓
        </button>
      )}
      <div className="sticky bottom-0 grid h-full place-content-center pt-[8cqw]">
        {map ? (
          ["Studio", "Work", "Connect"].map((t, k) => (
            <div className="w-[75cqw] border-t border-black" key={t}>
              <button
                aria-expanded={i === k}
                className="flex w-full justify-between py-[2cqw] text-[5cqw] font-bold"
                onClick={() => set(i === k ? -1 : k)}
              >
                {t}
                <span>{i === k ? "−" : "+"}</span>
              </button>
              <div
                className="overflow-hidden transition-all"
                style={{
                  height: i === k ? "7cqw" : 0,
                  transitionDuration: duration + "ms",
                }}
              >
                {["About · Careers", "Design · Strategy", "Email · Social"][k]}
              </div>
            </div>
          ))
        ) : (
          <button
            className="group text-[14cqw] font-bold tracking-tighter"
            onClick={() => set(i === 0 ? -1 : 0)}
          >
            <span className="block">{i === 0 ? "hi@arc.co" : "Say hi ↗"}</span>
            <span
              className="block h-[1cqw] origin-left scale-x-0 bg-black transition-transform group-hover:scale-x-100 group-focus:scale-x-100"
              style={{ transitionDuration: duration + "ms" }}
            />
          </button>
        )}
      </div>
    </div>
  );
}
