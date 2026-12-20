import { inicial, aplicar } from "../domain/ticket.mjs";
import { animate, fade, durations } from "../motion.mjs";

export function initTicket(root) {
  const get = (id) => root.querySelector("#" + id);
  let history = inicial();
  const first = get("ticket-first");
  const second = get("ticket-second");
  const status = get("ticket-status");
  const path = get("history");
  const test = get("java-test");

  function render() {
    const count = history.length;
    [...path.children].forEach((item, index) => {
      item.classList.toggle("reached", index < count);
      if (index === count - 1) item.setAttribute("aria-current", "step");
      else item.removeAttribute("aria-current");
    });
    first.hidden = second.hidden = count === 3;
    if (count < 3) {
      first.textContent =
        count === 1 ? "Tentar resolver agora" : "Resolver chamado";
      second.textContent =
        count === 1 ? "Iniciar atendimento" : "Repetir status";
    }
    test.classList.toggle("emphasis", count === 3);
  }

  function attempt(destino) {
    const before = history.length;
    const result = aplicar(history, destino);
    history = result.historico;
    const count = history.length;
    status.textContent =
      result.http === 409
        ? "409 · O chamado continua aberto. Comece o atendimento antes de resolver."
        : count === before
          ? "200 · A mesma etapa não entra duas vezes no histórico."
          : count === 2
            ? "200 · Atendimento iniciado. O histórico agora tem duas etapas."
            : "200 · Resolvido. As três etapas ficaram registradas.";
    status.className = result.http === 409 ? "error" : "success";
    path.classList.toggle("conflict", result.http === 409);
    get("ticket-code").textContent = JSON.stringify({ status: destino });
    get("ticket-http-status").textContent =
      result.http === 409 ? "409 Conflict" : "200 OK";
    get("ticket-http-status").classList.toggle(
      "conflict-status",
      result.http === 409,
    );
    render();
    if (count === 3) test.focus();
    else if (count > before) first.focus();
    fade(status, durations.state);
    animate(
      path.querySelector("[aria-current=step] .dot"),
      [{ transform: "scale(.9)" }, { transform: "scale(1)" }],
      durations.state,
    );
  }

  first.addEventListener("click", () => attempt("RESOLVED"));
  second.addEventListener("click", () => attempt("IN_PROGRESS"));
  get("ticket-reset").addEventListener("click", () => {
    history = inicial();
    path.classList.remove("conflict");
    status.className = "";
    status.textContent = "Chamado aberto novamente para a simulação.";
    get("ticket-code").textContent = "Nenhuma tentativa HTTP nesta simulação.";
    get("ticket-http-status").textContent = "Aguardando ação";
    get("ticket-http-status").classList.remove("conflict-status");
    render();
    first.focus();
  });
  render();
  get("ticket-static").hidden = true;
  get("ticket-controls").hidden = false;
}
