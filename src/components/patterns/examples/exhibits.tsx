import { useState, useRef } from "react";
import { Poster, titles } from "./poster";
import { clamp, type ExampleProps } from "./types";
export default function Exhibits({
  variant: v,
  duration,
  reduced,
}: ExampleProps) {
  const [[x, y], set] = useState([0, 0]),
    [drag, hold] = useState(false),
    origin = useRef([0, 0, 0, 0]);
  const grid = v === "infinite-draggable-grid",
    wheel = v === "radial-card-wheel",
    depth = v === "3d-tunnel-gallery",
    flip = v === "rolodex-carousel",
    arc = v === "arc-gallery";
  const move = (n: number, m = 0) =>
    set([Math.round(x) + n, Math.round(y) + m]);
  const time =
    drag || reduced
      ? "none"
      : "transform " +
        duration +
        "ms cubic-bezier(.18,.8,.2,1),opacity " +
        duration +
        "ms";
  const wrap = (n: number, length: number) =>
    n - length * Math.floor(n / length + 0.5);
  return (
    <div
      className={
        "relative size-full overflow-hidden select-none " +
        (arc
          ? "bg-[#ffe8bf]"
          : flip
            ? "bg-[#bdc9ee]"
            : grid
              ? "bg-[#e5decd]"
              : "bg-[#121116] text-white")
      }
    >
      <div
        tabIndex={0}
        role="group"
        aria-label="Drag or use arrow keys to browse prints"
        className="absolute inset-0 cursor-grab overflow-hidden active:cursor-grabbing focus-visible:outline-2 -outline-offset-2"
        style={{ touchAction: grid ? "none" : "pan-y" }}
        onKeyDown={(e) => {
          if (!e.key.startsWith("Arrow")) return;
          e.preventDefault();
          const d = ["ArrowLeft", "ArrowUp"].includes(e.key) ? -1 : 1;
          grid && ["ArrowUp", "ArrowDown"].includes(e.key)
            ? move(0, d)
            : move(d);
        }}
        onPointerDown={(e) => {
          origin.current = [e.clientX, e.clientY, x, y];
          hold(true);
          e.currentTarget.setPointerCapture(e.pointerId);
        }}
        onPointerMove={(e) => {
          if (!e.currentTarget.hasPointerCapture(e.pointerId)) return;
          const [a, b, u, w] = origin.current,
            scale = e.currentTarget.clientWidth * 0.26;
          set([
            u - (e.clientX - a - (flip || depth ? b - e.clientY : 0)) / scale,
            grid ? w - (e.clientY - b) / scale : 0,
          ]);
        }}
        onLostPointerCapture={() => {
          hold(false);
          if (!grid) move(0);
        }}
      >
        {Array.from({ length: grid ? 24 : 8 }, (_, i) => {
          const d = wrap(i - x, 8),
            abs = Math.abs(d),
            theta = (d * Math.PI) / 4;
          let left = 0,
            top = 0,
            r = 0,
            s = 1,
            rx = 0,
            opacity = 1,
            width = 26,
            blur = 0;
          if (grid) {
            const col = i % 6;
            left = wrap(col - x, 6) * 21;
            top = wrap(Math.floor(i / 6) - y + (col % 2) * 0.5, 4) * 26;
            width = 19;
          } else if (wheel) {
            left = 22 * Math.sin(theta);
            top = -22 * Math.cos(theta);
            r = (i - x) * 45;
            width = 11;
          } else if (depth) {
            const z = (d + 4) / 8;
            s = 0.12 + 1.5 * z * z;
            left = Math.cos(i * 2.4) * s * 28;
            top = Math.sin(i * 2.4) * s * 19;
            r = i * 15;
            width = 22;
            opacity = clamp((4 - abs) * 2);
          } else if (flip) {
            width = 28;
            rx = d > 0 ? -Math.min(72, d * 18) : Math.min(110, -d * 100);
            top = -Math.min(3, Math.max(0, d)) * 7 + 2;
            s = 1 - 0.06 * abs;
            opacity = clamp(d + 1) * clamp(4 - d);
          } else if (arc) {
            left = d * 28;
            top = 4 * d * d;
            r = d * 16;
          } else {
            left = d * 27;
            s = 1.1 - Math.min(0.5, abs * 0.26);
            blur = abs * 0.52;
            opacity = 1 - Math.min(0.8, abs * 0.35);
          }
          return (
            <div
              key={i}
              className="absolute left-1/2 top-1/2 aspect-[3/4] overflow-hidden rounded-[.9cqw] shadow-xl"
              style={{
                width: width + "cqw",
                transformOrigin: flip ? "center bottom" : "center",
                zIndex: depth
                  ? Math.round(d * 10) + 45
                  : Math.round(50 - abs * 10),
                transform:
                  "translate(-50%,-50%) translate(" +
                  left +
                  "cqw," +
                  top +
                  "cqw) perspective(85cqw) rotateX(" +
                  rx +
                  "deg) rotate(" +
                  r +
                  "deg) scale(" +
                  s +
                  ")",
                transition: grid || (!wheel && abs >= 3.5) ? "none" : time,
                opacity,
                filter: blur ? "blur(" + blur + "cqw)" : undefined,
              }}
            >
              <Poster index={grid ? i + Math.floor(i / 6) : i} />
            </div>
          );
        })}
        {wheel && (
          <b className="absolute inset-0 grid place-items-center text-[5cqw]">
            {titles[((Math.round(x) % 8) + 8) % 8]}
          </b>
        )}
      </div>
      <div
        className={
          "absolute z-[100] flex items-center gap-[3cqw] rounded-full bg-black/75 px-[2cqw] text-[3.2cqw] text-white " +
          (wheel
            ? "bottom-[2cqw] right-[2cqw]"
            : "bottom-[2cqw] left-1/2 -translate-x-1/2")
        }
      >
        {[-1, 1].map((n) => (
          <button
            key={n}
            className="size-[8cqw] text-[5cqw]"
            aria-label={n < 0 ? "Previous print" : "Next print"}
            onClick={() => move(n)}
          >
            {n < 0 ? "←" : "→"}
          </button>
        ))}
      </div>
    </div>
  );
}
