import { useState } from "react";
import { clamp, colors, type ExampleProps } from "./types";
export default function Pointer({ variant: v, duration }: ExampleProps) {
  const [pos, set] = useState([0.56, 0.48]);
  const [active, activate] = useState(false);
  const [x, y] = pos;
  const cursor = v.includes("cursor");
  const rows =
    v === "cursor-image-reveal" ||
    v === "subtle-content-shift" ||
    v === "hover-inversion";
  const [dx, dy] = [(x - 0.5) * 28, (y - 0.5) * 28];
  const row = Math.min(2, Math.max(0, Math.floor((y - 0.2) * 4)));
  const follow = {
    transitionDuration: duration * 0.35 + "ms",
    left: x * 100 + "%",
    top: y * 100 + "%",
  };
  const art = (
    <span className="grid size-full place-items-center bg-linear-135 from-[#ffb28d] via-[#fc6753] to-[#5833bf]">
      <span className="size-[17cqw] rounded-full bg-[#fff4c2] shadow-[0_3cqw_5cqw_#8d1f6350]" />
    </span>
  );
  return (
    <button
      className={
        "relative grid size-full touch-pan-y place-items-center overflow-hidden text-[6cqw] font-semibold tracking-tight " +
        (cursor || v.includes("spotlight")
          ? "bg-[#151224] text-white"
          : "bg-[#e5e0ff] text-zinc-900")
      }
      aria-label="Move pointer or use arrow keys"
      onPointerMove={(e) => {
        const r = e.currentTarget.getBoundingClientRect();
        activate(true);
        set([
          clamp((e.clientX - r.left) / r.width),
          clamp((e.clientY - r.top) / r.height),
        ]);
      }}
      onFocus={() => activate(true)}
      onBlur={() => activate(false)}
      onPointerLeave={() => {
        activate(false);
        set([0.56, 0.48]);
      }}
      onClick={() => activate((a) => !a)}
      onKeyDown={(e) => {
        if (e.key.startsWith("Arrow")) {
          e.preventDefault();
          activate(true);
          set([
            clamp(
              x +
                (Number(e.key === "ArrowRight") -
                  Number(e.key === "ArrowLeft")) *
                  0.18,
            ),
            clamp(
              y +
                (Number(e.key === "ArrowDown") - Number(e.key === "ArrowUp")) *
                  0.23,
            ),
          ]);
        }
      }}
    >
      {rows ? (
        <span className="mt-[6cqw] w-4/5">
          {["Identity", "Web design", "Motion"].map((s, i) => (
            <span
              key={s}
              className="flex h-[14cqw] items-center justify-between border-t border-current/30 px-[2cqw] text-[5cqw] transition-all"
              style={{
                transitionDuration: duration + "ms",
                background:
                  row === i && active && v === "hover-inversion"
                    ? "#151124"
                    : "transparent",
                color:
                  row === i && active && v === "hover-inversion"
                    ? "white"
                    : undefined,
                paddingLeft: row === i && active ? "7cqw" : undefined,
              }}
            >
              {s}
              <span>↗</span>
            </span>
          ))}
        </span>
      ) : cursor ? (
        <span className="flex gap-[8cqw]">
          {["A", "B", "C"].map((s) => (
            <span
              key={s}
              className="grid size-[18cqw] place-items-center rounded-full border border-white/40"
            >
              {s}
            </span>
          ))}
        </span>
      ) : v === "underline-sweep" ? (
        <span className="relative">
          Explore work ↗
          <span
            className="absolute bottom-0 left-0 h-[.8cqw] w-full origin-left bg-current transition-transform"
            style={{
              scale: active ? "1 1" : "0 1",
              transitionDuration: duration + "ms",
            }}
          />
        </span>
      ) : v === "image-reveal" ? (
        <span className="relative h-[38cqw] w-[58cqw] overflow-hidden rounded-[4cqw] bg-white">
          <span className="grid size-full place-items-center">Reveal ↗</span>
          <span
            className="absolute inset-0 transition-all"
            style={{
              clipPath:
                "circle(" +
                (active ? 80 : 0) +
                "% at " +
                x * 100 +
                "% " +
                y * 100 +
                "%)",
              transitionDuration: duration + "ms",
            }}
          >
            {art}
          </span>
        </span>
      ) : v === "magnetic-pull" ? (
        <span
          className="grid size-[24cqw] place-items-center rounded-full bg-[#633df5] text-white transition-transform"
          style={{
            translate: dx + "cqw " + dy + "cqw",
            transitionDuration: duration + "ms",
          }}
        >
          ✳
        </span>
      ) : (
        <span
          className="relative grid h-[37cqw] w-[61cqw] place-items-center overflow-hidden rounded-[4cqw] border border-white/30 text-white shadow-xl transition-all"
          style={{
            transitionDuration: duration * 0.5 + "ms",
            transform:
              v.includes("tilt") || v === "perspective-card"
                ? "perspective(80cqw) rotateX(" +
                  -dy * 1.8 +
                  "deg) rotateY(" +
                  dx * 2 +
                  "deg)"
                : "none",
            background: v.includes("spotlight")
              ? "#282341"
              : v === "background-inversion" && active
                ? "#17121f"
                : "#6744fb",
          }}
        >
          {v.includes("spotlight") && (
            <span
              className="absolute size-[54cqw] -translate-1/2 rounded-full bg-radial from-[#9867ff] to-transparent transition-all"
              style={follow}
            />
          )}
          <span className="relative text-[8cqw]">
            {v.includes("spotlight")
              ? "Light"
              : v === "background-inversion"
                ? "Invert"
                : v === "perspective-card"
                  ? "Orbit®"
                  : "Tilt"}
          </span>
        </span>
      )}
      {v === "cursor-image-reveal" && (
        <span
          className="absolute h-[22cqw] w-[30cqw] -translate-1/2 rotate-6 overflow-hidden rounded-[2cqw] transition-all"
          style={{ ...follow, filter: "hue-rotate(" + row * 100 + "deg)" }}
        >
          {art}
        </span>
      )}
      {v === "cursor-trail" &&
        colors.map((color, i) => (
          <span
            key={i}
            className="absolute size-[5cqw] -translate-1/2 rounded-full transition-all"
            style={{
              ...follow,
              background: color,
              transitionDuration: duration * (1 - i * 0.2) + "ms",
              marginLeft: active ? 0 : i * 4 - 14 + "cqw",
            }}
          />
        ))}
      {v === "blob-cursor" && (
        <span
          className="absolute size-[24cqw] -translate-1/2 bg-[#c5ef6c] mix-blend-difference transition-all"
          style={{
            ...follow,
            borderRadius: x > 0.5 ? "40% 65% 50% 72%" : "65% 30% 70% 42%",
          }}
        />
      )}
      {v === "magnetic-cursor" && (
        <span
          className="absolute size-[22cqw] -translate-1/2 rounded-full border-[1cqw] border-[#d2fa68] transition-all"
          style={{
            ...follow,
            left: 24 + 26 * Math.round(clamp((x - 0.24) / 0.52) * 2) + "%",
            top: "50%",
          }}
        />
      )}
    </button>
  );
}
