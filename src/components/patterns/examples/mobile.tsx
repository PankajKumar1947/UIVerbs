import { useState, useRef } from "react";
import { type ExampleProps, focus, clamp } from "./types";
export default function Mobile({ variant: v, duration }: ExampleProps) {
  const swipe = v === "swipe-actions",
    pull = v === "pull-to-refresh",
    drawer = v === "spring-drawer",
    vertical = pull || v === "bottom-sheet",
    [x, set] = useState(0),
    [drag, hold] = useState(false),
    [count, update] = useState(0),
    origin = useRef(0),
    sign = drawer || pull ? 1 : -1,
    travel = drawer ? 50 : swipe ? 32 : pull ? 17 : 26;
  const finish = (open: boolean) => {
    hold(false);
    if (pull && open) update((c) => c + 1);
    set(pull ? 0 : +open);
  };
  return (
    <div className="relative grid size-full place-items-center bg-[#a1dada] pt-[8cqw] select-none">
      <b className="text-[6cqw]">
        {drawer ? "Workspace" : pull ? "↻" : swipe ? "" : "✳ Porto"}
      </b>
      {swipe && x > 0 && (
        <button
          className="absolute top-[25cqw] right-[5cqw] h-[17cqw] w-[32cqw] rounded-[3cqw] bg-black text-white"
          onClick={() => {
            update(1);
            set(0);
          }}
        >
          Archive
        </button>
      )}
      <div
        className={
          "absolute flex touch-none items-center justify-between rounded-[4cqw] bg-white p-[4cqw] shadow-lg " +
          (drawer
            ? "top-[12cqw] -left-[50cqw] h-[48cqw] w-[68cqw]"
            : vertical && !pull
              ? "top-[48cqw] h-[44cqw] w-full flex-col"
              : "top-[25cqw] h-[17cqw] w-[90cqw]")
        }
        style={{
          width: swipe ? 90 - 32 * x + "cqw" : undefined,
          transform:
            "translate" +
            (vertical ? "Y" : "X") +
            "(" +
            x * sign * travel * (swipe ? 0.5 : 1) +
            "cqw)",
          transition: drag
            ? "none"
            : "all " +
              duration +
              "ms " +
              (drawer ? "cubic-bezier(.3,1.5,.5,1)" : "ease"),
        }}
        onPointerDown={(e) => {
          if ((e.target as HTMLElement).closest("button")) return;
          hold(true);
          origin.current = vertical ? e.clientY : e.clientX;
          e.currentTarget.setPointerCapture(e.pointerId);
        }}
        onPointerMove={(e) => {
          if (!drag) return;
          const pos = vertical ? e.clientY : e.clientX;
          const delta =
            (sign * (pos - origin.current) * 100) /
            (travel * e.currentTarget.parentElement!.clientWidth);
          set((old) => clamp(old + delta));
          origin.current = pos;
        }}
        onPointerUp={() => {
          if (drag) finish(x > 0.5);
        }}
        onPointerCancel={() => finish(false)}
      >
        {vertical && !pull && (
          <span className="h-[1cqw] w-[13cqw] rounded-full bg-black" />
        )}
        <b>
          {swipe
            ? count
              ? "Archived"
              : "✉  New message"
            : drawer
              ? "Projects / Team"
              : pull
                ? x > 0.5
                  ? "Release to refresh"
                  : 8 + count + " updates"
                : "Riverside · 2 km"}
        </b>
        <button
          className={
            vertical && !pull
              ? focus + " absolute right-[3cqw] top-[3cqw]"
              : focus
          }
          onClick={() => {
            if (swipe && count) {
              update(0);
              return;
            }
            finish(x < 0.5);
          }}
        >
          {swipe && count
            ? "Undo"
            : pull
              ? "Refresh"
              : drawer
                ? x > 0.5
                  ? "×"
                  : "☰"
                : x > 0.5
                  ? "Close"
                  : "Open"}
        </button>
        {vertical && !pull && <span>12 places nearby</span>}
      </div>
    </div>
  );
}
