import type { Pattern } from "./catalog";
import type { Effect } from "./scroll-effects";

export type Values = Record<string, number>;
export type Setting = {
  key: string;
  label: string;
  min: number;
  max: number;
  value: number;
  step: number;
  unit: string;
  choices?: string[];
};
function range(
  key: string,
  label: string,
  min: number,
  max: number,
  value: number,
  unit = "",
  step = 1,
): Setting {
  return { key, label, min, max, value, unit, step };
}
const duration = (value: number) =>
  range("duration", "Duration", 150, 1500, value, " ms", 50);
const motion: Partial<Record<Effect, string>> = {
  parallax: "Depth",
  "skew-scroll": "Tilt strength",
  "scroll-scrubbing": "Orbit length",
  "sticky-stacking-cards": "Overlap",
  "cards-fan-out": "Spread",
  "card-flip-in": "Rotation",
};
export function settingsFor(demo: Pattern["demo"]): Setting[] {
  switch (demo.component) {
    case "Example":
      return [
        demo.props.family.startsWith("style")
          ? range("level", "Intensity", 10, 100, 60, "%")
          : duration(650),
        range("hue", "Hue rotation", 0, 330, 0, "°", 15),
      ];
    case "Scroll":
    case "Timeline": {
      const effect =
        demo.component === "Timeline" ? "timeline-fill" : demo.props.effect;
      const label = motion[effect];
      const controls = [
        range("distance", "Scroll distance", 60, 360, 180, "%", 10),
      ];
      if (label) controls.unshift(range("amount", label, 50, 120, 100, "%"));
      if (effect === "timeline-fill")
        controls.unshift(
          range(
            "steps",
            "Milestones",
            2,
            4,
            demo.component === "Timeline" ? demo.props.steps : 4,
          ),
        );
      if (effect !== "reading-progress")
        controls.push({
          ...range("ease", "Easing", 0, 2, 0),
          choices: ["Linear", "Ease in", "Ease out"],
        });
      return controls;
    }
    case "Magnet":
      return [
        range("travel", "Maximum travel", 10, 60, 36, " px"),
        duration(350),
      ];
    case "Layers":
      return [
        range("spread", "Layer separation", 10, 17, 15, "%"),
        duration(450),
      ];
    case "Scramble":
      return [duration(750), range("size", "Text size", 8, 13, 11.5, "%", 0.5)];
    case "Deck":
      return [range("angle", "Card angle", 4, 23, 15, "°"), duration(450)];
    case "Globe":
      return [
        range("speed", "Spin speed", 10, 250, 100, "%"),
        range("tilt", "Axis tilt", -45, 45, 18, "°"),
      ];
    case "Lines":
      return [
        range("stroke", "Line weight", 0.3, 2.7, 1.05, "", 0.05),
        range("rotation", "Rotation", 0, 180, 0, "°"),
      ];
    case "Mesh":
      return [
        range("x", "Focal point X", 0, 100, 32, "%"),
        range("y", "Focal point Y", 0, 100, 55, "%"),
      ];
    case "Ripple":
      return [
        duration(600),
        range("rounding", "Corner radius", 0, 8, 3, "%", 0.5),
      ];
  }
}
export function promptParts(base: string, v: Values) {
  const pct = (n: number) => Number(((n * (v.amount ?? 100)) / 100).toFixed(2));
  const tokens: Record<string, string | number> = {
    ...v,
    sun: pct(4),
    peaks: pct(12),
    ridge: pct(38),
    skew: pct(10),
    orbit: pct(360),
    offset: Number((12 - pct(4)).toFixed(2)),
    fan: Number((8 + pct(14)).toFixed(2)),
    flips: [36, 53, 70].map(pct).join(", "),
    radians: ((v.speed ?? 100) * 0.0018).toFixed(3),
  };
  let template = base;
  if (v.distance) {
    const easing = ["linear", "quadratic ease-in", "quadratic ease-out"];
    tokens.easing = easing[v.ease ?? 0];
    template +=
      " Map {{distance}}% of the viewport height to the complete animation with {{easing}} progress.";
  }
  return template.split(/{{(\w+)}}/g).map((part, index) => {
    if (index % 2 === 0) return { text: part, dynamic: false };
    if (!Object.hasOwn(tokens, part))
      throw new Error("Unknown prompt token " + part);
    return { text: String(tokens[part]), dynamic: true };
  });
}

export function describeSettings(base: string, v: Values) {
  return promptParts(base, v)
    .map((part) => part.text)
    .join("");
}

export function defaultPrompt(p: Pattern) {
  return describeSettings(
    p.prompt,
    Object.fromEntries(settingsFor(p.demo).map((s) => [s.key, s.value])),
  );
}
