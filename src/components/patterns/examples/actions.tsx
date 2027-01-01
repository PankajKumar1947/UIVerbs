import { useState, useRef, useEffect } from "react";
import { colors, type ExampleProps } from "./types";
const transitions: Record<string, string> = {
  "curtain-reveal": "inset(0 50% 0 50%)",
  "liquid-wipe": "ellipse(80% 0% at 40% 110%)",
  "circular-reveal": "circle(0% at 70% 50%)",
};
export default function Actions({ variant: v, duration }: ExampleProps) {
  const [on, set] = useState(false);
  const [busy, wait] = useState(false);
  const timer = useRef(0);
  useEffect(() => () => clearTimeout(timer.current), []);
  const time = { transitionDuration: duration + "ms" };
  function tap() {
    if (v === "loading-to-success" && !on && !busy) {
      wait(true);
      timer.current = window.setTimeout(() => {
        set(true);
        wait(false);
      }, duration);
      return;
    }
    set(!on);
  }
  const page = !!transitions[v] || ["shared-element", "crossfade"].includes(v);
  const base =
    "relative flex items-center justify-center overflow-hidden rounded-full px-[7cqw] py-[4cqw] text-[5cqw] font-bold shadow-lg transition-all";
  const success = v === "button-success" || v === "loading-to-success";
  return (
    <button
      aria-label={v.replaceAll("-", " ")}
      aria-pressed={on}
      disabled={busy}
      onClick={tap}
      className="relative grid size-full place-items-center overflow-hidden"
      style={{
        background: page
          ? "#ecedfa"
          : v === "like-burst"
            ? "#ffe1ea"
            : v === "toggle-bounce"
              ? "#202333"
              : v === "flip-card"
                ? "#d7eee4"
                : "#cdc5fb",
      }}
    >
      {page && (
        <>
          <span className="absolute top-[20%] left-[10%] text-[4cqw] font-bold">
            Projects / 03
          </span>
          {colors.slice(0, 3).map((c, i) => (
            <span
              key={c}
              className="absolute top-[38%] grid h-[41%] w-[24%] place-items-center rounded-[3cqw] text-[12cqw]"
              style={{ background: c, left: 10 + i * 28 + "%" }}
            >
              {["✳", "◐", "✦"][i]}
            </span>
          ))}
          <span
            className="absolute grid size-full place-content-center bg-[#ff915c] transition-all"
            style={{
              ...time,
              clipPath: transitions[v]
                ? on
                  ? v === "curtain-reveal"
                    ? "inset(0 0% 0 0)"
                    : v === "liquid-wipe"
                      ? "ellipse(160% 160% at 40% 110%)"
                      : "circle(130% at 70% 50%)"
                  : transitions[v]
                : undefined,
              opacity: v === "crossfade" ? Number(on) : 1,
              transform:
                v === "shared-element" && !on
                  ? "translateY(8.5%) scale(.24,.41)"
                  : "none",
              borderRadius: v === "shared-element" && !on ? "10cqw" : "0",
            }}
          >
            <span className="text-[16cqw]">◐</span>
            <b style={{ opacity: Number(on) }}>Solar · Back ↙</b>
          </span>
        </>
      )}
      {v === "like-burst" && (
        <>
          <span
            className="text-[23cqw] transition-all"
            style={{
              ...time,
              color: on ? "#ed2754" : "#ac8592",
              scale: on ? "1.18" : "1",
            }}
          >
            ♥
          </span>
          {Array.from({ length: 12 }, (_, i) => (
            <i
              key={i}
              className="absolute size-[2.5cqw] rounded-full transition-all"
              style={{
                ...time,
                background: colors[i % 5],
                opacity: Number(on),
                transform:
                  "rotate(" +
                  i * 30 +
                  "deg) translateY(" +
                  (on ? -20 : 0) +
                  "cqw)",
              }}
            />
          ))}
        </>
      )}
      {(v === "toggle-bounce" || v === "spring-snap") && (
        <span
          className="flex w-[48cqw] rounded-full p-[2cqw] shadow-inner transition-colors"
          style={{ ...time, background: on ? "#60e2a8" : "#797793" }}
        >
          <span
            className="grid size-[18cqw] place-items-center rounded-full bg-white text-[7cqw] shadow-lg transition-transform"
            style={{
              ...time,
              transitionTimingFunction: "cubic-bezier(.25,1.7,.5,1)",
              translate: on ? "26cqw 0" : "0 0",
            }}
          >
            {v === "spring-snap" ? "↔" : ""}
          </span>
        </span>
      )}
      {success && (
        <span
          className={base}
          style={{
            ...time,
            background: on ? "#126644" : "#211630",
            color: "white",
            width: on ? "20cqw" : "43cqw",
          }}
        >
          {on ? "✓" : busy ? "Saving…" : "Save file"}
        </span>
      )}
      {(v === "ripple" || v === "fill-sweep") && (
        <span className={base + " bg-[#241742] text-white"}>
          <span
            className="absolute inset-0 bg-[#8435fc] transition-all"
            style={{
              ...time,
              clipPath:
                v === "ripple"
                  ? "circle(" + (on ? 65 : 0) + "%)"
                  : "inset(0 " + (on ? 0 : 100) + "% 0 0)",
            }}
          />
          <span className="relative">{on ? "Again ↺" : "Try me ↗"}</span>
        </span>
      )}
      {v === "flip-card" && (
        <span
          className="relative h-[36cqw] w-[60cqw] transition-transform transform-3d"
          style={{
            ...time,
            transform: "perspective(120cqw) rotateY(" + (on ? 180 : 0) + "deg)",
          }}
        >
          {["✳  Studio", "hello@studio.co"].map((t, i) => (
            <span
              key={t}
              className="absolute inset-0 grid place-items-center rounded-[3cqw] text-[5cqw] font-bold shadow-lg backface-hidden"
              style={{
                background: i ? "#faf9ef" : "#155844",
                color: i ? "#155844" : "white",
                transform: "rotateY(" + 180 * i + "deg)",
              }}
            >
              {t}
            </span>
          ))}
        </span>
      )}
      {v === "expandable-card" && (
        <span
          className="flex w-[68cqw] flex-col overflow-hidden rounded-[4cqw] bg-white p-[5cqw] text-left shadow-lg transition-all"
          style={{ ...time, height: on ? "42cqw" : "17cqw" }}
        >
          <b className="mb-[4cqw] flex justify-between text-[5cqw]">
            Field notes <span>{on ? "−" : "+"}</span>
          </b>
          <span>
            Chapter 01
            <br />
            Choosing the right type scale for small screens.
          </span>
        </span>
      )}
      {v === "fan-deck" &&
        colors.map((c, i) => (
          <span
            key={c}
            className="absolute grid h-[32cqw] w-[23cqw] place-items-center rounded-[2cqw] text-[9cqw] shadow-lg transition-transform"
            style={{
              ...time,
              background: c,
              transformOrigin: "50% 110%",
              rotate: (i - 2) * (on ? 21 : 4) + "deg",
            }}
          >
            ✳
          </span>
        ))}
    </button>
  );
}
