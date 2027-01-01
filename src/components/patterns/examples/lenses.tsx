import { useState, useRef, useEffect } from "react";
import { Poster, printAt } from "./poster";
import { clamp, type ExampleProps } from "./types";
type Mark = { x: number; y: number; id: number };
export default function Lenses({
  variant: v,
  duration,
  reduced,
}: ExampleProps) {
  const [[x, y], set] = useState([61, 30]),
    [trail, stamp] = useState<Mark[]>([]),
    serial = useRef(0),
    timer = useRef<number>(0),
    last = useRef([-100, -100]);
  const draw = v === "scribble-cursor",
    photos = v === "image-trail-cursor",
    eye = v === "eyes-follow-cursor",
    dots = v === "dither-cursor",
    blend = v === "blend-mode-cursor",
    lens = v === "glass-lens-cursor";
  useEffect(() => () => clearTimeout(timer.current), []);
  function update(a: number, b: number) {
    const x = clamp(a / 100) * 100,
      y = clamp(b / 64) * 64;
    set([x, y]);
    if (
      !(draw || photos) ||
      Math.hypot(x - last.current[0], y - last.current[1]) < (photos ? 7 : 1)
    )
      return;
    last.current = [x, y];
    const mark = { x, y, id: ++serial.current };
    stamp((t) => [...t.slice(reduced ? t.length : draw ? -26 : -5), mark]);
    clearTimeout(timer.current);
    timer.current = window.setTimeout(
      () => {
        stamp([]);
        last.current = [-100, -100];
      },
      draw ? duration + 550 : duration * 3 + 400,
    );
  }
  const time = duration / 5 + "ms",
    left = x + "%",
    top = (y / 64) * 100 + "%";
  return (
    <div
      role="group"
      tabIndex={0}
      aria-label="Move or use the arrow keys"
      className="relative isolate size-full overflow-hidden bg-[#15121b] text-white select-none focus-visible:outline-2 -outline-offset-2"
      style={{ touchAction: draw ? "none" : "pan-y" }}
      onKeyDown={(e) => {
        if (!e.key.startsWith("Arrow")) return;
        e.preventDefault();
        update(
          x + (e.key === "ArrowLeft" ? -8 : e.key === "ArrowRight" ? 8 : 0),
          y + (e.key === "ArrowUp" ? -8 : e.key === "ArrowDown" ? 8 : 0),
        );
      }}
      onPointerMove={(e) => {
        const r = e.currentTarget.getBoundingClientRect();
        update(
          ((e.clientX - r.left) * 100) / r.width,
          ((e.clientY - r.top) * 64) / r.height,
        );
      }}
      onPointerDown={(e) => {
        const r = e.currentTarget.getBoundingClientRect();
        update(
          ((e.clientX - r.left) * 100) / r.width,
          ((e.clientY - r.top) * 64) / r.height,
        );
      }}
    >
      {eye ? (
        <div className="flex size-full items-center justify-center gap-[2cqw] bg-[#fc572e] pt-[5cqw]">
          {[32, 68].map((cx) => {
            const dx = x - cx,
              dy = y - 34,
              k = Math.min(1, 8 / Math.max(1, Math.hypot(dx, dy)));
            return (
              <div
                key={cx}
                className="grid size-[34cqw] place-items-center rounded-full bg-white"
              >
                <div
                  className="size-[17cqw] rounded-full bg-black transition-transform"
                  style={{
                    translate: dx * k + "cqw " + dy * k + "cqw",
                    transitionDuration: time,
                  }}
                />
              </div>
            );
          })}
        </div>
      ) : dots ? (
        <svg className="size-full bg-[#cef35a]" viewBox="0 0 100 64">
          {Array.from({ length: 400 }, (_, i) => {
            const a = (i % 25) * 4 + 2,
              b = Math.floor(i / 25) * 4 + 2;
            return (
              <circle
                key={i}
                cx={a}
                cy={b}
                r={
                  0.38 +
                  0.35 *
                    Math.floor(
                      5 *
                        clamp(
                          1 - Math.hypot(x - a, y - b) / 34 + (i % 2) * 0.12,
                        ),
                    )
                }
                style={{ transition: "r " + time }}
              />
            );
          })}
        </svg>
      ) : draw || photos || blend ? (
        <>
          <div
            className={
              "grid size-full place-items-center text-[21cqw] font-black tracking-[-.08em] " +
              (blend
                ? "bg-[#ff7e50] text-black"
                : photos
                  ? "bg-[#f3eddc] text-[#271d3e]"
                  : "bg-[#4021bf]")
            }
          >
            {draw ? "draw." : photos ? "Index®" : "Invert."}
          </div>
          {blend ? (
            <div
              className="absolute size-[34cqw] -translate-1/2 rounded-full bg-white mix-blend-difference transition-[left,top]"
              style={{ left, top, transitionDuration: time }}
            />
          ) : draw ? (
            <svg viewBox="0 0 100 64" className="absolute inset-0 size-full">
              {(trail.length
                ? trail
                : [
                    { x: 10, y: 47, id: 0 },
                    { x: 53, y: 42, id: 1 },
                    { x: 89, y: 48, id: 2 },
                  ]
              ).map((p, i, t) => (
                <line
                  key={p.id}
                  x1={t[i - 1]?.x ?? p.x}
                  y1={t[i - 1]?.y ?? p.y}
                  x2={p.x}
                  y2={p.y}
                  stroke="#d8ff54"
                  strokeLinecap="round"
                  strokeWidth={1 + (4 * i) / t.length}
                  style={{ transition: "stroke-width " + time }}
                />
              ))}
            </svg>
          ) : (
            (serial.current
              ? trail
              : [
                  { id: 0, x: 25, y: 44 },
                  { id: 1, x: 74, y: 21 },
                ]
            ).map((p) => (
              <div
                key={p.id}
                className="absolute aspect-[3/4] w-[19cqw] -translate-1/2 overflow-hidden rounded-[1cqw] shadow-xl"
                ref={(el) => {
                  if (el && serial.current && !reduced && !el.dataset.stamped) {
                    el.dataset.stamped = "true";
                    el.animate(
                      [
                        { scale: 0.45, opacity: 0 },
                        { scale: 1, opacity: 1, offset: 0.2 },
                        { opacity: 1, offset: 0.65 },
                        { opacity: 0, scale: 0.9 },
                      ],
                      { duration: duration * 3, fill: "forwards" },
                    );
                  }
                }}
                style={{
                  left: p.x + "%",
                  top: p.y + "cqw",
                  rotate: (p.id % 2 ? 12 : -12) + "deg",
                }}
              >
                <Poster index={p.id} />
              </div>
            ))
          )}
        </>
      ) : (
        <>
          <Poster index={lens ? 5 : 7} />
          {lens ? (
            <div
              className="absolute size-[35cqw] -translate-1/2 rounded-full border border-white/70 transition-[left,top,background-position] shadow-[inset_0_0_3cqw_white,0_2cqw_4cqw_#0005]"
              style={{
                left,
                top,
                transitionDuration: time,
                backgroundImage: "url(" + printAt(5) + ")",
                backgroundSize: "180cqw 240cqw",
                backgroundPosition:
                  17.5 -
                  x * 1.8 +
                  "cqw " +
                  (17.5 - (120 - 90 / 1.56) - 1.8 * y) +
                  "cqw",
              }}
            />
          ) : (
            <div
              className="absolute inset-0 transition-[clip-path]"
              style={{
                clipPath: "circle(21cqw at " + left + " " + top + ")",
                transitionDuration: time,
              }}
            >
              <Poster index={6} />
            </div>
          )}
        </>
      )}
    </div>
  );
}
