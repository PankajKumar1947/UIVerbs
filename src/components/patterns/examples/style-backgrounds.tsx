import { useIntensity } from "./intensity";
import { useState, useRef, useEffect } from "react";
import { type ExampleProps, colors, clamp } from "./types";
export default function StyleBackgrounds({
  variant: v,
  playing,
  reduced,
  level,
}: ExampleProps) {
  const { value, control } = useIntensity(level);
  const [[x, y], set] = useState([52, 44]),
    ref = useRef<HTMLDivElement>(null),
    wire = v === "wireframe",
    grid = v === "animated-grid",
    dots = v === "particle-field",
    orbs = v === "floating-orbs",
    size = 22 - value * 0.16;
  useEffect(() => {
    if (reduced || !ref.current) return;
    const a = ref.current.animate(
      grid
        ? [
            { translate: "0px 0px" },
            { translate: size + "cqw " + size + "cqw" },
          ]
        : [{ rotate: "0deg" }, { rotate: "360deg" }],
      { duration: grid ? 6000 : 28000, iterations: Infinity },
    );
    return () => a.cancel();
  }, [reduced, grid, size]);
  useEffect(() => {
    for (const a of ref.current?.getAnimations() ?? [])
      playing ? a.play() : a.pause();
  }, [playing, reduced, size]);
  return (
    <div
      className="relative grid size-full place-items-center overflow-hidden bg-[#10142b] text-white"
      tabIndex={0}
      role="group"
      aria-label="Move the background with arrow keys"
      onKeyDown={(e) => {
        if (e.target !== e.currentTarget || !e.key.startsWith("Arrow")) return;
        e.preventDefault();
        set([
          100 *
            clamp(
              (x +
                (e.key === "ArrowLeft" ? -5 : e.key === "ArrowRight" ? 5 : 0)) /
                100,
            ),
          100 *
            clamp(
              (y + (e.key === "ArrowUp" ? -5 : e.key === "ArrowDown" ? 5 : 0)) /
                100,
            ),
        ]);
      }}
      onPointerMove={(e) => {
        if ((e.target as HTMLElement).closest("input")) return;
        const r = e.currentTarget.getBoundingClientRect();
        set([
          (100 * (e.clientX - r.left)) / r.width,
          (100 * (e.clientY - r.top)) / r.height,
        ]);
      }}
    >
      <div
        className="absolute inset-0"
        style={{
          background:
            "radial-gradient(ellipse at " +
            x +
            "% " +
            y +
            "%, " +
            (v === "aurora"
              ? "#46efc5, #864bff " +
                value * 0.36 +
                "%, transparent 60%), radial-gradient(ellipse at 15% 90%,#7845ef,transparent 60%)"
              : v === "noise"
                ? "#ffaf84,#833d9a)"
                : "#594aba,transparent 65%)"),
        }}
      />
      {v === "noise" && (
        <svg className="absolute size-full" style={{ opacity: value / 100 }}>
          <filter id="uv-grain">
            <feTurbulence baseFrequency=".8" numOctaves="3" />
          </filter>
          <rect width="100%" height="100%" filter="url(#uv-grain)" />
        </svg>
      )}
      {v === "background-blur" && (
        <div
          className="absolute inset-0"
          style={{ filter: "blur(" + value * 0.16 + "cqw)" }}
        >
          <span
            className="absolute size-[40cqw] -translate-1/2 rounded-full bg-orange-400"
            style={{ left: x + "%", top: y + "%" }}
          />
          <span className="absolute bottom-0 left-1/4 size-[35cqw] rounded-full bg-fuchsia-500" />
        </div>
      )}
      {(wire || dots || orbs || grid) && (
        <div
          ref={ref}
          className="absolute grid size-[210cqw] -translate-1/2 place-items-center"
          style={{
            left: x + "%",
            top: y + "%",
            backgroundImage: grid
              ? "linear-gradient(#88defc66 1px,transparent 1px),linear-gradient(90deg,#88defc66 1px,transparent 1px)"
              : undefined,
            backgroundSize: size + "cqw " + size + "cqw",
          }}
        >
          {!grid &&
            Array.from(
              {
                length: Math.round(4 + value * (dots ? 2 : wire ? 0.3 : 0.12)),
              },
              (_, k) => (
                <span
                  className="absolute rounded-full"
                  key={k}
                  style={
                    wire
                      ? {
                          width: "65cqw",
                          height: "30cqw",
                          border: "1px solid #83f8df90",
                          rotate: k * 137 + "deg",
                        }
                      : {
                          width:
                            (dots ? 0.3 + (k % 4) * 0.16 : 6 + (k % 6) * 3) +
                            "cqw",
                          aspectRatio: 1,
                          background: dots
                            ? "white"
                            : "radial-gradient(at 28% 20%,white," +
                              colors[k % 5] +
                              ",#21234f)",
                          transform:
                            "rotate(" +
                            k * 137.5 +
                            "deg) translateX(" +
                            (7 + ((k * 17) % 53)) +
                            "cqw)",
                        }
                  }
                />
              ),
            )}
        </div>
      )}
      <b className="pointer-events-none relative text-[11cqw] tracking-tight drop-shadow-lg">
        Orbit
      </b>
      <div className="absolute bottom-[3cqw] flex rounded-full bg-black/50 px-[4cqw] py-[1cqw]">
        {control}
      </div>
    </div>
  );
}
