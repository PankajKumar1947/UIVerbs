import { useState, useEffect } from "react";
export function useIntensity(level: number) {
  const [value, set] = useState(level);
  useEffect(() => set(level), [level]);
  const control = (
    <input
      type="range"
      min={10}
      max={100}
      step={5}
      value={value}
      className="w-[42cqw] cursor-ew-resize accent-current"
      aria-label="Demo intensity"
      onChange={(e) => {
        const input = e.currentTarget
          .closest("[data-studio]")
          ?.querySelector<HTMLInputElement>('[data-setting="level"]');
        set(e.currentTarget.valueAsNumber);
        if (input) {
          input.value = e.currentTarget.value;
          input.dispatchEvent(new Event("input", { bubbles: true }));
        }
      }}
    />
  );
  return { value, control };
}
