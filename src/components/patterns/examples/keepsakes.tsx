import { useRef, useState } from "react";
import { Poster, titles } from "./poster";
import type { ExampleProps } from "./types";
export default function Keepsakes({
  variant: v,
  duration,
  reduced,
}: ExampleProps) {
  const [open, toggle] = useState(false),
    [i, set] = useState(0),
    [items, order] = useState([0, 1, 2, 3]),
    [selected, pick] = useState(-1),
    [[x, y], point] = useState([0.22, -0.25]),
    moving = useRef(false),
    busy = useRef(false),
    arm = useRef<HTMLSpanElement>(null);
  const folder = v === "glass-folder",
    shuffle = v === "shuffle-stack",
    bento = v === "draggable-bento",
    explode = v === "exploding-card",
    foil = v === "holographic-card",
    time = duration + "ms";
  const swap = (a: number, b: number, root: HTMLElement) => {
    pick(-1);
    if (a < 0 || b < 0 || a === b) return;
    const next = [...items];
    [next[a], next[b]] = [next[b], next[a]];
    const tiles = Array.from(root.children),
      rects = tiles.map((el) => el.getBoundingClientRect());
    order(next);
    if (!reduced)
      requestAnimationFrame(() =>
        tiles.forEach((el, k) => {
          const before = rects[k],
            after = el.getBoundingClientRect();
          el.animate(
            [
              {
                transform:
                  "translate(" +
                  (before.x - after.x) +
                  "px," +
                  (before.y - after.y) +
                  "px) scale(" +
                  before.width / after.width +
                  "," +
                  before.height / after.height +
                  ")",
              },
              { transform: "none" },
            ],
            { duration, easing: "ease-out" },
          );
        }),
      );
  };
  if (bento)
    return (
      <div
        className="grid h-[46cqw] w-[80cqw] grid-cols-4 grid-rows-2 gap-[1.5cqw] pt-[3cqw]"
        onKeyDown={(e) => {
          if (e.key === "Escape") pick(-1);
        }}
      >
        {items.map((item, k) => (
          <button
            key={item}
            data-tile={k}
            aria-pressed={selected === k}
            aria-label={"Swap " + titles[item]}
            className={
              "relative origin-top-left touch-none overflow-hidden rounded-[3cqw] aria-pressed:ring-2 aria-pressed:ring-black " +
              (k === 0 ? "col-span-2 row-span-2" : k === 3 ? "col-span-2" : "")
            }
            onPointerDown={(e) => {
              moving.current = false;
              e.currentTarget.setPointerCapture(e.pointerId);
            }}
            onPointerUp={(e) => {
              const tile = document
                .elementFromPoint(e.clientX, e.clientY)
                ?.closest<HTMLElement>("[data-tile]");
              if (tile && Number(tile.dataset.tile) !== k) {
                moving.current = true;
                swap(
                  k,
                  Number(tile.dataset.tile),
                  e.currentTarget.parentElement!,
                );
              }
            }}
            onClick={(e) => {
              if (moving.current && e.detail) {
                moving.current = false;
                return;
              }
              selected < 0
                ? pick(k)
                : swap(selected, k, e.currentTarget.parentElement!);
            }}
          >
            <Poster index={item} />
            <span className="absolute top-[1cqw] right-[1cqw] rounded-full bg-black/65 px-[1cqw] text-white">
              ⠿
            </span>
          </button>
        ))}
      </div>
    );
  if (folder)
    return (
      <button
        aria-label="Open folder"
        aria-expanded={open}
        onClick={() => toggle(!open)}
        className="relative mt-[14cqw] h-[30cqw] w-[46cqw] rounded-[3cqw] bg-[#428bf1] shadow-xl [perspective:80cqw]"
      >
        <span className="absolute -top-[4cqw] left-0 h-[8cqw] w-[21cqw] rounded-t-[3cqw] bg-[#428bf1]" />
        {[0, 1, 2].map((k) => (
          <span
            key={k}
            className="absolute bottom-[3cqw] left-[12cqw] aspect-[3/4] w-[22cqw] overflow-hidden rounded-[1cqw] border-[.5cqw] border-white transition-transform"
            style={{
              transform:
                "translate(" +
                (k - 1) * (open ? 17 : 7) +
                "cqw," +
                (open ? -14 + Math.abs(k - 1) * 5 : -2) +
                "cqw) rotate(" +
                (k - 1) * (open ? 22 : 7) +
                "deg)",
              transitionDuration: time,
            }}
          >
            <Poster index={k} />
          </span>
        ))}
        <span
          className="absolute inset-x-0 bottom-0 grid h-[25cqw] origin-bottom place-items-center rounded-[3cqw] border border-white/50 bg-sky-300/65 text-[5cqw] font-bold text-white shadow-lg backdrop-blur-[1cqw] transition-transform"
          style={{
            transform: "rotateX(" + (open ? -58 : 0) + "deg)",
            transitionDuration: time,
          }}
        >
          Archive
        </span>
      </button>
    );
  if (shuffle)
    return (
      <button
        aria-label="Shuffle prints"
        className="grid size-full place-items-center bg-[#181821]"
        onClick={async (e) => {
          if (busy.current) return;
          busy.current = true;
          const top =
            e.currentTarget.querySelector<HTMLElement>("[data-front=true]")!;
          const anim = top.animate(
            [
              { translate: "0 0", rotate: "0deg" },
              { translate: "36cqw -4cqw", rotate: "16deg" },
            ],
            { duration: duration / 2, fill: "forwards" },
          );
          await anim.finished;
          set((n) => (n + 1) % 4);
          anim.reverse();
          await anim.finished;
          anim.cancel();
          busy.current = false;
        }}
      >
        {items.map((k) => {
          const d = (k - i + 4) % 4;
          return (
            <span
              key={k}
              data-front={d === 0}
              className="absolute aspect-[3/4] w-[31cqw] overflow-hidden rounded-[1.8cqw] shadow-lg transition-transform"
              style={{
                zIndex: 4 - d,
                transform:
                  "rotate(" +
                  (d % 2 ? -1 : 1) * d * 5 +
                  "deg) translateX(" +
                  d * 1.6 +
                  "cqw)",
                transitionDuration: time,
              }}
            >
              <Poster index={k} />
            </span>
          );
        })}
      </button>
    );
  if (explode)
    return (
      <button
        aria-label="Separate layers"
        aria-expanded={open}
        onClick={() => toggle(!open)}
        className="grid size-full place-items-center bg-[#d6fc61] [perspective:125cqw]"
      >
        {["#252348", "#ac97ff", "#ffffff30"].map((bg, k) => (
          <span
            key={k}
            className="absolute grid h-[29cqw] w-[52cqw] place-items-center overflow-hidden rounded-[3cqw] border border-black text-[10cqw] font-black tracking-tight shadow-lg transition-transform"
            style={{
              background: bg,
              transform:
                "rotateX(" +
                (open ? 57 : 10) +
                "deg) rotateZ(-14deg) translateZ(" +
                (open ? 21 * (k - 1) : k * 0.5) +
                "cqw)",
              transitionDuration: time,
            }}
          >
            {k === 1 ? <Poster index={7} /> : k === 2 ? "ATLAS" : ""}
          </span>
        ))}
      </button>
    );
  function swing(angle: number) {
    if (!arm.current) return;
    point([0, 0]);
    arm.current.getAnimations().forEach((a) => a.cancel());
    arm.current.animate(
      [1, -0.52, 0.24, -0.1, 0.04, 0].map((f) => ({
        rotate: angle * f + "deg",
        easing: "ease-in-out",
      })),
      { duration: duration * 2 },
    );
  }
  return (
    <div
      className={
        "relative grid size-full touch-none place-items-center overflow-hidden " +
        (foil ? "bg-[#151624]" : "bg-[#f9a447]")
      }
      tabIndex={0}
      role="group"
      aria-label="Move the pass or use arrow keys"
      onKeyDown={(e) => {
        if (!e.key.startsWith("Arrow")) return;
        e.preventDefault();
        const d = ["ArrowUp", "ArrowLeft"].includes(e.key) ? -1 : 1;
        foil ? point([d * 0.85, d * 0.6]) : swing(d * 32);
      }}
      onPointerDown={(e) => {
        if (!foil) {
          e.currentTarget.setPointerCapture(e.pointerId);
          arm.current?.getAnimations().forEach((a) => a.cancel());
        }
      }}
      onPointerMove={(e) => {
        if (!foil && !e.currentTarget.hasPointerCapture(e.pointerId)) return;
        const r = e.currentTarget.getBoundingClientRect();
        point([
          ((e.clientX - r.left) * 2) / r.width - 1,
          ((e.clientY - r.top) * 2) / r.height - 1,
        ]);
      }}
      onLostPointerCapture={() => swing(-38 * x)}
    >
      {foil ? (
        <span
          className="relative grid h-[38cqw] w-[63cqw] content-between overflow-hidden rounded-[4cqw] border border-white bg-[#d6daec] p-[4cqw] text-left shadow-xl transition-all"
          style={{
            transform:
              "perspective(92cqw) rotateY(" +
              x * 26 +
              "deg) rotateX(" +
              -y * 25 +
              "deg)",
            transitionDuration: duration / 4 + "ms",
          }}
        >
          <span
            className="absolute inset-0 opacity-80"
            style={{
              background:
                "repeating-linear-gradient(45deg,#ffffff40 0 .2cqw,transparent .2cqw .55cqw),radial-gradient(ellipse at " +
                (50 - x * 50) +
                "% " +
                (50 - y * 50) +
                "%,white,#abfaf6,#f5bdff,#ffdf76,#97c1ff,#bbbceb 75%)",
            }}
          />
          <b className="relative text-[7cqw] tracking-tighter">Prism®</b>
          <span className="relative font-mono text-[3.5cqw]">
            MEMBER　 /　 0024
          </span>
        </span>
      ) : (
        <span
          ref={arm}
          className="absolute top-0 grid origin-top justify-items-center"
          style={{ rotate: -x * 38 + "deg" }}
        >
          <span className="h-[15cqw] w-[5cqw] bg-black" />
          <span className="grid h-[40cqw] w-[31cqw] content-between rounded-[2cqw] bg-white p-[2cqw] shadow-xl">
            <span className="mx-auto h-[1cqw] w-[6cqw] rounded-full bg-black" />
            <b className="text-[6cqw] tracking-tighter">Forma</b>
            <span className="h-[16cqw] overflow-hidden">
              <Poster index={2} />
            </span>
            <b className="text-[3cqw]">SPEAKER / 08</b>
          </span>
        </span>
      )}
    </div>
  );
}
