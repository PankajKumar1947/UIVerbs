import { useState } from "react";
import { colors, type ExampleProps, clamp } from "./types";
export default function Spatial({ variant: v, duration }: ExampleProps) {
  const [p, set] = useState(0.48);
  const speed = { transitionDuration: duration * 0.25 + "ms" };
  const morph = v === "shape-morph";
  const path = "M15 66 C12 -8 50 108 60 32 S94 58 105 42 S135 16 145 60";
  return (
    <div
      className="relative grid size-full touch-pan-y place-items-center bg-[#18162b] pb-[5cqw] text-white"
      onPointerDown={(e) => {
        if (e.target instanceof HTMLInputElement) return;
        e.currentTarget.setPointerCapture(e.pointerId);
      }}
      onPointerMove={(e) => {
        if (e.currentTarget.hasPointerCapture(e.pointerId)) {
          const r = e.currentTarget.getBoundingClientRect();
          set(clamp((e.clientX - r.left) / r.width));
        }
      }}
    >
      {v === "product-rotation" ? (
        <div
          className="relative size-[26cqw] transform-3d transition-transform"
          style={{
            ...speed,
            transform:
              "perspective(140cqw) rotateX(-20deg) rotateY(" + p * 360 + "deg)",
          }}
        >
          {[
            "rotateY(0deg)",
            "rotateY(90deg)",
            "rotateY(180deg)",
            "rotateY(270deg)",
            "rotateX(90deg)",
            "rotateX(-90deg)",
          ].map((axis, i) => (
            <div
              key={axis}
              className="absolute inset-0 grid place-items-center border border-white/40 text-[6cqw] font-black text-black/65"
              style={{
                background: colors[i % 5],
                transform: axis + " translateZ(13cqw)",
              }}
            >
              {["FORM", "◉", "NO. 1", "✦", "✳", "+"][i]}
            </div>
          ))}
        </div>
      ) : v === "perspective-carousel" || v === "horizontal-carousel" ? (
        colors.map((c, i) => {
          const d = i - 4 * p;
          return (
            <div
              key={i}
              className="absolute grid h-[31cqw] w-[23cqw] place-items-center rounded-[3cqw] text-[8cqw] font-bold text-black transition-all"
              style={{
                ...speed,
                background: c,
                transform:
                  "perspective(120cqw) translateX(" +
                  d * 27 +
                  "cqw) rotateY(" +
                  (v === "horizontal-carousel" ? 0 : d * -28) +
                  "deg) scale(" +
                  (v === "horizontal-carousel" ? 1 : 1 - Math.abs(d) * 0.13) +
                  ")",
              }}
            >
              0{i + 1}
            </div>
          );
        })
      ) : (
        <svg className="w-[86%]" viewBox="0 0 160 88">
          {v === "particle-morph" ? (
            Array.from({ length: 90 }, (_, i) => {
              const a = (i * 2 * Math.PI) / 90;
              return (
                <circle
                  key={i}
                  className="transition-all"
                  style={speed}
                  r="1.7"
                  fill={colors[i % 5]}
                  cx={80 + ((i % 15) - 7) * 8 * (1 - p) + Math.cos(a) * 34 * p}
                  cy={
                    44 +
                    (Math.floor(i / 15) - 2.5) * 10 * (1 - p) +
                    Math.sin(a) * 34 * p
                  }
                />
              );
            })
          ) : morph ? (
            <polygon
              className="transition-all"
              style={speed}
              fill="#ddfb60"
              points={Array.from({ length: 16 }, (_, i) => {
                const a = (i * Math.PI) / 8,
                  r = i % 2 ? 32 - 19 * p : 33;
                return [80 + Math.cos(a) * r, 44 + Math.sin(a) * r].join(",");
              }).join(" ")}
            />
          ) : (
            <>
              <path d={path} fill="none" stroke="#45415f" strokeWidth="5" />
              <path
                d={path}
                fill="none"
                stroke="#befad1"
                strokeWidth="5"
                strokeLinecap="round"
                pathLength="1"
                strokeDasharray="1"
                strokeDashoffset={v === "stroke-erase" ? p : 1 - p}
                className="transition-all"
                style={speed}
              />
            </>
          )}
        </svg>
      )}
      <input
        className="absolute bottom-[5cqw] w-3/5 accent-violet-400"
        aria-label="Scrub position"
        type="range"
        min="0"
        max="100"
        value={Math.round(p * 100)}
        onChange={(e) => set(+e.target.value / 100)}
      />
    </div>
  );
}
