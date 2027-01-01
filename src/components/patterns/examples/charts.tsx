import { useState, useRef, useEffect } from "react";
import { type ExampleProps, colors, focus, clamp } from "./types";
export default function Charts({
  variant: v,
  duration,
  playing,
  reduced,
  level,
}: ExampleProps) {
  const [i, set] = useState(0),
    [series, change] = useState(false),
    data = series ? [95, 72, 52, 40] : [82, 61, 32, 18],
    value = data[i],
    [n, count] = useState(value),
    line = v === "line-draw",
    bars = v === "animated-bars",
    flow = v === "flow-diagram",
    path = useRef<SVGPathElement>(null);
  useEffect(() => {
    if (line && !reduced)
      path.current?.animate(
        [{ strokeDashoffset: 100 }, { strokeDashoffset: 0 }],
        { duration },
      );
  }, [series, duration, reduced, line]);
  useEffect(() => {
    if (v !== "number-counter") return;
    const start = performance.now(),
      old = n;
    let id = requestAnimationFrame(function tick(t) {
      const p = clamp((t - start) / duration);
      count(Math.round(old + (value - old) * p));
      if (p < 1) id = requestAnimationFrame(tick);
    });
    return () => cancelAnimationFrame(id);
  }, [value, duration, v]);
  return (
    <div className="flex size-full flex-col items-center justify-center gap-[1cqw] bg-[#191932] pt-[10cqw] text-white">
      <button className={focus} onClick={() => change(!series)}>
        {series ? "2026" : "2025"} ⇄ {value}%
      </button>
      <div className="relative grid h-[29cqw] w-[80cqw] place-items-center">
        {line || flow || bars ? (
          <svg className="w-full" viewBox="0 0 80 29">
            {!bars && (
              <path
                ref={path}
                d={data
                  .map(
                    (x, k) =>
                      (k ? "L" : "M") +
                      (10 + 20 * k) +
                      " " +
                      (flow ? 14 : 26 - x * 0.24),
                  )
                  .join(" ")}
                stroke="#c2b7ff"
                strokeWidth="1"
                fill="none"
                pathLength="100"
                strokeDasharray="100"
              />
            )}
            {data.map((x, k) => (
              <g
                key={k}
                onClick={() => set(k)}
                fill={i === k ? "#dbff78" : "#ae9aff"}
                style={{ cursor: "pointer" }}
              >
                {bars ? (
                  <rect
                    x={4 + 20 * k}
                    width="12"
                    rx="2"
                    y={27 - x * 0.25}
                    height={x * 0.25}
                    style={{ transition: "all " + duration + "ms" }}
                  />
                ) : (
                  <circle
                    cx={10 + 20 * k}
                    cy={flow ? 14 : 26 - x * 0.24}
                    r={flow ? 3 + x * 0.06 : 2}
                    style={{ transition: "all " + duration + "ms" }}
                  />
                )}
              </g>
            ))}
          </svg>
        ) : v === "number-counter" ? (
          <b className="text-[20cqw]">{n}%</b>
        ) : (
          <>
            <svg
              className="absolute size-[28cqw] -rotate-90"
              viewBox="0 0 100 100"
            >
              <circle
                cx="50"
                cy="50"
                r="43"
                fill="none"
                stroke="#dbff78"
                strokeWidth="10"
                pathLength="100"
                strokeDasharray={value + " 100"}
                style={{ transition: "stroke-dasharray " + duration + "ms" }}
              />
            </svg>
            <b>{value}%</b>
          </>
        )}
      </div>
      <div className="flex">
        {data.map((x, k) => (
          <button
            className="w-[20cqw] rounded-full py-[1cqw] aria-pressed:bg-white/20"
            key={k}
            aria-pressed={k === i}
            aria-label={"Point " + (k + 1) + ", " + x + "%"}
            onClick={() => set(k)}
          >
            {flow ? "Step " : "Q"}
            {k + 1}
          </button>
        ))}
      </div>
    </div>
  );
}
