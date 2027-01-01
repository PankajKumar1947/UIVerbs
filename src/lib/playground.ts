import { promptParts, type Values } from "./pattern-settings";
const studio = document.querySelector<HTMLElement>("[data-studio]")!;
const get = <T extends HTMLElement = HTMLElement>(selector: string) =>
  studio.querySelector<T>(selector)!;
const preview = get("[data-preview]");
const demo = get("[data-effect],[data-demo]");
const scroller = get("[data-scroll]");
const frame = get("[data-view]");
const fullscreen = get("button[data-fullscreen]");
const inputs = [
  ...studio.querySelectorAll<HTMLInputElement | HTMLSelectElement>(
    "[data-setting]",
  ),
];
const defaults = inputs.map((input) => input.value);
const play = get<HTMLButtonElement>("[data-play]");
const progress = get<HTMLInputElement>("[data-progress]");
let raf = 0;
function stop() {
  cancelAnimationFrame(raf);
  if (!play) return;
  play.removeAttribute("data-playing");
  play.title = "Play demo";
  play.setAttribute("aria-label", play.title);
}
if (play) {
  play.onclick = () => {
    if (play.hasAttribute("data-playing")) return stop();
    play.setAttribute("data-playing", "");
    play.title = "Pause demo";
    play.setAttribute("aria-label", play.title);
    const start = performance.now();
    const from = Number(progress.value) >= 99 ? 0 : Number(progress.value);
    function tick(now: number) {
      const value = Math.min(100, from + (now - start) / 50);
      scroller.scrollTop =
        ((scroller.scrollHeight - scroller.clientHeight) * value) / 100;
      if (value < 100) raf = requestAnimationFrame(tick);
      else stop();
    }
    raf = requestAnimationFrame(tick);
  };
  for (const event of ["wheel", "pointerdown", "keydown"])
    preview.addEventListener(event, (e) => {
      if (!play.contains(e.target as Node)) stop();
    });
  const space = get(".preview-space");
  space.addEventListener(
    "wheel",
    (event) => {
      if (
        preview.dataset.full !== "true" ||
        scroller.contains(event.target as Node) ||
        event.ctrlKey
      )
        return;
      event.preventDefault();
      scroller.scrollTop += event.deltaY * (event.deltaMode === 1 ? 16 : 1);
    },
    { passive: false },
  );
  new IntersectionObserver(([entry]) => {
    if (!entry.isIntersecting) stop();
  }).observe(preview);
  document.addEventListener("visibilitychange", () => {
    if (document.hidden) stop();
  });
}
function resize(action: () => void) {
  const fraction = progress ? Number(progress.value) / 100 : 0;
  action();
  if (scroller)
    scroller.scrollTop =
      fraction * (scroller.scrollHeight - scroller.clientHeight);
}
const devices = preview.querySelectorAll<HTMLButtonElement>("[data-device]");
devices.forEach(
  (btn) =>
    (btn.onclick = () =>
      resize(() => {
        frame.dataset.view = btn.dataset.device;
        devices.forEach((other) =>
          other.setAttribute("aria-pressed", String(btn === other)),
        );
      })),
);
function expand(active: boolean) {
  resize(() => {
    preview.dataset.full = String(active);
    document.documentElement.classList.toggle("overflow-hidden", active);
    fullscreen.title = active ? "Exit fullscreen" : "Enter fullscreen";
    fullscreen.setAttribute("aria-label", fullscreen.title);
  });
  if (active) (scroller ?? get(".surface")).focus({ preventScroll: true });
  else fullscreen.focus({ preventScroll: true });
}
fullscreen.onclick = async () => {
  if (preview.dataset.full === "true") {
    if (document.fullscreenElement === preview) await document.exitFullscreen();
    else expand(false);
  } else {
    expand(true);
    // Keep the full-window view on browsers without native fullscreen.
    try {
      await preview.requestFullscreen();
    } catch {}
  }
};
document.addEventListener("fullscreenchange", () =>
  expand(document.fullscreenElement === preview),
);
document.addEventListener("keydown", (e) => {
  if (preview.dataset.full !== "true") return;
  if (e.key === "Escape" && !document.fullscreenElement) expand(false);
  if (e.key === "Tab") {
    const targets = [
      ...preview.querySelectorAll<HTMLElement>('button,[tabindex="0"],input'),
    ];
    if (e.shiftKey && document.activeElement === targets[0]) {
      e.preventDefault();
      targets.at(-1)?.focus();
    } else if (!e.shiftKey && document.activeElement === targets.at(-1)) {
      e.preventDefault();
      targets[0].focus();
    }
  }
});
function restart() {
  stop();
  if (scroller) scroller.scrollTop = 0;
  demo.dispatchEvent(new Event("restart"));
}
get("[data-restart]").onclick = restart;
const prompt = get("[data-prompt]");
prompt.toggleAttribute("data-collapsed", true);
const togglePrompt = get<HTMLButtonElement>("[data-toggle-prompt]");
const toggleLabel = get("[data-toggle-label]");
function measurePrompt() {
  if (togglePrompt.getAttribute("aria-expanded") === "false") {
    togglePrompt.hidden = prompt.scrollHeight <= prompt.clientHeight + 1;
  }
}
togglePrompt.onclick = () => {
  const expanded = togglePrompt.getAttribute("aria-expanded") !== "true";
  togglePrompt.setAttribute("aria-expanded", String(expanded));
  toggleLabel.textContent = expanded ? "Show less" : "Show full prompt";
  prompt.toggleAttribute("data-collapsed", !expanded);
  measurePrompt();
};
new ResizeObserver(measurePrompt).observe(prompt);

