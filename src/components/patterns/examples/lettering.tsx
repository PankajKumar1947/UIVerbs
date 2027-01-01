import { useRef, useState, useEffect } from "react";
import type { ExampleProps } from "./types";
const words: Record<string, string[]> = {
  "rgb-glitch-text": ["Signal", "#141220", "#fef8fb"],
  "wave-text": ["Wavy", "#c4e9ff", "#1547dc"],
  "diagonal-text-reveal": ["Offset", "#fe5d28", "#25142c"],
  "block-out-text-reveal": ["Studio", "#222122", "#ffecad"],
  "rolling-text": ["Roller", "#d2fa4d", "#1d261c"],
  "3d-tube-text": ["Twist", "#321c8e", "#f0dbff"],
  "highlighter-text-reveal": ["Notice", "#f6ebd5", "#24232a"],
  "dither-text-reveal": ["Raster", "#262934", "#ffac78"],
};
export default function Lettering({
  variant: v,
  reduced,
  duration,
}: ExampleProps) {
  const [sample, bg, color] = words[v],
    [text, set] = useState(sample),
    [replay, go] = useState(0),
    ref = useRef<HTMLDivElement>(null);
  const chars = Array.from(
    new Intl.Segmenter(undefined, { granularity: "grapheme" }).segment(
      text || sample,
    ),
    (s) => s.segment,
  );
  const roll = v === "rolling-text",
    block = v === "block-out-text-reveal",
    mark = v === "highlighter-text-reveal";
  useEffect(() => {
    const root = ref.current!;
    if (reduced) return;
    const animations: Animation[] = [];
    function animate(
      target: Element,
      frames: Keyframe[],
      delay = 0,
      easing = "cubic-bezier(.3,.05,.2,1)",
    ) {
      animations.push(
        target.animate(frames, { duration, fill: "backwards", delay, easing }),
      );
    }
    if (v === "rgb-glitch-text")
      animate(
        root,
        [0, 1, -0.4, 0.6, -0.15, 0].map((x) => ({
          translate: x + "cqw 0",
          textShadow: x * 1.6 + "cqw 0 #ff2347, " + -x * 1.6 + "cqw 0 #17ffff",
        })),
        0,
        "steps(2,end)",
      );
    else if (v === "diagonal-text-reveal")
      animate(root, [
        {
          clipPath: "polygon(-40% 0,-20% 0,-40% 100%,-60% 100%)",
          translate: "0 20%",
        },
        {
          clipPath: "polygon(-40% 0,125% 0,105% 100%,-60% 100%)",
          translate: "0 0",
        },
      ]);
    else if (mark)
      animate(root.firstElementChild!, [{ scale: "0 1" }, { scale: "1 1" }]);
    else if (v === "dither-text-reveal")
      animate(
        root,
        [12, 8, 5, 3, 2, 1].map((n) => ({
          maskImage:
            "radial-gradient(black " + (70 - 4 * n) + "%,transparent 72%)",
          maskSize: n * 0.5 + "cqw " + n * 0.5 + "cqw",
          filter: "blur(" + n * 0.08 + "cqw)",
        })),
        0,
        "linear",
      );
    else
      Array.from(root.children).forEach((el, i) => {
        const delay = i * duration * 0.07;
        if (block) {
          animate(
            el.firstElementChild!,
            [
              { opacity: 0 },
              { opacity: 0, offset: 0.49 },
              { opacity: 1, offset: 0.5 },
              { opacity: 1 },
            ],
            delay,
            "linear",
          );
          animate(
            el.lastElementChild!,
            [
              { clipPath: "inset(0 100% 0 0)" },
              { clipPath: "inset(0)", offset: 0.46 },
              { clipPath: "inset(0)", offset: 0.54 },
              { clipPath: "inset(0 0 0 100%)" },
            ],
            delay,
            "linear",
          );
        } else if (roll)
          animate(
            el.firstElementChild!,
            [{ translate: "0 0" }, { translate: "0 -50%" }],
            delay,
          );
        else if (v === "wave-text")
          animate(
            el,
            [0, -0.32, 0.1, -0.04, 0].map((n) => ({
              translate: "0 " + n + "em",
            })),
            delay,
            "ease-in-out",
          );
        else
          animate(
            el,
            [
              { transform: "rotateX(-90deg)" },
              { transform: "rotateX(9deg)", offset: 0.75 },
              { transform: "rotateX(0deg)" },
            ],
            delay,
          );
      });
    return () => animations.forEach((a) => a.cancel());
  }, [v, duration, text, reduced, replay, block, roll, mark]);
  return (
    <div
      className="relative grid size-full place-items-center"
      style={{ background: bg, color }}
    >
      <div
        ref={ref}
        aria-hidden="true"
        className="relative isolate flex leading-[1.1] font-black tracking-[-.065em] whitespace-pre [perspective:70cqw]"
        style={{
          fontSize: Math.min(22, 128 / chars.length) + "cqw",
          fontFamily: mark ? "Georgia,serif" : undefined,
        }}
      >
        {mark && (
          <span
            className="absolute inset-x-0 top-[48%] -z-10 h-[44%] origin-left -rotate-3 bg-[#d0fd25]"
            style={{
              clipPath:
                "polygon(0 12%,96% 0,100% 8%,98% 47%,100% 94%,6% 100%,1% 92%,3% 54%)",
            }}
          />
        )}
        {chars.map((c, i) => (
          <span
            key={i}
            className={
              "relative block " +
              (roll ? "h-[1.1em] overflow-hidden px-[.035em]" : "")
            }
            style={{
              transformOrigin: "center center -.55em",
              backfaceVisibility: "hidden",
            }}
          >
            {roll ? (
              <span className="block">
                {c}
                <br />
                {c}
              </span>
            ) : block ? (
              <>
                <span>{c}</span>
                <span className="absolute inset-0 bg-[#ff6c45] [clip-path:inset(0_0_0_100%)]" />
              </>
            ) : (
              c
            )}
          </span>
        ))}
      </div>
      <div className="absolute bottom-[4cqw] flex items-center gap-[2cqw] text-[3.5cqw]">
        <input
          className="w-[35cqw] rounded-full border border-current/40 px-[3cqw] py-[1cqw]"
          aria-label="Edit headline"
          value={text}
          placeholder={sample}
          maxLength={16}
          onChange={(e) => set(e.target.value)}
        />
        <button
          className="rounded-full border border-current/40 px-[3cqw] py-[1cqw]"
          onClick={() => go((n) => n + 1)}
        >
          Replay ↻
        </button>
      </div>
    </div>
  );
}
