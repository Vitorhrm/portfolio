import { canonicalHref } from "../navigation.mjs";
import { sendLabel, telemetryMessage } from "./telemetry-session.mjs";

export function initScene(controller) {
  const scene = document.getElementById("serra-scene");
  const controls = document.getElementById("scene-controls");
  const send = document.getElementById("scene-send");
  const restart = document.getElementById("scene-reset");
  const status = document.getElementById("scene-status");
  const sql = document.getElementById("scene-sql");
  const preference = matchMedia("(prefers-reduced-motion: reduce)");
  let visible = false;
  let introPlayed = false;
  let previousAttempts = 0;

  sql.href = canonicalHref("sql-link");
  const observer = new IntersectionObserver(
    ([entry]) => {
      visible = entry.isIntersecting;
      if (!visible) {
        scene.classList.remove("is-intro", "is-transmitting");
        return;
      }
      if (!introPlayed) {
        introPlayed = true;
        if (!preference.matches && controller.state.attempts === 0)
          scene.classList.add("is-intro");
      }
    },
    { threshold: 0.12 },
  );
  observer.observe(scene);

  preference.addEventListener("change", () => {
    if (preference.matches)
      scene.classList.remove("is-intro", "is-transmitting");
  });
  controller.subscribe((state) => {
    scene.classList.toggle("has-reading", state.attempts > 0);
    if (state.attempts !== previousAttempts) {
      scene.classList.remove("is-intro", "is-transmitting");
      if (state.busy && visible && !preference.matches) {
        // Restart only the discrete transmission, with a stable shared state.
        void scene.offsetWidth;
        scene.classList.add("is-transmitting");
      }
    }
    if (!state.busy) scene.classList.remove("is-transmitting");
    previousAttempts = state.attempts;
    send.textContent = sendLabel(state);
    send.disabled = state.busy || state.attempts >= 2;
    restart.hidden = state.attempts === 0;
    status.textContent = state.attempts ? telemetryMessage(state) : "";
    sql.hidden = state.attempts < 2 || state.busy;
  });
  send.addEventListener("click", () => controller.send());
  restart.addEventListener("click", () => {
    controller.reset();
    send.focus();
  });
  controls.hidden = false;
}
