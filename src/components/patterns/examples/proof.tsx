import { useState, useRef, useEffect } from "react";
import { type ExampleProps, colors, focus, clamp } from "./types";
export default function Proof({
  variant: v,
  duration,
  playing,
  reduced,
  level,
}: ExampleProps) {
  const [n, set] = useState(0),
    [p, progress] = useState(1),
    rail = useRef<HTMLDivElement>(null),
    ticker = v.startsWith("logo"),
    grid = v.startsWith("rotating");
  useEffect(() => {
    if (reduced) return;
    if (ticker) {
      const a = rail.current!.animate(
        [{ transform: "translateX(0)" }, { transform: "translateX(-50%)" }],
        {
          duration: duration * 18,
          iterations: Infinity,
          direction: n % 2 ? "reverse" : "normal",
        },
      );
      return () => a.cancel();
    }
    if (grid) {
      if (!playing) return;
      const t = setInterval(() => set((x) => x + 1), duration + 2200);
      return () => clearInterval(t);
    }
    const start = performance.now();
    let id = requestAnimationFrame(function count(now) {
      const x = clamp((now - start) / duration);
      progress(1 - (1 - x) ** 3);
      if (x < 1) id = requestAnimationFrame(count);
    });
    return () => cancelAnimationFrame(id);
  }, [n, duration, reduced, grid, ticker, grid && playing]);
  useEffect(() => {
    for (const a of rail.current?.getAnimations() ?? [])
      playing ? a.play() : a.pause();
  }, [playing, n, duration]);
  return (
    <div className="flex size-full flex-col items-center justify-center gap-[5cqw] bg-[#ffcc76] pt-[9cqw]">
      <div
        ref={rail}
        className={
          grid
            ? "grid grid-cols-2 gap-[2cqw]"
            : ticker
              ? "flex w-max self-start"
              : "flex gap-[4cqw]"
        }
      >
        {grid || ticker
          ? Array.from({ length: grid ? 4 : 16 }, (_, k) => (
              <b
                key={k}
                className="grid h-[14cqw] w-[39cqw] place-items-center rounded-[2cqw] bg-white/40 text-[6cqw] tracking-tighter transition-transform"
                style={{
                  transform: grid ? "rotateX(" + 360 * n + "deg)" : "",
                  transitionDuration: duration + "ms",
                  transitionDelay: reduced ? "0ms" : k * 45 + "ms",
                }}
              >
                {
                  [
                    "✳ Mesa",
                    "◒ Forma",
                    "◈ Arco",
                    "◍ Drop",
                    "✦ Kite",
                    "◩ Block",
                    "≋ Flow",
                    "✺ Nova",
                  ][(k + (grid ? n * 4 : 0)) % 8]
                }
              </b>
            ))
          : [87, 240, 98].map((a, k) => (
              <div key={k}>
                <b className="text-[9cqw] tabular-nums">
                  {Math.round(a * p)}
                  {["k", "+", "%"][k]}
                </b>
                <div>{["Users", "Teams", "Retention"][k]}</div>
              </div>
            ))}
      </div>
      <button className={focus} onClick={() => set(n + 1)}>
        {ticker ? "Reverse ⇄" : grid ? "Next partners" : "Replay ↻"}
      </button>
    </div>
  );
}
