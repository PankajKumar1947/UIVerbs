import { useState } from "react";
import type { ExampleProps } from "./types";
import { printAt } from "./poster";
export default function Press({ variant: v, duration, reduced }: ExampleProps) {
  const [on, set] = useState(false),
    [[x, y], aim] = useState([0, 0]);
  const glass = v === "liquid-glass-button",
    pixel = v === "pixelate-button",
    arrow = v === "arrow-fill-button",
    wave = v === "wave-fill-button",
    eye = v === "eye-follow-button",
    time = duration + "ms";
  const cover = "url(" + printAt(5) + ")";
  return (
    <div
      className="grid size-full place-items-center"
      style={{
        background: glass
          ? cover + " center / cover"
          : pixel
            ? "#251d38"
            : arrow
              ? "#d1c4fa"
              : wave
                ? "#b3e8fa"
                : eye
                  ? "#ffb6a4"
                  : "#143d34",
      }}
      onPointerMove={(e) => {
        if (!(eye || glass)) return;
        const r = e.currentTarget.getBoundingClientRect();
        aim([
          ((e.clientX - r.left) / r.width) * 100 - 50,
          ((e.clientY - r.top) / r.height) * 64 - 32,
        ]);
      }}
    >
      <button
        aria-pressed={on}
        onClick={() => set(!on)}
        className="relative flex h-[18cqw] w-[60cqw] cursor-pointer items-center justify-center text-[5cqw] font-bold tracking-tight outline-offset-4 transition-transform active:scale-95"
        style={{ transitionDuration: time }}
      >
        {glass ? (
          <span
            className="relative grid size-full place-items-center overflow-hidden rounded-full border border-white/70 text-white shadow-[inset_0_0_3cqw_#fff9,0_2cqw_5cqw_#0004] transition-all"
            style={{
              scale: on ? 0.88 : 1,
              backgroundImage:
                "radial-gradient(circle at " +
                (50 + x) +
                "% " +
                (50 + y) +
                "%, #fff8, #ffffff15 42%)," +
                cover,
              backgroundSize: "cover,128cqw auto",
              backgroundPosition:
                "center, " + (50 - x * 0.12) + "% " + (50 - y * 0.12) + "%",
              transitionDuration: time,
            }}
          >
            {on ? "Ⅱ Pause" : "▶ Play"}
          </span>
        ) : pixel ? (
          <span className="relative grid size-full grid-cols-12 grid-rows-4 overflow-hidden rounded-[1.4cqw] bg-[#484161]">
            {Array.from({ length: 48 }, (_, i) => (
              <span
                key={i}
                className="scale-105 bg-[#d5fb5c] transition-transform"
                style={{
                  transform: on ? "scale(1)" : "scale(0)",
                  transitionDuration: duration * 0.25 + "ms",
                  transitionDelay:
                    (reduced
                      ? 0
                      : (duration *
                          ((on ? i % 12 : 11 - (i % 12)) + ((i * 7) % 4))) /
                        20) + "ms",
                }}
              />
            ))}
            <span
              className="absolute inset-0 grid place-items-center font-mono transition-colors"
              style={{
                color: on ? "black" : "white",
                transitionDuration: time,
              }}
            >
              {on ? "READY ✓" : "START +"}
            </span>
          </span>
        ) : arrow ? (
          <span className="relative flex size-full items-center rounded-full bg-black pl-[6cqw]">
            <span
              className="absolute inset-y-[1cqw] right-[1cqw] rounded-full bg-[#feea57] transition-all"
              style={{
                width: on ? "58cqw" : "16cqw",
                transitionDuration: time,
              }}
            />
            <span
              className="relative transition-colors"
              style={{
                color: on ? "black" : "white",
                transitionDuration: time,
              }}
            >
              {on ? "Joined" : "Join now"}
            </span>
            <span
              className="absolute right-[5cqw] text-[8cqw] transition-transform"
              style={{
                translate: on ? "1cqw -1cqw" : "0 0",
                transitionDuration: time,
              }}
            >
              ↗
            </span>
          </span>
        ) : wave ? (
          <span className="relative grid size-full place-items-center overflow-hidden rounded-full bg-white">
            <svg
              viewBox="0 0 120 28"
              className="absolute left-0 w-[120cqw] max-w-none transition-transform"
              style={{
                translate: on ? "-46cqw -1cqw" : "0 23cqw",
                transitionDuration: time,
              }}
            >
              <path
                d="M0 3q6-5 12 0t12 0t12 0t12 0t12 0t12 0t12 0t12 0t12 0t12 0v26H0Z"
                fill="#2133e8"
              />
            </svg>
            <span
              className="relative transition-colors"
              style={{
                color: on ? "white" : "#2133e8",
                transitionDuration: time,
              }}
            >
              {on ? "Subscribed ✓" : "Subscribe"}
            </span>
          </span>
        ) : eye ? (
          <span className="flex size-full items-center justify-center gap-[3cqw] rounded-full bg-[#262238] text-white">
            {on ? "Got it!" : "Look here"}
            <span className="flex">
              {[8, 16].map((cx) => {
                const d = Math.max(1, Math.hypot(x - cx, y));
                return (
                  <span
                    key={cx}
                    className="grid size-[8cqw] place-items-center rounded-full bg-white transition-transform"
                    style={{
                      scale: on ? "1 .1" : "1 1",
                      transitionDuration: time,
                    }}
                  >
                    <span
                      className="size-[4cqw] rounded-full bg-black"
                      style={{
                        translate:
                          (1.9 * (x - cx)) / d + "cqw " + (1.9 * y) / d + "cqw",
                      }}
                    />
                  </span>
                );
              })}
            </span>
          </span>
        ) : (
          <>
            <span
              className="grid h-full w-[41cqw] place-items-center rounded-full bg-[#efeee2] transition-transform"
              style={{
                translate: on ? "19cqw 0" : "0 0",
                transitionDuration: time,
              }}
            >
              {on ? "Saved" : "Save file"}
            </span>
            <span
              className="ml-[1cqw] grid size-[18cqw] place-items-center rounded-full bg-[#cbfc62] text-[8cqw] transition-transform"
              style={{
                translate: on ? "-42cqw 0" : "0 0",
                rotate: on ? "360deg" : "0deg",
                transitionDuration: time,
              }}
            >
              {on ? "✓" : "↓"}
            </span>
          </>
        )}
      </button>
    </div>
  );
}
