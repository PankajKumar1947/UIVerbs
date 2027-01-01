import { useRef, useState } from "react";
import { clamp, type ExampleProps } from "./types";
export default function Hero({
  variant: v,
  duration,
  playing,
  reduced,
}: ExampleProps) {
  const [point, set] = useState([0.73, 0.51]);
  const button = useRef<HTMLButtonElement>(null);
  const ambient = v.startsWith("floating");
  function replay() {
    if (ambient) {
      set(point[0] > 0.6 ? [0.42, 0.68] : [0.74, 0.42]);
      return;
    }
    button.current!.querySelectorAll("[data-piece]").forEach((el, i) => {
      if (reduced) return;
      el.animate(
        [
          {
            opacity: 0,
            transform:
              v === "split-screen-slide-in"
                ? "translateX(" + (i ? 100 : -100) + "%)"
                : "translateY(75%)",
          },
          { opacity: 1, transform: "none" },
        ],
        {
          duration,
          delay: v === "staggered-headline" ? i * duration * 0.22 : 0,
          fill: "backwards",
          easing: "ease-out",
        },
      );
    });
  }
  return (
    <button
      ref={button}
      className={
        "relative flex size-full touch-pan-y items-center overflow-hidden px-[8cqw] text-left " +
        (v === "floating-orb"
          ? "bg-[#161330] text-white"
          : v === "dashboard-rise"
            ? "bg-[#c6dbfa]"
            : "bg-[#ffdfbd]")
      }
      onClick={(e) => {
        if (!ambient || !e.detail) replay();
      }}
      onPointerDown={(e) => {
        if (ambient) e.currentTarget.setPointerCapture(e.pointerId);
      }}
      onPointerMove={(e) => {
        if (ambient && e.currentTarget.hasPointerCapture(e.pointerId)) {
          const r = e.currentTarget.getBoundingClientRect();
          set([
            clamp((e.clientX - r.left) / r.width),
            clamp((e.clientY - r.top) / r.height),
          ]);
        }
      }}
      onKeyDown={(e) => {
        if (ambient && e.key.startsWith("Arrow")) {
          e.preventDefault();
          set([
            clamp(
              point[0] +
                (Number(e.key === "ArrowRight") -
                  Number(e.key === "ArrowLeft")) *
                  0.08,
            ),
            clamp(
              point[1] +
                (Number(e.key === "ArrowDown") - Number(e.key === "ArrowUp")) *
                  0.08,
            ),
          ]);
        }
      }}
    >
      {ambient ? (
        <>
          <span className="text-[8cqw] leading-none font-bold tracking-tighter">
            Space to
            <br />
            think.
          </span>
          <span
            className="absolute -translate-1/2"
            style={{ left: point[0] * 100 + "%", top: point[1] * 100 + "%" }}
          >
            <span
              className="block animate-bounce"
              style={{
                animationDuration: duration * 4 + "ms",
                animationPlayState: playing ? "running" : "paused",
              }}
            >
              {v === "floating-orb" ? (
                <span className="block size-[32cqw] rounded-full bg-radial-[at_30%_20%] from-pink-50 via-violet-500 to-indigo-950 shadow-[0_0_12cqw_#8874ff]" />
              ) : (
                <span className="flex flex-col gap-[2cqw]">
                  {["✷   New brief", "✓   Approved", "↗   Shared"].map(
                    (t, i) => (
                      <span
                        className="rounded-[2cqw] bg-white px-[3cqw] py-[2cqw] text-[4cqw] shadow-md"
                        style={{ translate: i % 2 ? "4cqw" : "0" }}
                        key={t}
                      >
                        {t}
                      </span>
                    ),
                  )}
                </span>
              )}
            </span>
          </span>
        </>
      ) : v === "dashboard-rise" ? (
        <>
          <b className="absolute top-[14cqw] text-[6cqw] tracking-tight">
            See the big picture.
          </b>
          <span
            data-piece
            className="absolute top-[26cqw] flex w-[84cqw] items-end gap-[2cqw] rounded-t-[4cqw] bg-white p-[5cqw] shadow-xl"
          >
            {[12, 17, 8, 22, 15, 27, 20, 30].map((n, i) => (
              <span
                className="flex-1 rounded-t-[1cqw] bg-[#5a42df]"
                key={i}
                style={{ height: n + "cqw" }}
              />
            ))}
          </span>
        </>
      ) : v === "staggered-headline" ? (
        <span className="text-[12cqw] leading-[.93] font-bold tracking-tighter">
          {["Design.", "Build.", "Repeat."].map((word) => (
            <span className="block" key={word} data-piece>
              {word}
            </span>
          ))}
        </span>
      ) : (
        <>
          <b data-piece className="text-[8cqw] tracking-tighter">
            New
            <br />
            directions.
          </b>
          <span
            data-piece
            className="absolute inset-y-0 right-0 grid w-[47%] place-items-center bg-[#ff6843] text-[32cqw]"
          >
            ✳
          </span>
        </>
      )}
    </button>
  );
}
