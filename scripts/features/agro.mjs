import { steps, passo } from "../domain/telemetry.mjs";
import { animate as play, fade, durations } from "../motion.mjs";
import { canonicalHref } from "../navigation.mjs";
import { telemetryMessage, sendLabel } from "./telemetry-session.mjs";

const layerLinks = [
  "#agro-iot",
  "#agro-iot",
  "#agro-iot",
  "#agro-api",
  "#agro-banco",
  "#agro-app",
];

export function initAgro(root, controller) {
  const get = (id) => root.querySelector("#" + id);
  let index = 0;
  const buttons = [...root.querySelectorAll("[data-step]")];
  const prev = get("agro-prev");
  const next = get("agro-next");
  const retry = get("agro-retry");
  const layer = document.createElement("a");
  layer.className = "step-evidence";
  layer.textContent = "Ver código desta camada →";
  get("agro-message").after(layer);
  get("agro-retry-sql").href = canonicalHref("sql-link");
  document.getElementById("agro-case-sql").href = canonicalHref("sql-link");

  const eventControls = document.getElementById("project-event-controls");
  const projectSend = document.getElementById("project-send");
  const projectReset = document.getElementById("project-reset");
  const projectStatus = document.getElementById("project-status");
  const count = document.getElementById("event-count");

  function render(animate = false) {
    const state = controller.state;
    buttons.forEach((button, position) => {
      button.classList.toggle("passed", position < index);
      if (position === index) button.setAttribute("aria-current", "step");
      else button.removeAttribute("aria-current");
    });
    get("agro-step-label").textContent =
      "Etapa " + (index + 1) + " de " + steps.length;
    get("agro-step-title").textContent = steps[index].title;
    get("agro-message").textContent = steps[index].text;
    layer.href = layerLinks[index];
    prev.disabled = index === 0;
    next.disabled = index === steps.length - 1;
    get("agro-reading").hidden = index !== 0 && index !== steps.length - 1;
    get("agro-db").hidden = index !== 4;
    get("agro-final").hidden = index !== steps.length - 1;
    retry.disabled = state.busy || state.attempts >= 2;
    retry.textContent =
      state.attempts === 0 ? "Enviar leitura" : "Simular reenvio";
    const rows = get("agro-rows");
    rows.replaceChildren(
      ...state.readings.map((item) => {
        const row = document.createElement("tr");
        for (const value of [item.id, item.raw]) {
          const cell = row.insertCell();
          cell.textContent = value;
        }
        return row;
      }),
    );
    get("agro-retry-status").textContent =
      state.attempts >= 2 && !state.busy
        ? "2 tentativas · 1 coleta. O identificador do evento é único."
        : state.busy
          ? "Transmitindo o evento…"
          : "";
    projectSend.textContent = sendLabel(state);
    projectSend.disabled = state.busy || state.attempts >= 2;
    projectReset.hidden = state.attempts === 0;
    projectStatus.textContent = telemetryMessage(state);
    count.textContent =
      state.readings.length === 1 ? "1 registro" : "0 registros";
    if (animate) {
      fade(root.querySelector(".agro-panel"), durations.step);
      play(
        buttons[index],
        [
          { boxShadow: "0 0 0 0 var(--signal)" },
          { boxShadow: "0 0 0 5px transparent" },
        ],
        durations.step,
      );
    }
  }

  function select(position) {
    index = position;
    // Reaching the bank in the narrated trace represents the first arrival.
    if (index >= 4 && controller.state.attempts === 0) controller.send(false);
    render(true);
  }

  buttons.forEach((button, position) =>
    button.addEventListener("click", () => select(position)),
  );
  prev.addEventListener("click", () => {
    select(passo(index, -1));
    if (prev.disabled) buttons[index].focus();
  });
  next.addEventListener("click", () => {
    select(passo(index, 1));
    if (next.disabled) buttons[index].focus();
  });
  retry.addEventListener("click", () => {
    controller.send();
    get("agro-retry-status").tabIndex = -1;
    get("agro-retry-status").focus();
  });
  get("agro-reset").addEventListener("click", () => {
    index = 0;
    controller.reset();
    render(true);
    buttons[0].focus();
  });
  projectSend.addEventListener("click", () => controller.send());
  projectReset.addEventListener("click", () => {
    index = 0;
    controller.reset();
    projectSend.focus();
  });
  let previousAttempts = controller.state.attempts;
  controller.subscribe((state) => {
    if (state.attempts === 0 && previousAttempts > 0) index = 0;
    previousAttempts = state.attempts;
    render();
  });
  get("agro-static").hidden = true;
  get("agro-controls").hidden = false;
  eventControls.hidden = false;
}
