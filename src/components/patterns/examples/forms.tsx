import { useState, useRef, useEffect } from "react";
import { type ExampleProps, colors, focus, clamp } from "./types";
export default function Forms({
  variant: v,
  duration,
  playing,
  reduced,
  level,
}: ExampleProps) {
  const pass = v === "password-reveal",
    validate = v === "inline-validation",
    [value, set] = useState(pass ? "Sample42" : ""),
    [active, toggle] = useState(false),
    [i, change] = useState(0),
    valid = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value),
    time = duration + "ms",
    up = !!value || active || pass || validate;
  return (
    <div className="grid size-full place-content-center gap-[3cqw] bg-[#ffcdab] pt-[7cqw]">
      {v === "segmented-control" ? (
        <>
          <div className="relative flex rounded-full bg-white p-[1cqw]">
            <div
              className="absolute h-[10cqw] w-[24cqw] rounded-full bg-black transition-transform"
              style={{
                transform: "translateX(" + 100 * i + "%)",
                transitionDuration: time,
              }}
            />
            {["Day", "Week", "Month"].map((t, k) => (
              <button
                key={t}
                aria-pressed={k === i}
                className={
                  "relative h-[10cqw] w-[24cqw] " +
                  (k === i ? "text-white" : "")
                }
                onClick={() => change(k)}
              >
                {t}
              </button>
            ))}
          </div>
          <b className="text-center">{[3, 14, 49][i]} meetings</b>
        </>
      ) : (
        <>
          <div className="relative flex w-[78cqw] items-center rounded-[3cqw] bg-white px-[4cqw] focus-within:ring-2">
            <label className="flex-1">
              <span
                className={
                  "absolute left-[4cqw] transition-all " +
                  (up ? "top-[2cqw] text-[3cqw]" : "top-[6cqw] text-[4cqw]")
                }
                style={{ transitionDuration: time }}
              >
                {pass
                  ? "Sample password"
                  : validate
                    ? "Sample email"
                    : "Your name"}
              </span>
              <input
                className="h-[17cqw] w-full min-w-0 pt-[4cqw] outline-none"
                autoComplete="off"
                type={pass && !active ? "password" : "text"}
                value={value}
                onFocus={() => !pass && toggle(true)}
                onBlur={() => !pass && toggle(false)}
                aria-invalid={validate && !!value && !valid}
                onChange={(e) => set(e.target.value)}
              />
            </label>
            {pass && (
              <button onClick={() => toggle(!active)}>
                {active ? "Hide" : "Show"}
              </button>
            )}
          </div>
          <span
            role="status"
            className="text-[3.6cqw] transition-colors"
            style={{
              transitionDuration: time,
              color: validate && value && !valid ? "#952323" : "#202030",
            }}
          >
            {validate
              ? value
                ? valid
                  ? "✓ Valid format"
                  : "Include a name, @ and domain"
                : "Try alex@example.com"
              : pass
                ? "Use sample text only"
                : "Type to keep the label raised"}
          </span>
        </>
      )}
    </div>
  );
}