function configure() {
  const values: Values = {};
  for (const input of inputs) {
    const key = input.dataset.setting!;
    values[key] = Number(input.value);
    demo.dataset[key] = input.value;
    const out = input.closest("label")?.querySelector("output");
    if (out) out.value = input.value + (input.dataset.unit ?? "");
  }
  demo.dispatchEvent(new Event("configure"));
  const parts = promptParts(studio.dataset.base!, values);
  prompt.replaceChildren(
    ...parts.map(({ text, dynamic }) => {
      if (!dynamic) return text;
      const mark = document.createElement("mark");
      mark.textContent = text;
      return mark;
    }),
  );
  get("[data-copy]").dataset.copy = prompt.textContent ?? "";
  measurePrompt();
}
const shared = new URLSearchParams(location.hash.slice(1));
inputs.forEach((input) => {
  const v = shared.get(input.dataset.setting!);
  if (v !== null && Number.isFinite(Number(v))) {
    if (
      input instanceof HTMLInputElement ||
      [...input.options].some((o) => o.value === v)
    )
      input.value = v;
  }
  input.addEventListener("input", configure);
});
demo.addEventListener("adjust", (e) => {
  const changes = (e as CustomEvent<Values>).detail;
  inputs.forEach((input) => {
    const key = input.dataset.setting!;
    if (key in changes) input.value = String(changes[key]);
  });
  configure();
});
get("[data-restore]").onclick = () => {
  inputs.forEach((input, i) => (input.value = defaults[i]));
  configure();
  restart();
};
const share = get<HTMLButtonElement>("[data-share]");
const original = share.innerHTML;
let timeout: number;
share.onclick = async () => {
  const url = new URL(location.href);
  const params = new URLSearchParams();
  inputs.forEach((input, i) => {
    if (input.value !== defaults[i])
      params.set(input.dataset.setting!, input.value);
  });
  url.hash = params.toString();
  try {
    await navigator.clipboard.writeText(url.href);
    share.textContent = "Link copied";
    clearTimeout(timeout);
    timeout = window.setTimeout(() => (share.innerHTML = original), 1800);
  } catch {
    window.prompt("Copy link", url.href);
  }
};
configure();
