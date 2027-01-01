import { useState, useRef, useEffect } from "react";
import { type ExampleProps, colors, focus } from "./types";
export default function Reviews({
  variant: v,
  duration,
  playing,
  reduced,
}: ExampleProps) {
  const [i, set] = useState(0),
    [hold, stop] = useState(false),
    start = useRef(0),
    rail = useRef<HTMLDivElement>(null),
    loop = v.startsWith("infinite"),
    stack = v.startsWith("stacked");
  useEffect(() => {
    if (!loop || reduced) return;
    const a = rail.current!.animate(
      [{ transform: "translateX(0)" }, { transform: "translateX(-50%)" }],
      { duration: duration * 22, iterations: Infinity },
    );

    return () => a.cancel();
  }, [loop, reduced, duration]);
  useEffect(() => {
    for (const a of rail.current?.getAnimations() ?? [])
      playing && !hold ? a.play() : a.pause();
  }, [playing, hold, loop, reduced, duration]);
  const move = (d: number) => set((x) => (x + d + 3) % 3);
  return (
    <div className="grid size-full place-items-center overflow-hidden bg-[#244940] pt-[14cqw]">
      <div
        className="relative h-[30cqw] w-[69cqw] touch-pan-y select-none"
        onPointerDown={(e) => {
          start.current = e.clientX;
          e.currentTarget.setPointerCapture(e.pointerId);
          stop(true);
        }}
        onPointerUp={(e) => {
          const dx = e.clientX - start.current;
          if (Math.abs(dx) > 12) move(dx < 0 ? 1 : -1);
          stop(false);
        }}
        onPointerCancel={() => stop(false)}
      >
        <div ref={rail} className="flex h-full w-max">
          {Array.from({ length: loop ? 6 : 3 }, (_, k) => {
            const j = k % 3,
              d = (j - i + 3) % 3;
            return (
              <blockquote
                key={k}
                className={
                  "mr-[3cqw] flex h-full w-[69cqw] flex-col justify-between rounded-[3cqw] p-[4cqw] font-bold transition-all " +
                  (loop ? "" : "absolute")
                }
                style={{
                  background: colors[j],
                  order: d + 3 * Math.floor(k / 3),
                  transform: stack
                    ? "translateY(" + -d * 2 + "cqw) rotate(" + d * 4 + "deg)"
                    : undefined,
                  zIndex: 3 - d,
                  opacity: loop || stack || !d ? 1 : 0,
                  transitionDuration: duration + "ms",
                }}
              >
                “
                {
                  [
                    "Our first launch took just a weekend.",
                    "Now every handoff feels effortless.",
                    "The whole team designs together.",
                  ][j]
                }
                ”<small>{["Jo · Arc", "Kim · Studio", "Ray · Orbit"][j]}</small>
              </blockquote>
            );
          })}
        </div>
      </div>
      <div
        className="flex gap-[4cqw] text-white"
        onFocus={() => stop(true)}
        onBlur={() => stop(false)}
      >
        {[-1, 1].map((d) => (
          <button
            className={focus}
            key={d}
            aria-label={d < 0 ? "Previous review" : "Next review"}
            onClick={() => move(d)}
          >
            {d < 0 ? "←" : "→"}
          </button>
        ))}
      </div>
    </div>
  );
}
