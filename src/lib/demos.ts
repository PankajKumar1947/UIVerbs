const reduced = matchMedia("(prefers-reduced-motion: reduce)");
function init(stage: HTMLElement) {
  const button = stage.querySelector<HTMLElement>(".surface")!;
  const type = stage.dataset.demo!;
  const setting = (name: string, initial: number) =>
    Number(stage.dataset[name] ?? initial);
  const emit = (detail: Record<string, number>) =>
    stage.dispatchEvent(new CustomEvent("adjust", { detail }));
  const configure = () => {
    stage.style.setProperty("--duration", setting("duration", 450) + "ms");
    stage.style.setProperty("--spread", setting("spread", 15) + "cqw");
    stage.style.setProperty("--angle", setting("angle", 15) + "deg");
    const drawing = stage.querySelector<SVGElement>(".drawing");
    if (drawing) {
      drawing.style.strokeWidth = String(setting("stroke", 1.05));
      drawing.style.rotate = setting("rotation", 0) + "deg";
    }
    const word = stage.querySelector<HTMLElement>(".word");
    if (word) word.style.fontSize = setting("size", 11.5) + "cqw";
    const press = stage.querySelector<HTMLElement>(".press");
    if (press) press.style.borderRadius = setting("rounding", 3) + "cqw";
    if (type === "Mesh") {
      stage.style.setProperty("--x", setting("x", 32) + "%");
      stage.style.setProperty("--y", setting("y", 55) + "%");
    }
  };
  if (stage.closest("[data-preview]")) {
    configure();
    stage.addEventListener("configure", configure);
  }
  stage.addEventListener("restart", () => {
    button.getAnimations({ subtree: true }).forEach((a) => a.cancel());
  });

  if (type === "Layers") {
    let pinned = false;
    stage.addEventListener("restart", () => {
      pinned = false;
      button.classList.remove("spread");
    });
    button.onpointerenter = (e) => {
      if (e.pointerType === "mouse") button.classList.add("spread");
    };
    button.onpointerleave = () => button.classList.toggle("spread", pinned);
    button.onclick = () =>
      button.classList.toggle("spread", (pinned = !pinned));
  }
  if (type === "Scramble") {
    const word = button.querySelector("b")!;
    const glyphs = "X#01%?AB*";
    let frame = 0,
      angle = 0;
    stage.addEventListener("restart", () => {
      cancelAnimationFrame(frame);
      word.textContent = "Scramble";
      angle = 0;
      button.querySelector("svg")!.removeAttribute("style");
    });
    button.onclick = () => {
      cancelAnimationFrame(frame);
      if (reduced.matches) {
        word.textContent = "Scramble";
        button.querySelector("svg")!.style.fill = angle++ % 2 ? "" : "#ff94cf";
        return;
      }
      button.querySelector("svg")!.style.rotate = (angle += 180) + "deg";
      const start = performance.now();
      function draw() {
        const step =
          ((performance.now() - start) * 8) / setting("duration", 750);
        word.textContent = [..."Scramble"]
          .map((c, i) =>
            i < step ? c : glyphs[Math.floor(Math.random() * glyphs.length)],
          )
          .join("");
        if (step < 8) frame = requestAnimationFrame(draw);
      }
      draw();
    };
  }
  if (type === "Deck") {
    const stack = button.querySelector(".deck")!;
    const original = [...stack.children];
    stage.addEventListener("restart", () => stack.replaceChildren(...original));
    button.onclick = () => {
      const deck = button.querySelector(".deck")!;
      deck.prepend(deck.lastElementChild!);
    };
  }
  if (type === "Magnet") {
    const pill = button.querySelector<HTMLElement>(".pill")!;
    button.onpointermove = (e) => {
      if (reduced.matches) return;
      const r = button.getBoundingClientRect();
      const limit = setting("travel", 36);
      pill.style.translate = [
        e.clientX - r.x - r.width / 2,
        e.clientY - r.y - r.height / 2,
      ]
        .map((v) => Math.min(limit, Math.max(-limit, v * 0.26)) + "px")
        .join(" ");
    };
    button.onpointerleave = () => (pill.style.translate = "");
    button.onclick = () =>
      pill.animate(
        reduced.matches
          ? [{ opacity: 0.6 }, { opacity: 1 }]
          : [{ scale: 1 }, { scale: 0.86 }, { scale: 1 }],
        setting("duration", 350),
      );
  }
  stage.addEventListener("restart", () =>
    stage.querySelectorAll(".press i").forEach((w) => w.remove()),
  );
  if (type === "Ripple")
    button.onclick = (e) => {
      const press = button.querySelector<HTMLElement>(".press")!;
      const r = press.getBoundingClientRect();
      const wave = document.createElement("i");
      const inside =
        e.clientX >= r.left &&
        e.clientX <= r.right &&
        e.clientY >= r.top &&
        e.clientY <= r.bottom;
      wave.style.left = inside ? e.clientX - r.left + "px" : "50%";
      wave.style.top = inside ? e.clientY - r.top + "px" : "50%";
      press.append(wave);
      wave.animate(
        [
          { scale: reduced.matches ? 1 : 0, opacity: 1 },
          { scale: 1, opacity: 0 },
        ],
        setting("duration", 600),
      ).onfinish = () => wave.remove();
    };
  if (["Lines", "Mesh", "Globe"].includes(type)) {
    const globe = type === "Globe" ? setupGlobe(stage) : null;
    let x = 0.32,
      y = 0.55;
    function set(a: number, b: number) {
      x = Math.min(1, Math.max(0, a));
      y = Math.min(1, Math.max(0, b));
      if (globe) globe(x);
      if (stage.closest("[data-preview]")) {
        if (type === "Lines") emit({ stroke: 0.3 + x * 2.4 });
        if (type === "Mesh") emit({ x: x * 100, y: y * 100 });
        return;
      }
      if (type === "Lines")
        button.querySelector("svg")!.style.strokeWidth = String(0.3 + x * 2.4);
      stage.style.setProperty("--x", x * 100 + "%");
      stage.style.setProperty("--y", y * 100 + "%");
    }
    const sync = () => {
      x =
        type === "Lines"
          ? (setting("stroke", 1.05) - 0.3) / 2.4
          : setting("x", 32) / 100;
      y = setting("y", 55) / 100;
    };
    sync();
    stage.addEventListener("configure", sync);
    function move(e: PointerEvent) {
      const r = button.getBoundingClientRect();
      set((e.clientX - r.x) / r.width, (e.clientY - r.y) / r.height);
    }
    button.onpointerdown = (e) => {
      button.setPointerCapture(e.pointerId);
      move(e);
    };
    button.onpointermove = (e) => {
      if (button.hasPointerCapture(e.pointerId)) move(e);
    };
    button.onkeydown = (e) => {
      if (!e.key.startsWith("Arrow")) return;
      e.preventDefault();
      set(
        x +
          (Number(e.key === "ArrowRight") - Number(e.key === "ArrowLeft")) *
            0.08,
        y +
          (Number(e.key === "ArrowDown") - Number(e.key === "ArrowUp")) * 0.08,
      );
    };
    button.onclick = (e) => {
      if (!e.detail) set((x + 0.25) % 1, y);
    };
  }
}
function setupGlobe(stage: HTMLElement) {
  const ctx = stage.querySelector("canvas")!.getContext("2d")!;
  const pause = stage.querySelector<HTMLButtonElement>(".pause")!;
  let angle = 0,
    playing = !reduced.matches,
    visible = false,
    frame = 0;
  const tau = Math.PI * 2;
  function draw() {
    ctx.clearRect(0, 0, 840, 540);
    ctx.fillStyle = "#b9ecff";
    for (let i = 1; i < 130; i++) {
      ctx.globalAlpha = (i % 7) / 9;
      ctx.fillRect(
        (i * 127) % 840,
        (i * i * 43) % 541,
        (i % 3) + 1,
        (i % 3) + 1,
      );
    }
    ctx.save();
    ctx.globalAlpha = 1;
    ctx.translate(420, 273);
    ctx.rotate((Number(stage.dataset.tilt ?? 18) * Math.PI) / 180);
    const R = 205;
    ctx.shadowColor = "#4faaff";
    ctx.shadowBlur = 14;
    ctx.strokeStyle = "#70e5ff";
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.arc(0, 0, R, 0, tau);
    ctx.stroke();
    ctx.shadowBlur = 0;
    for (let i = 0; i < 22; i++) {
      const t = (i * tau) / 22 + angle;
      ctx.strokeStyle = Math.cos(t) > 0 ? "#73dcffba" : "#36a8ff44";
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      for (let j = 0; j <= 64; j++) {
        const a = (j / 64 - 0.5) * Math.PI;
        ctx.lineTo(R * Math.cos(a) * Math.sin(t), R * Math.sin(a));
      }
      ctx.stroke();
      if (i % 3 === 0 && Math.cos(t) > 0) {
        const lat = ((i % 5) - 2) * 0.36;
        ctx.shadowBlur = 20;
        ctx.fillStyle = "#ecffff";
        ctx.beginPath();
        ctx.arc(R * Math.cos(lat) * Math.sin(t), R * Math.sin(lat), 6, 0, tau);
        ctx.fill();
        ctx.shadowBlur = 0;
      }
    }
    for (let i = -7; i <= 7; i++) {
      const lat = i * 0.19;
      ctx.strokeStyle = "#70dcff99";
      ctx.beginPath();
      ctx.ellipse(
        0,
        R * Math.sin(lat),
        R * Math.cos(lat),
        8 * Math.cos(lat),
        0,
        0,
        tau,
      );
      ctx.stroke();
    }
    ctx.restore();
  }
  let last = performance.now();
  function tick() {
    cancelAnimationFrame(frame);
    draw();
    if (visible && playing)
      frame = requestAnimationFrame((now) => {
        angle +=
          Math.min(50, now - last) *
          0.0000018 *
          Number(stage.dataset.speed ?? 100);
        last = now;
        tick();
      });
  }
  function toggle(value: boolean) {
    playing = value;
    pause.classList.toggle("paused", !value);
    pause.setAttribute("aria-label", value ? "Pause globe" : "Play globe");
    tick();
  }
  stage.addEventListener("configure", draw);
  stage.addEventListener("restart", () => {
    angle = 0;
    toggle(!reduced.matches);
  });
  pause.onclick = () => toggle(!playing);
  reduced.addEventListener("change", () => toggle(!reduced.matches));
  new IntersectionObserver(([entry]) => {
    visible = entry.isIntersecting;
    tick();
  }).observe(stage);
  toggle(playing);
  return (x: number) => {
    angle = x * tau;
    draw();
  };
}
const observer = new IntersectionObserver(
  (entries) => {
    for (const entry of entries)
      if (entry.isIntersecting) {
        observer.unobserve(entry.target);
        init(entry.target as HTMLElement);
      }
  },
  { rootMargin: "250px" },
);
document.querySelectorAll(".stage").forEach((stage) => observer.observe(stage));
