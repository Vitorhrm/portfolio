export function reveal(hash, focus = false) {
  if (!hash?.startsWith("#")) return;
  let id;
  try {
    id = decodeURIComponent(hash.slice(1));
  } catch {
    return;
  }
  const target = document.getElementById(id);
  if (!target) return;
  for (let item = target; item; item = item.parentElement) {
    if (item.tagName === "DETAILS") item.open = true;
  }
  const layer = target.closest("[data-reveal-detail]");
  if (layer) layer.querySelector("details").open = true;
  if (focus) {
    const heading = target.matches("details")
      ? target.querySelector("summary")
      : target.matches("h2,h3,h4")
        ? target
        : target.querySelector("h2,h3,h4") || target;
    heading.tabIndex = -1;
    heading.focus({ preventScroll: true });
    target.scrollIntoView({ block: "start" });
  }
}

export function go(hash) {
  if (location.hash !== hash) location.hash = hash;
  reveal(hash, true);
}

export function initNavigation() {
  document.addEventListener("click", (event) => {
    const link = event.target.closest('a[href^="#"]');
    if (link) reveal(link.getAttribute("href"));
  });
  window.addEventListener("hashchange", () => reveal(location.hash));
  window.addEventListener("popstate", () => reveal(location.hash));
  reveal(location.hash);
  if (location.hash)
    requestAnimationFrame(() => {
      const target = document.getElementById(location.hash.slice(1));
      target?.scrollIntoView({ block: "start" });
    });
}

export function canonicalHref(id) {
  const href = document.getElementById(id)?.getAttribute("href");
  if (!href) throw new Error("Link público ausente: " + id);
  return href;
}
