import { useRef, useEffect } from "react";
import { clamp, type ExampleProps } from "./types";
import { useIntensity } from "./intensity";
const threshold = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
const { sin, cos, pow, hypot } = Math;
type Point = [number, number];
function paint(
  ctx: CanvasRenderingContext2D,
  v: string,
  t: number,
  amount: number,
  [px, py]: Point,
) {
  const { width: w, height: h } = ctx.canvas;
  ctx.fillStyle = v === "interactive-wave-lines" ? "#240f46" : "#0a1021";
  ctx.fillRect(0, 0, w, h);
  if (v === "interactive-dot-grid" || v === "ascii-wave") {
    const ascii = v === "ascii-wave";
    ctx.font = "10px monospace";
    for (let j = 4; j < h; j += ascii ? 10 : 15)
      for (let i = 4; i < w; i += ascii ? 7 : 15) {
        const dx = i / w - px,
          dy = (j / h - py) * 0.64,
          r = hypot(dx, dy);
        if (ascii) {
          const f =
            0.5 +
            0.25 * sin(dx * 10 + t + sin(dy * 15)) +
            0.25 * cos(dy * 18 + t * 1.4 + sin(dx * 13) * amount * 4);
          ctx.fillStyle = "rgba(117,255,172," + (0.1 + 0.9 * f) + ")";
          ctx.fillText(" .:-+*#%@"[Math.round(f * 8)], i, j);
        } else {
          const force = pow(clamp(1 - r / (0.12 + 0.29 * amount)), 2),
            k = (force * (0.17 + 0.03 * sin(t * 3)) * w) / (r + 0.01);
          ctx.fillStyle = force > 0.02 ? "#ff8b49" : "#9dbaff";
          ctx.beginPath();
          ctx.arc(i + dx * k, j + dy * k, 2 + force * 3, 0, Math.PI * 2);
          ctx.fill();
        }
      }
    return;
  }
  if (v === "interactive-wave-lines") {
    ctx.strokeStyle = "#ffadcb";
    for (let j = -60; j < h + 80; j += 6) {
      ctx.beginPath();
      for (let i = 0; i <= w; i += 2) {
        const dx = i / w - px,
          dy = j / h - py;
        ctx.lineTo(
          i,
          j +
            17 * sin((7 * i) / w + (j / h) * 3 + t) +
            amount *
              105 *
              Math.exp(-8 * (dx * dx + dy * dy)) *
              sin(15 * dx - t),
        );
      }
      ctx.stroke();
    }
    return;
  }
  const frame = ctx.createImageData(w, h),
    buf = frame.data;
  for (let j = 0; j < h; j++)
    for (let i = 0; i < w; i++) {
      const a = i / w - px,
        b = j / h - py,
        k = (j * w + i) * 4;
      let r = 0,
        g = 0,
        blue = 0;
      if (v === "light-rays") {
        const y = j / h + 0.1 + py * 0.32,
          angle = Math.atan2(a, y);
        const light =
          pow(0.5 + 0.5 * sin(angle * 23 + t + sin(angle * 37 - t * 0.3)), 4) +
          0.45 * pow(0.5 + 0.5 * sin(angle * 73 + t * 0.6), 7);
        const z = ((0.1 + amount * light) * 0.5) / (0.15 + hypot(a, y));
        r = 10 + 120 * z;
        g = 12 + 235 * z;
        blue = 40 + 236 * z;
      } else if (v === "dither-shader") {
        const field =
          0.5 +
          0.25 * sin(9 * a + t + sin(9 * b + t) * amount * 5) +
          0.25 * cos(10 * b - 1.4 * t);
        const lit = field * 16 > threshold[(j % 4) * 4 + (i % 4)];
        r = lit ? 241 : 35;
        g = lit ? 255 : 18;
        blue = lit ? 143 : 72;
      } else if (v === "liquid-chrome") {
        const field =
          sin(a * 6 + cos(6 * b + t) + t * 0.55) +
          cos(4 * b + amount * 3 * sin(4 * a + t * 0.8));
        const z = 0.5 + 0.5 * sin(field * 6 + sin(6 * a - b * 3 + t));
        const light = 240 * pow(z, 2) + 155 * pow(1 - z, 14);
        r = light + 9;
        g = light + 16;
        blue = light + 26 + 108 * pow(1 - z, 4);
      } else {
        const z =
          0.5 +
          0.5 *
            sin(
              17 * (a + b * 0.5) +
                amount * 5 * sin(a * 5 - b * 3 + t) +
                sin(5 * b + t),
            );
        const glow = pow(z, 5) * 0.55 + 0.45 * z;
        r = 24 + 196 * glow;
        g = 7 + 155 * glow;
        blue = 61 + 198 * glow;
      }
      buf[k] = r;
      buf[k + 1] = g;
      buf[k + 2] = blue;
      buf[k + 3] = 255;
    }
  ctx.putImageData(frame, 0, 0);
}
export default function StyleFields({
  variant: v,
  level,
  playing,
}: ExampleProps) {
  const { value, control } = useIntensity(level),
    ref = useRef<HTMLCanvasElement>(null),
    pos = useRef<Point>([0.48, 0.47]),
    time = useRef(0);
  const size =
    v === "dither-shader"
      ? 160
      : [
            "ascii-wave",
            "interactive-dot-grid",
            "interactive-wave-lines",
          ].includes(v)
        ? 600
        : 320;
  function draw() {
    const ctx = ref.current?.getContext("2d");
    if (ctx) paint(ctx, v, time.current, value / 100, pos.current);
  }
  useEffect(() => {
    draw();
    if (!playing) return;
    let last = performance.now();
    const id = setInterval(() => {
      const now = performance.now();
      time.current += Math.min(100, now - last) * 0.00085;
      last = now;
      draw();
    }, 50);
    return () => clearInterval(id);
  }, [playing, value, v]);
  return (
    <div className="relative size-full bg-[#101021] text-white">
      <canvas
        width={size}
        height={Math.round(size / 1.56)}
        ref={ref}
        tabIndex={0}
        aria-label="Steer the effect with arrow keys or touch"
        className="size-full touch-pan-y -outline-offset-2"
        style={{ imageRendering: v === "dither-shader" ? "pixelated" : "auto" }}
        onPointerMove={(e) => {
          const r = e.currentTarget.getBoundingClientRect();
          pos.current = [
            (e.clientX - r.left) / r.width,
            (e.clientY - r.top) / r.height,
          ];
          if (!playing) draw();
        }}
        onKeyDown={(e) => {
          if (!e.key.startsWith("Arrow")) return;
          e.preventDefault();
          const [x, y] = pos.current;
          pos.current = [
            clamp(
              x +
                (e.key === "ArrowLeft"
                  ? -0.08
                  : e.key === "ArrowRight"
                    ? 0.08
                    : 0),
            ),
            clamp(
              y +
                (e.key === "ArrowUp"
                  ? -0.08
                  : e.key === "ArrowDown"
                    ? 0.08
                    : 0),
            ),
          ];
          draw();
        }}
      />
      <div className="absolute bottom-[3cqw] left-1/2 flex -translate-x-1/2 rounded-full bg-black/65 px-[4cqw] py-[1.5cqw]">
        {control}
      </div>
    </div>
  );
}
