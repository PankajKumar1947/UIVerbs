import { useState, useRef, useEffect } from "react";
import type { ExampleProps } from "./types";
import { families } from "@/lib/example-families";
const samples = [
  "Daylight",
  "Ascend",
  "Lucid",
  "Motion",
  "One by one",
  "Sequence",
  "Uncover",
  "Hello, UI",
  "Orbit",
  "Zoom",
  "Elastic",
];
const palette = [
  ["#352761", "#e5dcff"],
  ["#f95730", "#211520"],
  ["#c8e2fc", "#183361"],
  ["#151515", "#daf74b"],
  ["#f6c7d9", "#581230"],
];
export default function Text({ variant, duration, reduced }: ExampleProps) {
  const index = families.text.indexOf(variant);
  const [value, edit] = useState(samples[index]);
  const ref = useRef<HTMLButtonElement>(null);
  const words = variant === "word-stagger";
  const parts = words
    ? value.split(/(\s+)/)
    : ["fade-in", "slide-up", "scale-reveal", "blur-reveal"].includes(variant)
      ? [value]
      : Array.from(value);
  function run() {
    const nodes = ref.current!.querySelectorAll("span");
    nodes.forEach((el, i) => {
      el.getAnimations().forEach((a) => a.cancel());
      if (reduced) return;
      const start: Record<string, Keyframe> = {
        "fade-in": { opacity: 0 },
        "slide-up": { transform: "translateY(100%)", opacity: 0 },
        "blur-reveal": { filter: "blur(16px)", opacity: 0.05 },
        "split-text": {
          transform: "translateY(" + (i % 2 ? 110 : -110) + "%)",
        },
        "word-stagger": { opacity: 0, transform: "translateY(.6em)" },
        "character-stagger": { opacity: 0, transform: "translateY(-.7em)" },
        "mask-reveal": { clipPath: "inset(100% 0 0 0)" },
        typewriter: { opacity: 0 },
        "rotation-reveal": { transform: "rotate(-100deg)", opacity: 0 },
        "scale-reveal": { transform: "scale(.15)", opacity: 0 },
        "kinetic-typography": {
          transform: "scale(.55,1.55) translateY(.25em)",
        },
      };
      const type = variant === "typewriter";
      const delay = ((duration * i) / nodes.length) * (type ? 1 : 0.55);
      const frames = [
        start[variant],
        ...(index === 10 ? [{ transform: "scale(1.2,.7)", offset: 0.6 }] : []),
        { opacity: 1, transform: "none", filter: "none", clipPath: "inset(0)" },
      ];
      el.animate(frames, {
        duration: type ? 1 : duration * (nodes.length > 1 ? 0.55 : 1),
        delay,
        fill: "backwards",
        easing: "cubic-bezier(.2,.8,.3,1)",
      });
    });
  }
  useEffect(() => {
    run();
  }, [duration]);
  const [background, color] = palette[index % palette.length];
  return (
    <div
      className="relative grid size-full place-items-center"
      style={{ background, color }}
    >
      <button
        ref={ref}
        className="max-w-[95%] overflow-hidden py-[2cqw] font-bold tracking-tighter whitespace-pre"
        style={{
          fontSize: Math.min(15, 129 / Math.max(value.length, 1)) + "cqw",
        }}
        onClick={run}
        aria-label={"Replay " + value}
      >
        {parts.map((s, i) => (
          <span key={i + s} className="inline-block origin-bottom">
            {s}
          </span>
        ))}
        {index === 7 && "▎"}
      </button>
      <div className="absolute bottom-[4cqw] flex items-center gap-2 rounded-full border border-current/30 px-[3cqw] py-[1.4cqw] text-[3.6cqw]">
        <input
          className="w-[34cqw]"
          aria-label="Sample text"
          value={value}
          placeholder="Enter text"
          maxLength={22}
          onChange={(e) => edit(e.target.value)}
          onKeyDown={(e) => {
            if (e.key === "Enter") run();
          }}
        />
        <button
          onClick={run}
          className="border-l border-current/30 pl-2 font-semibold"
        >
          Replay ↗
        </button>
      </div>
    </div>
  );
}
