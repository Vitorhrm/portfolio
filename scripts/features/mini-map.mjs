export function initMiniMap() {
  const choices = document.getElementById("mini-choices");
  if (!choices) return;
  const result = document.getElementById("mini-result");
  const selected = new Set(["algoritmos", "banco"]);
  function render() {
    const backend =
      (selected.has("algoritmos") ? 3 : 0) + (selected.has("banco") ? 3 : 0);
    const infra = selected.has("redes") ? 3 : 0;
    document
      .getElementById("mini-backend")
      .classList.toggle("selected", backend > 0 && backend >= infra);
    document
      .getElementById("mini-infra")
      .classList.toggle("selected", infra > 0 && infra >= backend);
    result.textContent = !selected.size
      ? "Selecione disciplinas para comparar afinidades."
      : backend === infra
        ? "Exemplo ilustrativo: afinidade semelhante com as duas áreas."
        : "Exemplo ilustrativo: maior afinidade com " +
          (backend > infra ? "back-end." : "infraestrutura.");
  }
  choices.querySelectorAll("button").forEach((button) =>
    button.addEventListener("click", () => {
      const course = button.dataset.course;
      if (selected.has(course)) selected.delete(course);
      else selected.add(course);
      button.setAttribute("aria-pressed", String(selected.has(course)));
      render();
    }),
  );
  choices.hidden = false;
  render();
}
