import { canonicalHref } from "../navigation.mjs";

export const catalog = Object.freeze([
  {
    group: "Projetos",
    label: "Ver projetos",
    target: "#projetos",
    aliases: "código projetos",
    icon: "code",
  },
  {
    group: "Projetos",
    label: "Testar um chamado",
    target: "#chamado",
    aliases: "java api spring mockmvc",
    icon: "code",
  },
  {
    group: "Projetos",
    label: "Conhecer o AgroSense",
    target: "#agrosense",
    aliases: "iot telemetria agro",
    icon: "sensor",
  },
  {
    group: "Projetos",
    label: "Ver banco de dados",
    target: "#agro-banco",
    aliases: "sql postgresql supabase",
    icon: "database",
  },
  {
    group: "Projetos",
    label: "Ver tecnologias",
    target: "#tecnologias",
    aliases: "competências ferramentas",
    icon: "chip",
  },
  {
    group: "Experiência",
    label: "Investigar Wi-Fi",
    target: "#investigacao",
    aliases: "wifi redes suporte",
    icon: "radio",
  },
  {
    group: "Experiência",
    label: "Como uso IA",
    target: "#metodo",
    aliases: "inteligência artificial ia",
    icon: "check",
  },
  {
    group: "Contato",
    label: "Imprimir currículo",
    action: "print",
    aliases: "curriculo cv",
    icon: "print",
  },
  {
    group: "Contato",
    label: "Contato",
    target: "#contato",
    aliases: "conversar email",
    icon: "arrow",
  },
  {
    group: "Contato",
    label: "Copiar e-mail",
    action: "copy",
    aliases: "email contato",
    icon: "copy",
  },
  {
    group: "Contato",
    label: "Abrir GitHub",
    anchor: "github-link",
    aliases: "github código",
    icon: "external",
  },
  {
    group: "Contato",
    label: "Abrir LinkedIn",
    anchor: "linkedin-link",
    aliases: "linkedin contato",
    icon: "external",
  },
  {
    group: "Mais",
    label: "Como este site foi construído",
    target: "#sobre-site",
    aliases: "bastidores site",
    icon: "code",
  },
  {
    group: "Mais",
    label: "Desafio de rede",
    action: "game",
    aliases: "jogo puzzle",
    icon: "game",
  },
]);

const normalize = (value) =>
  value
    .normalize("NFD")
    .replace(/\p{Diacritic}/gu, "")
    .toLowerCase()
    .replace(/[-\s]+/g, " ")
    .trim();

export function filtrar(query) {
  const words = normalize(query).split(" ").filter(Boolean);
  return catalog.filter((item) => {
    const terms = normalize(item.label + " " + item.aliases).split(" ");
    return words.every((word) =>
      terms.some(
        (term) => term === word || (word.length > 2 && term.startsWith(word)),
      ),
    );
  });
}

function makeIcon(name) {
  const svg = document.createElementNS("http://www.w3.org/2000/svg", "svg");
  svg.setAttribute("class", "icon");
  svg.setAttribute("aria-hidden", "true");
  const use = document.createElementNS(svg.namespaceURI, "use");
  use.setAttribute("href", "assets/icons/icons.svg#" + name);
  svg.append(use);
  return svg;
}

export function initSearch(dialog, { copy, game, go, print }) {
  const trigger = document.getElementById("buscar");
  const field = dialog.querySelector("#query");
  const results = dialog.querySelector("#results");
  const count = dialog.querySelector("#search-count");
  let navigating = false;
  function execute(item) {
    navigating = true;
    dialog.close();
    if (item.action === "print") {
      trigger.focus();
      print();
    } else if (item.action === "copy") copy(true);
    else if (item.action === "game") game(trigger);
    else if (item.target) go(item.target);
    else location.href = canonicalHref(item.anchor);
  }
  function render() {
    const items = filtrar(field.value);
    results.replaceChildren();
    count.textContent =
      items.length === 1
        ? "1 ação encontrada"
        : items.length
          ? items.length + " ações encontradas"
          : "Nenhuma ação encontrada";
    let group;
    for (const item of items) {
      if (group !== item.group) {
        group = item.group;
        const heading = document.createElement("div");
        heading.className = "result-group";
        heading.textContent = group;
        results.append(heading);
      }
      const button = document.createElement("button");
      button.type = "button";
      button.append(makeIcon(item.icon), document.createTextNode(item.label));
      button.addEventListener("click", () => execute(item));
      results.append(button);
    }
    results.querySelector("button")?.classList.add("active");
  }
  function open() {
    if (document.querySelector("dialog[open]")) return;
    navigating = false;
    field.value = "";
    render();
    dialog.showModal();
    field.focus();
  }
  trigger.addEventListener("click", open);
  dialog
    .querySelector("#search-close")
    .addEventListener("click", () => dialog.close());
  dialog.addEventListener("close", () => {
    field.value = "";
    if (!navigating) trigger.focus();
  });
  field.addEventListener("input", render);
  dialog.addEventListener("keydown", (event) => {
    const buttons = [...results.querySelectorAll("button")];
    const index = buttons.indexOf(document.activeElement);
    if (event.key === "Escape") {
      event.preventDefault();
      dialog.close();
      return;
    }
    if (event.key === "Enter" && document.activeElement === field) {
      event.preventDefault();
      buttons[0]?.click();
    }
    if (
      ["ArrowDown", "ArrowUp"].includes(event.key) &&
      buttons.length &&
      (document.activeElement === field || index >= 0)
    ) {
      event.preventDefault();
      const position =
        index < 0
          ? event.key === "ArrowDown"
            ? 0
            : buttons.length - 1
          : (index + (event.key === "ArrowDown" ? 1 : -1) + buttons.length) %
            buttons.length;
      buttons.forEach((button, i) =>
        button.classList.toggle("active", i === position),
      );
      buttons[position].focus();
    }
  });
  window.addEventListener("keydown", (event) => {
    const editable = event.target.closest(
      "input,textarea,select,[contenteditable=true]",
    );
    if (
      (event.ctrlKey || event.metaKey) &&
      event.key.toLowerCase() === "k" &&
      !event.repeat &&
      !event.isComposing &&
      !editable &&
      !document.querySelector("dialog[open]")
    ) {
      event.preventDefault();
      open();
    }
  });
  trigger.hidden = false;
}
