import { useState, useRef, useEffect } from "react";
import { type ExampleProps, colors, focus, clamp } from "./types";
export default function Loaders({
  variant: v,
  duration,
  playing,
  reduced,
  level,
}: ExampleProps) {
  const [p, set] = useState(0.32),
    [run, start] = useState(0),
    card = v === "skeleton" || v === "shimmer",
    ring = v === "progress-ring",
    pct = Math.round(p * 100);
  useEffect(() => {
    if (!run) return;
    if (reduced) {
      set(1);
      return;
    }
    const start = performance.now();
    let id = requestAnimationFrame(function tick(now) {
      const x = clamp((now - start) / (duration * 4));
      set(x);
      if (x < 1) id = requestAnimationFrame(tick);
    });
    return () => cancelAnimationFrame(id);
  }, [run, duration, reduced]);
  return (
    <div className="grid size-full place-content-center justify-items-center gap-[4cqw] bg-[#181829] pt-[9cqw] text-white">
      <div className="grid h-[30cqw] place-items-center">
        {card ? (
          <div className="relative flex w-[70cqw] items-center gap-[4cqw] overflow-hidden rounded-[4cqw] bg-white/10 p-[5cqw]">
            <div className="grid size-[14cqw] place-items-center rounded-full bg-[#b5a7ff] text-black">
              {p === 1 ? "JD" : ""}
            </div>
            {p === 1 ? (
              <div>
                Jules Day
                <br />
                Product Designer
              </div>
            ) : (
              <div className="grid flex-1 gap-[3cqw]">
                <span className="h-[3cqw] rounded-full bg-white/40" />
                <span className="h-[3cqw] w-2/3 rounded-full bg-white/25" />
                {v === "shimmer" && (
                  <span
                    className="absolute inset-0 bg-linear-to-r from-transparent via-white/40 to-transparent"
                    style={{ translate: ((p * 4) % 1) * 200 - 100 + "% 0" }}
                  />
                )}
              </div>
            )}
          </div>
        ) : v === "morphing-loader" ? (
          <div
            className="grid size-[20cqw] place-items-center bg-[#abf392] text-[10cqw] text-black"
            style={{
              borderRadius: (0.5 - 0.5 * Math.cos(p * 8 * Math.PI)) * 50 + "%",
              rotate: 720 * p + "deg",
            }}
          >
            {p === 1 ? "✓" : ""}
          </div>
        ) : (
          <div
            role="progressbar"
            aria-label="File transfer"
            aria-valuenow={pct}
            className="relative grid place-items-center gap-[2cqw]"
          >
            {ring ? (
              <svg className="size-[29cqw] -rotate-90" viewBox="0 0 100 100">
                {["#444457", "#c2a9ff"].map((c, k) => (
                  <circle
                    key={c}
                    cx="50"
                    cy="50"
                    r="44"
                    stroke={c}
                    strokeWidth="8"
                    strokeLinecap="round"
                    fill="none"
                    pathLength="100"
                    strokeDasharray={k ? p * 100 + " 100" : undefined}
                  />
                ))}
              </svg>
            ) : (
              <div className="h-[4cqw] w-[70cqw] overflow-hidden rounded-full bg-white/20">
                <div
                  className="h-full bg-[#c2a9ff]"
                  style={{ width: p * 100 + "%" }}
                />
              </div>
            )}
            <b className={ring ? "absolute" : ""}>{pct}%</b>
          </div>
        )}
      </div>
      <button className={focus} onClick={() => start(run + 1)}>
        {p === 1 ? "Complete · Retry" : run ? "Restart" : "Start"}
      </button>
    </div>
  );
}
