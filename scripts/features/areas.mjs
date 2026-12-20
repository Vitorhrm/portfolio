import { canonicalHref } from "../navigation.mjs";
import { animatePreview, fade } from "../motion.mjs";

export const areas = Object.freeze({
  "": {
    label: "Geral",
    mode: "telemetry",
    preview: "AgroSense / Telemetria",
    cta: "Explorar meus projetos",
    target: "#projetos",
    links: [{ label: "API Java", target: "#chamado" }],
  },
  backend: {
    label: "Back-end",
    mode: "ticket",
    preview: "API Java / Fluxo HTTP",
    cta: "Testar a API Java",
    target: "#chamado",
    title: "Uma requisição, uma transição protegida.",
    code: "200 OK",
    status: "IN_PROGRESS",
    current: 1,
    response: "O histórico só muda quando a próxima etapa é válida.",
    links: [
      { label: "API Java", target: "#chamado" },
      { label: "API Node.js", target: "#agro-api" },
    ],
  },
  qa: {
    label: "QA",
    mode: "ticket",
    preview: "MockMvc / Regra de transição",
    cta: "Testar uma transição",
    target: "#chamado",
    title: "Um 409 protege a ordem do atendimento.",
    code: "409 Conflict",
    status: "RESOLVED",
    current: 0,
    response: "Tentar resolver a partir de OPEN retorna 409.",
    links: [
      { label: "Teste MockMvc", anchor: "java-test" },
      { label: "Investigar Wi-Fi", target: "#investigacao" },
    ],
  },
  frontend: {
    label: "Front-end",
    mode: "frontend",
    preview: "AgroSense / Web e Android",
    cta: "Conhecer a interface",
    target: "#agro-app",
    links: [
      { label: "Aplicativo", target: "#agro-app" },
      { label: "Demo Conexões SI", anchor: "conexoes-web" },
    ],
  },
  infra: {
    label: "Infraestrutura",
    mode: "infra",
    preview: "Wi-Fi / Diagnóstico",
    cta: "Investigar o Wi-Fi",
    target: "#investigacao",
    links: [
      { label: "Investigar Wi-Fi", target: "#investigacao" },
      { label: "Virtualização", target: "#infra" },
    ],
  },
});

export function areaValida(search) {
  const values = new URLSearchParams(search).getAll("area");
  return values.length === 1 && Object.hasOwn(areas, values[0])
    ? values[0]
    : "";
}

export function initAreas(root) {
  const radios = [...root.querySelectorAll("[name=area]")];
  const summary = root.querySelector("#area-summary");
  const cta = document.getElementById("hero-cta");
  let previous;
  function render() {
    const value = areaValida(location.search);
    const area = areas[value];
    const initial = previous === undefined;
    if (!initial && previous === value) return;
    previous = value;
    radios.forEach((radio) => {
      radio.checked = radio.value === value;
    });
    document.getElementById("preview-label").textContent = area.preview;
    document.querySelectorAll(".preview-content").forEach((panel) => {
      panel.hidden = panel.id !== "preview-" + area.mode;
    });
    if (area.mode === "ticket") {
      document.getElementById("preview-ticket-title").textContent = area.title;
      document.getElementById("preview-http-code").textContent = area.code;
      document.getElementById("preview-body").textContent = JSON.stringify({
        status: area.status,
      });
      document
        .querySelectorAll(".preview-states span")
        .forEach((item, index) =>
          item.classList.toggle("active", index === area.current),
        );
      document.getElementById("preview-http-message").textContent =
        area.response;
    }
    cta.firstChild.textContent = area.cta + " ";
    cta.href = area.target;
    summary.replaceChildren();
    const label = document.createElement("strong");
    label.textContent = area.label + " · Evidências";
    summary.append(label);
    for (const info of area.links) {
      const link = document.createElement("a");
      link.textContent = info.label + " →";
      link.href = info.anchor ? canonicalHref(info.anchor) : info.target;
      summary.append(link);
    }
    if (!initial) fade(summary);
    animatePreview(area.mode, initial);
  }
  radios.forEach((radio) =>
    radio.addEventListener("change", () => {
      const url = new URL(location.href);
      const current = areaValida(url.search);
      if (
        radio.value === current &&
        url.searchParams.getAll("area").length <= 1
      )
        return;
      url.searchParams.delete("area");
      if (radio.value) url.searchParams.set("area", radio.value);
      history.pushState(null, "", url);
      render();
    }),
  );
  window.addEventListener("popstate", render);
  root.querySelector("#copy-area").addEventListener("click", async () => {
    const url = new URL(location.pathname, location.origin);
    const area = areaValida(location.search);
    if (area) url.searchParams.set("area", area);
    const status = root.querySelector("#area-status");
    try {
      await navigator.clipboard.writeText(url.href);
      status.textContent = "Link copiado.";
    } catch {
      status.textContent = "Selecione e copie o link: " + url.href;
    }
  });
  root.querySelector("#local-link-note").hidden = ![
    "localhost",
    "127.0.0.1",
    "[::1]",
  ].includes(location.hostname);
  root.hidden = false;
  render();
}
