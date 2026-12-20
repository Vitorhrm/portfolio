import { fade } from "../motion.mjs";
export const observacoes = Object.freeze({
  plan: "Um cadastro incorreto pode explicar um caso. Como os outros dois ficaram tão próximos?",
  compare:
    "Os planos mudam e o limite fica perto de 300 Mbps. Vale investigar o que os atendimentos têm em comum.",
  wifi: "Distância e interferência podem influenciar. Para comparar os resultados, eu repetiria o teste em condições equivalentes.",
});

export function initLab(root) {
  const choices = [...root.querySelectorAll("[data-lab]")];
  const message = root.querySelector("#lab-message");
  message.textContent = "";
  choices.forEach((button) => {
    button.setAttribute("aria-pressed", "false");
    button.addEventListener("click", () => {
      choices.forEach((choice) =>
        choice.setAttribute("aria-pressed", String(choice === button)),
      );
      message.textContent = observacoes[button.dataset.lab];
      fade(message);
    });
  });
  root.querySelector("#lab-reset").addEventListener("click", () => {
    message.textContent = "";
    choices.forEach((choice) => choice.setAttribute("aria-pressed", "false"));
    root.querySelector("#lab-outcome").open = false;
    choices[0].focus();
  });
  root.querySelector("#lab-static").hidden = true;
  root.querySelector("#lab-controls").hidden = false;
}
