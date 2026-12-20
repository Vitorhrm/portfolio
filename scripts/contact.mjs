import { go } from "./navigation.mjs";

export async function copyEmail(fromSearch = false) {
  const email = document.getElementById("email");
  const status = document.getElementById("email-status");
  try {
    await navigator.clipboard.writeText(email.textContent.trim());
    status.textContent = "E-mail copiado.";
    if (fromSearch) go("#contato");
  } catch {
    status.textContent = "Selecione o endereço e copie manualmente.";
    if (fromSearch) go("#contato");
    const range = document.createRange();
    range.selectNodeContents(email);
    window.getSelection().removeAllRanges();
    window.getSelection().addRange(range);
  }
}

export function printResume() {
  window.print();
}

export function initContact() {
  const copy = document.getElementById("copy-email");
  if (navigator.clipboard?.writeText) {
    copy.hidden = false;
    copy.addEventListener("click", () => copyEmail());
  }
  for (const id of ["print", "header-print"]) {
    const button = document.getElementById(id);
    button.hidden = false;
    button.addEventListener("click", printResume);
  }
}
