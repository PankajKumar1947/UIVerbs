import type { Effect } from "./scroll-effects";
const reduced = matchMedia("(prefers-reduced-motion: reduce)");
function bind(root: HTMLElement) {
  const viewport = root.querySelector<HTMLElement>("[data-scroll]")!;
  const scene = root.querySelector<HTMLElement>("[data-scene]")!;
  const distance = root.querySelector<HTMLElement>("[data-distance]")!;
  const preview = root.closest("[data-preview]");
  const progress = preview?.querySelector<HTMLInputElement>("[data-progress]");
  const output = preview?.querySelector("output");
  let factor = 1,
    ease = 0;
  const counter = scene.querySelector<HTMLElement>("[data-number]");
  const effect = root.dataset.effect as Effect;
  let last = 0,
    time = 0,
    settle = 0;
  const extent = () =>
    Math.max(1, viewport.scrollHeight - viewport.clientHeight);
  function render() {
    const fraction = Math.min(1, Math.max(0, viewport.scrollTop / extent()));
    const actual =
      ease === 1
        ? fraction ** 2
        : ease === 2
          ? 1 - (1 - fraction) ** 2
          : fraction;
    const value = Math.round(fraction * 100);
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
    if (effect === "skew-scroll" || effect === "marquee-scroll-velocity") {
      const now = performance.now();
      const velocity =
        (viewport.scrollTop - last) / Math.max(16, Math.min(65, now - time));
      const tilt = reduced.matches
        ? 0
        : Math.max(-10 * factor, Math.min(10 * factor, velocity * 7 * factor));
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
  function configure() {
    const fraction = viewport.scrollTop / extent();
    factor = Number(root.dataset.amount ?? 100) / 100;
    ease = Number(root.dataset.ease ?? 0);
    distance.style.height = (root.dataset.distance ?? 180) + "%";
    const count = Number(root.dataset.steps ?? 4);
    if (preview)
      root
        .querySelectorAll<HTMLElement>("[data-milestone]")
        .forEach((el, i) => {
          el.hidden = i >= count;
          el.querySelector("span")!.style.setProperty(
            "--lit",
            "clamp(0,(var(--p) - " + i / (count - 1) + " + .035) * 30,1)",
          );
        });
    viewport.scrollTop = fraction * extent();
    render();
  }
  root.addEventListener("configure", configure);
  const reset = root.querySelector<HTMLButtonElement>("[data-reset]");
  if (reset)
    reset.onclick = () => {
      viewport.scrollTop = last = 0;
      render();
    };
  if (progress)
    progress.oninput = () => {
      viewport.scrollTop = (extent() * Number(progress.value)) / 100;
      render();
    };
  viewport.addEventListener("scroll", render, { passive: true });
  reduced.addEventListener("change", render);
  new ResizeObserver(render).observe(viewport);
  configure();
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
