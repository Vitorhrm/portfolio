const preference =
  typeof matchMedia === "function"
    ? matchMedia("(prefers-reduced-motion: reduce)")
    : null;
const activeEffects = new Map();

export const durations = Object.freeze({
  change: 280,
  state: 320,
  step: 470,
  reveal: 430,
  chart: 570,
  signal: 1080,
});

function cancelAll() {
  for (const animation of activeEffects.values()) animation.cancel();
  activeEffects.clear();
}

preference?.addEventListener("change", () => {
  if (preference?.matches) {
    cancelAll();
    document.getElementById("hero-product")?.classList.remove("signal-run");
  }
});

export function animate(
  element,
  frames,
  duration = durations.change,
  delay = 0,
) {
  if (!element || preference?.matches || !element.animate) return;
  activeEffects.get(element)?.cancel();
  const animation = element.animate(frames, {
    duration,
    delay,
    easing: "cubic-bezier(.22,.61,.36,1)",
    fill: "none",
  });
  activeEffects.set(element, animation);
  animation.finished
    .catch(() => {})
    .finally(() => {
      if (activeEffects.get(element) === animation)
        activeEffects.delete(element);
    });
}

export function fade(element, duration = durations.change) {
  animate(
    element,
    [
      { opacity: 0.85, transform: "translateY(6px)" },
      { opacity: 1, transform: "none" },
    ],
    duration,
  );
}

export function animatePreview(mode, initial = false) {
  const product = document.getElementById("hero-product");
  if (!product || preference.matches) return;
  product.classList.remove("signal-run");
  if (mode === "telemetry") {
    if (initial) {
      product.classList.add("signal-run");
      animate(
        product.querySelector(".signal-flow"),
        [{ opacity: 0.7 }, { opacity: 1 }],
        durations.signal,
      );
    } else {
      fade(product.querySelector("#preview-telemetry"));
    }
  } else if (mode === "ticket") {
    fade(product.querySelector("#preview-ticket"));
    animate(
      product.querySelector(".preview-response"),
      [
        { opacity: 0.65, transform: "translateX(-9px)" },
        { opacity: 1, transform: "none" },
      ],
      initial ? 950 : 280,
    );
  } else if (mode === "infra") {
    animateBars(product.querySelector("#preview-infra"));
  } else {
    fade(product.querySelector("#preview-frontend"));
  }
}

function animateBars(root) {
  root?.querySelectorAll(".bar").forEach((bar, index) => {
    animate(
      bar,
      [{ transform: "scaleX(.05)" }, { transform: "scaleX(1)" }],
      durations.chart,
      index * 25,
    );
  });
}

export function initReveal() {
  if (!("IntersectionObserver" in window)) return;
  const observer = new IntersectionObserver(
    (entries) => {
      for (const entry of entries) {
        if (!entry.isIntersecting) continue;
        observer.unobserve(entry.target);
        if (!preference?.matches) {
          if (entry.target.matches(".wifi-chart")) animateBars(entry.target);
          else
            animate(
              entry.target,
              [
                { opacity: 0.66, transform: "translateY(12px)" },
                { opacity: 1, transform: "none" },
              ],
              durations.reveal,
            );
        }
      }
    },
    { threshold: 0.18 },
  );
  document
    .querySelectorAll(
      ".architecture-figure,.minor-inner figure,.sheet,#investigacao .wifi-chart",
    )
    .forEach((item) => observer.observe(item));
}
