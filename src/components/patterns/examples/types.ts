export interface ExampleProps {
  variant: string;
  duration: number;
  level: number;
  reduced: boolean;
  playing: boolean;
}
export const focus =
  "rounded-full border border-current/20 px-[4cqw] py-[1.8cqw] text-[3.7cqw] font-semibold transition-colors hover:bg-black/10 focus-visible:outline-2";
export const colors = ["#c8baff", "#ff915c", "#def46a", "#f4b8cf", "#87d6e8"];
export const clamp = (x: number) => Math.min(1, Math.max(0, x));
