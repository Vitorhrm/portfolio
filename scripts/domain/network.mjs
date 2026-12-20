export const inicio = Object.freeze([
  "NS",
  "NS",
  "NO",
  "LO",
  "NO",
  "NL",
  "NS",
  "LS",
  "NS",
]);
const dirs = ["N", "L", "S", "O"];
export const names = { N: "norte", L: "leste", S: "sul", O: "oeste" };

export function girar(piece) {
  return [...piece]
    .map((direction) => dirs[(dirs.indexOf(direction) + 1) % 4])
    .sort((a, b) => dirs.indexOf(a) - dirs.indexOf(b))
    .join("");
}

export function vizinho(index, dir) {
  const row = Math.floor(index / 3);
  const col = index % 3;
  return {
    N: row > 0 ? index - 3 : -1,
    L: col < 2 ? index + 1 : -1,
    S: row < 2 ? index + 3 : -1,
    O: col > 0 ? index - 1 : -1,
  }[dir];
}

export function conexao(board) {
  const reached = new Set();
  const queue = [];
  if (board[0].includes("O")) {
    queue.push(0);
    reached.add(0);
  }
  for (const index of queue) {
    for (const dir of board[index]) {
      const neighbor = vizinho(index, dir);
      const opposite = dirs[(dirs.indexOf(dir) + 2) % 4];
      if (
        neighbor >= 0 &&
        !reached.has(neighbor) &&
        board[neighbor].includes(opposite)
      ) {
        reached.add(neighbor);
        queue.push(neighbor);
      }
    }
  }
  return { reached, vitoria: reached.has(8) && board[8].includes("L") };
}
