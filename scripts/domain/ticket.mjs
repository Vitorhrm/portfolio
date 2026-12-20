export const states = Object.freeze(["OPEN", "IN_PROGRESS", "RESOLVED"]);

export function inicial() {
  return [states[0]];
}

export function aplicar(historico, destino) {
  if (
    !Array.isArray(historico) ||
    historico.length === 0 ||
    historico.length > states.length ||
    historico.some((status, index) => status !== states[index]) ||
    !states.includes(destino)
  ) {
    throw new TypeError("Histórico ou destino inválido.");
  }
  const atual = historico.length - 1;
  const next = states.indexOf(destino);
  if (next === atual + 1) {
    return { historico: [...historico, destino], http: 200 };
  }
  return { historico: [...historico], http: next === atual ? 200 : 409 };
}
