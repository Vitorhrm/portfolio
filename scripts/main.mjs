const get = (id) => document.getElementById(id);

// Each feature is initialized independently, leaving static content in place if it fails.
async function start(modulePath, initialize) {
  try {
    return initialize(await import(modulePath));
  } catch (error) {
    console.error("Falha na inicialização de " + modulePath, error);
    return undefined;
  }
}

const navigation = await start("./navigation.mjs", (module) => {
  module.initNavigation();
  return module;
});

const contact = await start("./contact.mjs", (module) => {
  module.initContact();
  return module;
});

const game = await start("./features/game.mjs", (module) =>
  module.initGame(get("game-dialog")),
);
const telemetry = await start("./features/telemetry-session.mjs", (module) =>
  module.createTelemetryController(),
);
await Promise.all([
  start("./features/scene.mjs", (module) => module.initScene(telemetry)),
  start("./features/mini-map.mjs", (module) => module.initMiniMap()),
  start("./features/areas.mjs", (module) => module.initAreas(get("area-tool"))),
  start("./features/ticket.mjs", (module) => module.initTicket(get("chamado"))),
  start("./features/agro.mjs", (module) =>
    module.initAgro(get("agro-demo"), telemetry),
  ),
  start("./features/investigation.mjs", (module) =>
    module.initLab(get("investigacao")),
  ),
  start("./motion.mjs", (module) => module.initReveal()),
  start("./features/search.mjs", (module) =>
    module.initSearch(get("search-dialog"), {
      copy: contact?.copyEmail || (() => navigation?.go("#contato")),
      print: contact?.printResume || (() => window.print()),
      go:
        navigation?.go ||
        ((hash) => {
          location.hash = hash;
        }),
      game: game || (() => navigation?.go("#sobre-site")),
    }),
  ),
]);
