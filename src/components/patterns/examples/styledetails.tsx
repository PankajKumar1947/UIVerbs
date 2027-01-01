import { useIntensity } from "./intensity";
import { useState } from "react";
import { type ExampleProps, focus } from "./types";
export default function Styledetails({
  variant: v,

  level,
}: ExampleProps) {
  const { value, control } = useIntensity(level);
  const [dark, set] = useState(false),
    h = v === "color-palettes" ? value * 3.6 : 245,
    unit = v === "spacing-scale" ? 1 + value * 0.03 : 3,
    r = v === "border-radius" ? value * 0.12 : 3,
    depth = value * 0.04;
  return (
    <div
      className={
        "grid size-full place-content-center justify-items-center gap-[5cqw] pt-[9cqw] " +
        (dark ? "bg-[#20202c] text-white" : "bg-[#e5e6ef]")
      }
    >
      <div
        className={
          "flex w-[72cqw] flex-col " + (dark ? "bg-[#343446]" : "bg-white")
        }
        style={{
          gap: unit + "cqw",
          padding: unit * 1.3 + "cqw",
          borderRadius: r + "cqw",
          boxShadow:
            v === "layered-shadows"
              ? "0 " +
                depth * 0.3 +
                "cqw " +
                depth * 0.5 +
                "cqw #12102940, 0 " +
                depth +
                "cqw " +
                depth * 2 +
                "cqw #120d3755"
              : "",
        }}
      >
        <div className="flex items-center justify-between">
          <b className="text-[5cqw]">Studio night</b>
          <span
            className="px-[3cqw] py-[1cqw] text-white"
            style={{
              background: "hsl(" + h + " 66% 29%)",
              borderRadius: r * 0.6 + "cqw",
            }}
          >
            18:00
          </span>
        </div>
        <div className="flex" style={{ gap: unit * 0.5 + "cqw" }}>
          {[35, 55, 70, 85].map((l) => (
            <div
              key={l}
              className="h-[9cqw] flex-1"
              style={{
                background: "hsl(" + h + " 75% " + l + "%)",
                borderRadius: r * 0.4 + "cqw",
              }}
            />
          ))}
        </div>
      </div>
      <div className="flex items-center gap-[4cqw]">
        {control}
        <button className={focus} onClick={() => set(!dark)}>
          {dark ? "Light" : "Dark"}
        </button>
      </div>
    </div>
  );
}
