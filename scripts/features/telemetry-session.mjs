import { createTelemetrySession } from "../domain/telemetry.mjs";

export function createTelemetryController() {
  const session = createTelemetrySession();
  const preference = matchMedia("(prefers-reduced-motion: reduce)");
  let timer;

  function finish() {
    window.clearTimeout(timer);
    session.finish();
  }

  preference.addEventListener("change", () => {
    if (preference.matches) finish();
  });
  document.addEventListener("visibilitychange", () => {
    if (document.hidden) finish();
  });

  return {
    get state() {
      return session.state;
    },
    subscribe: session.subscribe,
    send(animate = true) {
      const animateNow = animate && !preference.matches && !document.hidden;
      if (!session.send(animateNow)) return false;
      if (animateNow) timer = window.setTimeout(finish, 1100);
      return true;
    },
    reset() {
      window.clearTimeout(timer);
      session.reset();
    },
    finish,
  };
}

export function telemetryMessage(state) {
  if (state.busy)
    return state.attempts === 1
      ? "Enviando leitura…"
      : "Reenviando o mesmo evento…";
  if (state.attempts === 2)
    return "2 envios, 1 registro. O banco reconheceu o mesmo identificador.";
  if (state.attempts === 1) return "Leitura recebida · 1 registro";
  return "Nenhum envio ainda.";
}

export function sendLabel(state) {
  if (state.busy) return state.attempts === 1 ? "Enviando…" : "Reenviando…";
  if (state.attempts === 2) return "Leitura já registrada";
  if (state.attempts === 1) return "Reenviar a mesma leitura";
  return "Enviar leitura";
}
