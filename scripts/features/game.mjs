import { inicio, names, girar, vizinho, conexao } from "../domain/network.mjs";
import { animate, durations } from "../motion.mjs";

export function initGame(dialog) {
  const grid = dialog.querySelector("#grid");
  const status = dialog.querySelector("#game-status");
  const reset = dialog.querySelector("#game-reset");
  const back = dialog.querySelector("#game-return");
  let board = [...inicio];
  let opener = null;
  let clicks = 0;
  const cells = board.map((_, index) => {
    const button = document.createElement("button");
    button.type = "button";
    button.className = "cell";
    button.addEventListener("click", () => {
      board[index] = girar(board[index]);
      render();
      animate(
        button,
        [{ transform: "rotate(-90deg)" }, { transform: "none" }],
        durations.state,
      );
    });
    button.addEventListener("keydown", (event) => {
      const direction = {
        ArrowUp: "N",
        ArrowRight: "L",
        ArrowDown: "S",
        ArrowLeft: "O",
      }[event.key];
      if (direction) {
        event.preventDefault();
        const neighbor = vizinho(index, direction);
        if (neighbor >= 0) cells[neighbor].focus();
      }
    });
    grid.append(button);
    return button;
  });

  function render() {
    const { reached, vitoria } = conexao(board);
    cells.forEach((button, index) => {
      button.replaceChildren();
      button.setAttribute(
        "aria-label",
        "Linha " +
          (Math.floor(index / 3) + 1) +
          ", coluna " +
          ((index % 3) + 1) +
          ", conexão " +
          [...board[index]].map((dir) => names[dir]).join(" e ") +
          (reached.has(index) ? ", energizada" : ""),
      );
      button.classList.toggle("lit", reached.has(index));
      for (const direction of board[index]) {
        const wire = document.createElement("span");
        wire.className = "wire " + direction;
        wire.setAttribute("aria-hidden", "true");
        button.append(wire);
      }
      const dot = document.createElement("span");
      dot.className = "cell-dot";
      dot.setAttribute("aria-hidden", "true");
      button.append(dot);
    });
    if (vitoria)
      document.querySelector(".site-footer").classList.add("network-restored");
    status.textContent = vitoria
      ? "Conexão restabelecida!"
      : "Gire uma peça para conectar os dois lados.";
    reset.textContent = vitoria ? "Jogar de novo" : "Reiniciar";
    back.hidden = !vitoria;
  }

  function open(trigger) {
    if (document.querySelector("dialog[open]")) return;
    opener = trigger;
    board = [...inicio];
    clicks = 0;
    document.getElementById("mark-status").textContent = "";
    render();
    dialog.showModal();
    cells[0].focus();
  }
  reset.addEventListener("click", () => {
    board = [...inicio];
    render();
    cells[0].focus();
  });
  dialog
    .querySelector("#game-close")
    .addEventListener("click", () => dialog.close());
  back.addEventListener("click", () => dialog.close());
  dialog.addEventListener("close", () => {
    clicks = 0;
    opener?.focus();
  });
  const mark = document.getElementById("mark");
  const markStatus = document.getElementById("mark-status");
  const direct = document.getElementById("open-game");
  mark.addEventListener("click", () => {
    clicks++;
    markStatus.textContent =
      clicks === 1
        ? "Mais dois toques para abrir o desafio"
        : clicks === 2
          ? "Falta um"
          : "";
    if (clicks === 3) open(mark);
  });
  mark.addEventListener("blur", () => {
    clicks = 0;
    markStatus.textContent = "";
  });
  direct.addEventListener("click", () => open(direct));
  direct.hidden = mark.hidden = false;
  return open;
}
