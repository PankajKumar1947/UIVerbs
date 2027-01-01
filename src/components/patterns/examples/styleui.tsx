import { useIntensity } from "./intensity";
import { useState } from "react";
import { type ExampleProps, focus } from "./types";
export default function Styleui({
  variant: v,

  level,
}: ExampleProps) {
  const { value, control } = useIntensity(level);
  const [plain, set] = useState(false),
    x = value / 10,
    theme: Record<string, React.CSSProperties> = {
      glassmorphism: {
        background: "#ffffff40",
        backdropFilter: "blur(" + x * 0.5 + "cqw)",
        border: "1px solid white",
        borderRadius: "4cqw",
      },
      neumorphism: {
        background: "#d8dfea",
        borderRadius: "4cqw",
        boxShadow: [1, -1]
          .map(
            (s) =>
              s * x * 0.2 +
              "cqw " +
              s * x * 0.2 +
              "cqw 4cqw " +
              (s > 0 ? "#99aac2" : "white"),
          )
          .join(","),
      },
      claymorphism: {
        background: "#ffa293",
        borderRadius: "8cqw",
        boxShadow:
          "inset 1cqw 1cqw 3cqw #ffd5c7, inset -1cqw -" +
          x * 0.35 +
          "cqw 4cqw #c4525e,0 2cqw 3cqw #46203a40",
      },
      "flat-ui": { background: "#ffdd62", borderRadius: x + "cqw" },
      minimalism: {
        background: "white",
        borderTop: "1px solid",
        letterSpacing: x * 0.09 + "cqw",
      },
      brutalism: {
        background: "white",
        fontFamily: "monospace",
        border: x * 0.14 + "cqw solid",
      },
      neubrutalism: {
        background: "#d9ff60",
        border: ".7cqw solid black",
        boxShadow: x * 0.36 + "cqw " + x * 0.36 + "cqw black",
      },
      "swiss-design": {
        background: "#ff482b",
        fontSize: 6 + x * 0.5 + "cqw",
        letterSpacing: "-.5cqw",
      },
      editorial: {
        fontFamily: "Georgia,serif",
        fontSize: 6 + x * 0.55 + "cqw",
        borderBlock: "1px solid",
      },
      futuristic: {
        color: "#73fff5",
        background: "#0b1421",
        border: "1px solid",
        boxShadow: "0 0 " + x + "cqw #16ffff88",
        fontFamily: "monospace",
      },
    };
  return (
    <div
      className="grid size-full place-content-center justify-items-center gap-[4cqw] pt-[9cqw]"
      style={{
        background:
          (
            {
              glassmorphism:
                "radial-gradient(circle at 30% 40%,#ff7e45 0 19%,transparent 20%),linear-gradient(45deg,#ada7ff 50%,#9ce5ff 50%)",
              neumorphism: "#d8dfea",
              futuristic: "#081225",
              "flat-ui": "#5552be",
              editorial: "#fff2dc",
            } as Record<string, string>
          )[v] || "#f7eaea",
      }}
    >
      <div
        className="flex h-[31cqw] w-[73cqw] flex-col justify-between p-[4cqw] text-[8cqw] leading-none"
        style={plain ? { background: "white" } : theme[v]}
      >
        <div className="flex justify-between text-[3.5cqw] tracking-normal">
          <span>06 / 24</span>✳
        </div>
        <b>Form Fest</b>
      </div>
      <div
        className={
          "flex items-center gap-[4cqw] " +
          (v === "futuristic" || v === "flat-ui" ? "text-white" : "")
        }
      >
        {control}
        <button
          aria-pressed={plain}
          className={focus}
          onClick={() => set(!plain)}
        >
          {plain ? "Restore" : "Compare"}
        </button>
      </div>
    </div>
  );
}
