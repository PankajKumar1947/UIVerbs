import { useId } from "react";
import { useIntensity } from "./intensity";
import { useState } from "react";
import { type ExampleProps, colors, focus } from "./types";
export default function StyleIllustration({ variant: v, level }: ExampleProps) {
  const { value, control } = useIntensity(level);
  const [i, set] = useState(1),
    id = v + useId(),
    c = colors[i],
    h = 5 + value * 0.12;
  return (
    <div className="grid size-full place-content-center justify-items-center bg-[#242037] pt-[7cqw] text-white">
      <svg viewBox="0 0 100 44" className="h-[44cqw]">
        <defs>
          <radialGradient id={id} cx={value * 0.7 + "%"} cy="24%" r="76%">
            <stop stopColor="white" />
            <stop offset=".55" stopColor={c} />
            <stop offset="1" stopColor="#67386b" />
          </radialGradient>
          <filter id={id + "grain"}>
            <feTurbulence baseFrequency=".76" numOctaves="3" />
          </filter>
        </defs>
        {v === "isometric" ? (
          <g fill={c} transform="translate(50 20)">
            <path
              d={"M-20 0L0 -" + h + "L20 0V12L0 " + (12 + h) + "L-20 12Z"}
            />
            <path fill="#0004" d={"M0 " + h + "L20 0V12L0 " + (12 + h) + "Z"} />
            <path fill="#fff6" d={"M-20 0L0 -" + h + "L20 0L0 " + h + "Z"} />
          </g>
        ) : v === "flat-cartoon" ? (
          <g fill={c}>
            {Array.from({ length: 14 }, (_, k) => (
              <rect
                key={k}
                x={48}
                y={7 - value * 0.06}
                height={10}
                width={4}
                rx={2}
                transform={"rotate(" + (k * 360) / 14 + " 50 22)"}
              />
            ))}
            <circle cx="50" cy="22" r="13" />
            <path
              d="M45 18v3m10-3v3m-10 4q5 6 10 0"
              stroke="black"
              strokeWidth="2"
              strokeLinecap="round"
              fill="none"
            />
          </g>
        ) : v === "soft-3d" ? (
          <>
            <ellipse cx="50" cy="41" rx="15" ry="2" fill="#0007" />
            <circle cx="50" cy="20" r="18" fill={"url(#" + id + ")"} />
          </>
        ) : (
          <>
            <circle cx="58" cy="20" r="16" fill={c} />
            <path d="M0 20Q30 6 100 41H0" fill="#baaff4" />
            <path d="M0 42Q55 28 100 20V44H0" fill="#4e58b1" />
            <rect
              width="100"
              height="44"
              filter={"url(#" + id + "grain)"}
              opacity={value / 110}
            />
          </>
        )}
      </svg>
      <div className="flex gap-[4cqw]">
        {control}
        <button className={focus} onClick={() => set((i + 1) % 5)}>
          Palette
        </button>
      </div>
    </div>
  );
}
