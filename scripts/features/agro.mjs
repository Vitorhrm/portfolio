import { steps, passo, initialReading, resend } from "../domain/telemetry.mjs";
import { animate as play, fade, durations } from "../motion.mjs";

export function initAgro(root) {
  const get = (id) => root.querySelector("#" + id);
  let index = 0;
  let reading = initialReading();
  const buttons = [...root.querySelectorAll("[data-step]")];
  const prev = get("agro-prev");
  const next = get("agro-next");
  const retry = get("agro-retry");

  function render(animate = false) {
    buttons.forEach((button, position) => {
      button.classList.toggle("passed", position < index);
      if (position === index) button.setAttribute("aria-current", "step");
      else button.removeAttribute("aria-current");
    });
    get("agro-step-label").textContent =
      "Etapa " + (index + 1) + " de " + steps.length;
    get("agro-step-title").textContent = steps[index].title;
    get("agro-message").textContent = steps[index].text;
    prev.disabled = index === 0;
    next.disabled = index === steps.length - 1;
    get("agro-reading").hidden = index !== 0 && index !== steps.length - 1;
    get("agro-db").hidden = index !== 4;
    get("agro-final").hidden = index !== steps.length - 1;
    retry.disabled = reading.attempts >= 2;
    const rows = get("agro-rows");
    rows.replaceChildren(
      ...reading.readings.map((item) => {
        const row = document.createElement("tr");
        for (const value of [item.id, item.raw]) {
          const cell = row.insertCell();
          cell.textContent = value;
        }
        return row;
      }),
    );
    get("agro-retry-status").textContent =
      reading.attempts >= 2
        ? "2 tentativas · 1 coleta. O identificador do evento é único."
        : "";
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

  buttons.forEach((button, position) =>
    button.addEventListener("click", () => {
      index = position;
      render(true);
    }),
  );
  prev.addEventListener("click", () => {
    index = passo(index, -1);
    render(true);
    if (prev.disabled) buttons[index].focus();
  });
  next.addEventListener("click", () => {
    index = passo(index, 1);
    render(true);
    if (next.disabled) buttons[index].focus();
  });
  retry.addEventListener("click", () => {
    reading = resend(reading).reading;
    render(true);
    get("agro-retry-status").tabIndex = -1;
    get("agro-retry-status").focus();
  });
  get("agro-reset").addEventListener("click", () => {
    index = 0;
    reading = initialReading();
    render(true);
    buttons[0].focus();
  });
  render();
  get("agro-static").hidden = true;
  get("agro-controls").hidden = false;
}
