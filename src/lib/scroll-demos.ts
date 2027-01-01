import type { Effect } from "./scroll-effects";
const reduced = matchMedia("(prefers-reduced-motion: reduce)");
function bind(root: HTMLElement) {
  const viewport = root.querySelector<HTMLElement>("[data-scroll]")!;
  const scene = root.querySelector<HTMLElement>("[data-scene]")!;
  const distance = root.querySelector<HTMLElement>("[data-distance]")!;
  const progress = root.querySelector<HTMLInputElement>("[data-progress]");
  const output = root.querySelector("output");
  const amount = root.querySelector<HTMLInputElement>("[data-amount]");
  const counter = scene.querySelector<HTMLElement>("[data-number]");
  const effect = root.dataset.effect as Effect;
  let last = 0,
    time = 0,
    settle = 0;
  const extent = () =>
    Math.max(1, viewport.scrollHeight - viewport.clientHeight);
  function render() {
    const actual = Math.min(1, Math.max(0, viewport.scrollTop / extent()));
    const factor = Number(amount?.value ?? 100) / 100;
    const value = Math.round(actual * 100);
    if (progress) progress.value = String(value);
    if (output) output.value = value + "%";
    // Reduced motion uses discrete poses for large spatial changes.
    const p =
      reduced.matches && effect === "timeline-fill"
        ? 1
        : reduced.matches &&
            ![
              "reading-progress",
              "scroll-text-fill",
              "sticky-header",
              "skew-scroll",
            ].includes(effect)
          ? Math.round(actual * 6) / 6
          : actual;
    scene.style.setProperty("--p", String(p));
    scene.style.setProperty("--amount", String(factor));
    if (counter)
      counter.innerText =
        effect === "scroll-scrubbing"
          ? Math.round(p * 360 * factor) + "°"
          : value + "%";
    if (effect === "skew-scroll") {
      const now = performance.now();
      const velocity =
        (viewport.scrollTop - last) / Math.max(16, Math.min(65, now - time));
      const tilt = reduced.matches
        ? 0
        : Math.max(-10, Math.min(10, velocity * 7 * factor));
      scene.style.setProperty("--tilt", tilt + "deg");
      last = viewport.scrollTop;
      time = now;
      clearTimeout(settle);
      settle = window.setTimeout(
        () => scene.style.setProperty("--tilt", "0deg"),
        110,
      );
    }
  }
  const updateAmount = () => {
    if (amount && effect === "pinned-horizontal-slide") {
      const fraction = viewport.scrollTop / extent();
      distance.style.height = Number(amount.value) * 1.8 + "%";
      viewport.scrollTop = fraction * extent();
    }
    render();
  };
  if (progress)
    progress.oninput = () => {
      viewport.scrollTop = (extent() * Number(progress.value)) / 100;
      render();
    };
  if (amount) amount.oninput = updateAmount;
  root.querySelector<HTMLButtonElement>("[data-reset]")!.onclick = () => {
    if (amount) amount.value = "100";
    viewport.scrollTop = last = 0;
    updateAmount();
  };
  viewport.addEventListener("scroll", render, { passive: true });
  reduced.addEventListener("change", render);
  new ResizeObserver(render).observe(viewport);
  render();
}
const observer = new IntersectionObserver(
  (entries) => {
    for (const entry of entries)
      if (entry.isIntersecting) {
        observer.unobserve(entry.target);
        bind(entry.target as HTMLElement);
      }
  },
  { rootMargin: "250px" },
);
document
  .querySelectorAll("[data-effect]")
  .forEach((root) => observer.observe(root));
