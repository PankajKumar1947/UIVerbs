export const titles = [
  "Sierra",
  "Sonar",
  "Flora",
  "Lunar",
  "Forma",
  "Marea",
  "Pulse",
  "Echo",
];
const posters = titles.map((name) => "/prints/" + name.toLowerCase() + ".svg");
export const printAt = (i: number) =>
  posters[((i % posters.length) + posters.length) % posters.length];
export function Poster({ index }: { index: number }) {
  return (
    <img
      src={printAt(index)}
      draggable={false}
      alt=""
      className="pointer-events-none size-full object-cover select-none"
    />
  );
}
