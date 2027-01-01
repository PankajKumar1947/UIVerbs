import { useEffect, useState } from "react";
import { clamp, type ExampleProps } from "./types";
import { Poster } from "./poster";
const ease = (x: number) => {
  const p = clamp(x);
  return p * p * (3 - 2 * p);
};
export default function Intros({
  variant: v,
  duration,
  reduced,
}: ExampleProps) {
  const [p, set] = useState(0.38),
    [run, start] = useState(false);
  const counter = v === "counter-preloader",
    zoom = v === "logo-zoom-preloader",
    drop = v === "dropping-cards-loader",
    stack = v === "logo-stack-loader",
    terminal = v === "terminal-preloader";
  useEffect(() => {
    if (!run) return;
    if (reduced) {
      set(1);
      start(false);
      return;
    }
    const from = performance.now(),
      initial = p === 1 ? 0 : p;
    let frame = requestAnimationFrame(function tick(t) {
      const x = clamp(initial + (t - from) / (duration * 4));
      set(x);
      if (x < 1) frame = requestAnimationFrame(tick);
      else start(false);
    });
    return () => cancelAnimationFrame(frame);
  }, [run, duration, reduced]);
  const end = ease((p - 0.74) / 0.26),
    progress = Math.round(100 * clamp(p / 0.74)),
    size = 13 + 90 * ease((p - 0.38) / 0.62),
    stage = 4 * clamp(p / 0.75),
    transcript =
      "> mount studio\n> load typefaces    OK\n> prepare canvas    OK\n> launch index      OK";
  return (
    <div className="relative size-full overflow-hidden bg-[#14111e] text-white">
      <div
        className="absolute inset-0"
        style={{
          clipPath: zoom
            ? "polygon(" +
              Array.from({ length: 24 }, (_, k) => {
                const a = (k * Math.PI) / 12,
                  r = size * (k % 2 ? 0.62 : 1);
                return (
                  50 +
                  Math.cos(a) * r +
                  "% " +
                  (50 + Math.sin(a) * r * 1.56) +
                  "%"
                );
              }).join(",") +
              ")"
            : undefined,
        }}
      >
        <Poster
          index={
            counter ? 3 : zoom ? 0 : drop ? 1 : stack ? 6 : terminal ? 4 : 7
          }
        />
        <b
          style={{ opacity: end }}
          className="absolute inset-0 grid place-items-center text-[17cqw] font-black tracking-tighter text-white drop-shadow-xl"
        >
          Studio®
        </b>
      </div>
      {counter ? (
        <div
          className="absolute inset-0 bg-[#e7fb5d] p-[6cqw] pt-[14cqw] text-black"
          style={{ translate: "0 " + -100 * end + "%" }}
        >
          <div className="text-[4cqw] font-bold">FIELDWORK®</div>
          <b className="text-[24cqw] leading-none tracking-tighter tabular-nums">
            {progress}%
          </b>
          <div
            className="h-[1cqw] bg-black"
            style={{ width: progress + "%" }}
          />
        </div>
      ) : drop ? (
        <div
          className="absolute inset-0 grid place-items-center bg-[#ece8da]"
          style={{ translate: "0 " + end * 120 + "%" }}
        >
          {[0, 1, 2, 3, 4].map((i) => {
            const t = clamp((p - i * 0.105) / 0.24);
            return (
              <div
                key={i}
                className="absolute aspect-[3/4] w-[26cqw] border-[1cqw] border-white shadow-xl"
                style={{
                  transform:
                    "translateY(" +
                    (-65 * (1 - ease(t)) + Math.sin(t * Math.PI * 3) * 4 * t) +
                    "cqw) rotate(" +
                    (i % 2 ? 1 : -1) * (6 + i * 3) +
                    "deg)",
                }}
              >
                <Poster index={i + 1} />
              </div>
            );
          })}
        </div>
      ) : stack ? (
        <>
          <div
            className="absolute inset-y-0 left-0 w-1/2 bg-[#242238]"
            style={{ translate: -100 * end + "% 0" }}
          />
          <div
            className="absolute inset-y-0 right-0 w-1/2 bg-[#242238]"
            style={{ translate: 100 * end + "% 0" }}
          />
          <div
            className="absolute top-1/2 left-1/2 size-[27cqw] -translate-1/2 overflow-hidden text-center text-[24cqw] leading-[27cqw] text-[#ffab68]"
            style={{ scale: 1 - end }}
          >
            <div
              style={{
                translate:
                  "0 " +
                  -27 * (Math.floor(stage) + ease((stage % 1) * 1.6)) +
                  "cqw",
              }}
            >
              {["✳", "◉", "✿", "◈", "✦"].map((m) => (
                <div key={m}>{m}</div>
              ))}
            </div>
          </div>
        </>
      ) : terminal ? (
        <div
          className="absolute inset-0 bg-[#101a14] px-[9cqw] pt-[16cqw] font-mono text-[4cqw] leading-relaxed whitespace-pre text-[#86fe98]"
          style={{ scale: "1 " + (1 - end) }}
        >
          {transcript.slice(0, Math.ceil((transcript.length * progress) / 100))}
          ▋<div>{"█".repeat(Math.floor(progress / 5))}</div>
        </div>
      ) : (
        !zoom && (
          <div className="absolute inset-0 flex">
            {Array.from({ length: 7 }, (_, i) => (
              <div
                key={i}
                className="flex-1 border-r border-black/20 bg-[#f95f3a] pt-[42cqw] text-center font-bold text-black"
                style={{
                  translate:
                    "0 " +
                    -100 * ease((p - 0.13 * Math.abs(i - 3)) / 0.61) +
                    "%",
                }}
              >
                0{i + 1}
              </div>
            ))}
          </div>
        )
      )}
      <div className="absolute bottom-[3cqw] left-1/2 flex -translate-x-1/2 items-center gap-[3cqw] rounded-full bg-black/80 px-[4cqw] py-[1.5cqw] text-[3.5cqw] font-semibold">
        <button
          onClick={() => {
            if (!run) set(0);
            start(!run);
          }}
        >
          {run ? "Stop" : p === 1 ? "Replay" : "Play"}
        </button>
        <input
          aria-label="Entrance progress"
          type="range"
          min="0"
          max="100"
          value={Math.round(p * 100)}
          onChange={(e) => {
            start(false);
            set(+e.target.value / 100);
          }}
          className="w-[40cqw] accent-white"
        />
      </div>
    </div>
  );
}
