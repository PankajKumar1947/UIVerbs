import { useState, useRef, useEffect } from "react";
import { type ExampleProps, colors, focus, clamp } from "./types";
export default function Navigation({
  variant: v,
  duration,
  playing,
  reduced,
  level,
}: ExampleProps) {
  const [i, set] = useState(0),
    [open, toggle] = useState(true),
    trigger = useRef<HTMLButtonElement>(null),
    scroll = useRef<HTMLDivElement>(null),
    tabs = v === "sticky-tabs",
    radial = v === "radial-menu",
    dock = v === "floating-dock",
    mega = v === "mega-menu",
    names = ["Home", "Search", "Saved", "Profile"],
    icons = ["⌂", "⌕", "★", "◉"],
    time = duration + "ms";
  const close = () => {
    toggle(false);
    trigger.current?.focus();
  };
  const links = names.map((t, k) => (
    <button
      key={t}
      aria-label={t}
      aria-pressed={i === k}
      disabled={!open}
      className={
        "grid place-items-center rounded-[3cqw] font-bold transition-all hover:scale-125 focus-visible:scale-125 " +
        (radial ? "absolute size-[12cqw] " : "p-[2cqw] ") +
        (i === k ? "bg-black text-white" : "bg-white text-black")
      }
      style={{
        transitionDuration: time,
        opacity: +open,
        translate:
          radial && open
            ? ["0 -17cqw", "17cqw 0", "0 17cqw", "-17cqw 0"][k]
            : "0 0",
      }}
      onClick={() => {
        set(k);
        if (tabs) scroll.current!.scrollTop = k * scroll.current!.clientHeight;
        else if (!dock) close();
      }}
    >
      {!tabs && <span className="text-[6cqw]">{icons[k]}</span>}
      {!radial && !dock && t}
    </button>
  ));
  return (
    <div
      className="flex size-full flex-col items-center justify-center gap-[3cqw] pt-[10cqw] transition-colors"
      style={{ background: colors[i], transitionDuration: time }}
      onKeyDown={(e) => {
        if (e.key === "Escape" && !tabs && !dock) close();
      }}
    >
      {tabs ? (
        <div className="w-[86cqw] rounded-[4cqw] bg-white p-[2cqw]">
          <div className="flex justify-between">{links}</div>
          <div
            tabIndex={0}
            ref={scroll}
            className="h-[32cqw] snap-y snap-mandatory overflow-auto"
            onScroll={(e) =>
              set(
                Math.round(
                  e.currentTarget.scrollTop / e.currentTarget.clientHeight,
                ),
              )
            }
          >
            {names.map((t, k) => (
              <div
                key={t}
                className="grid h-full snap-start place-items-center text-[10cqw] font-bold"
              >
                {icons[k]} {t}
              </div>
            ))}
          </div>
        </div>
      ) : (
        <>
          {!radial && <b className="text-[7cqw]">{names[i]}</b>}
          <div
            className={
              radial
                ? "grid place-items-center"
                : mega
                  ? "flex flex-col items-center gap-[2cqw]"
                  : "flex items-center rounded-[4cqw] bg-white p-[2cqw] shadow-xl"
            }
          >
            {!dock && (
              <button
                ref={trigger}
                className={
                  "z-10 rounded-full bg-black text-white " +
                  (radial ? "size-[14cqw]" : "size-[9cqw]")
                }
                aria-label="Toggle menu"
                aria-expanded={open}
                onClick={() => toggle(!open)}
              >
                {open ? "×" : radial ? icons[i] : "☰"}
              </button>
            )}
            {radial ? (
              links
            ) : (
              <div
                className={
                  "flex justify-around transition-all " +
                  (mega ? "rounded-[3cqw] bg-white" : "")
                }
                style={{
                  width: open ? (dock ? "59cqw" : "78cqw") : 0,
                  transitionDuration: time,
                }}
              >
                {links}
              </div>
            )}
          </div>
        </>
      )}
    </div>
  );
}
