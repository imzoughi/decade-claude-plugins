/* eslint-disable */ // Fichier de configuration Node (CommonJS), hors des règles du code du site : ne casse pas `npm run lint`.
// Lighthouse CI — variante ORDINATEUR de lighthouserc.cjs (mêmes pages, mêmes seuils). npm run perf:desktop.
// Mesurée par /qa all seulement ; la boucle des pages mesure le mobile, qui fait foi.
const base = require("./lighthouserc.cjs").ci;
module.exports = {
  ci: {
    ...base,
    collect: { ...base.collect, settings: { ...base.collect.settings, preset: "desktop" } },
    upload: { ...base.upload, outputDir: "./qa/lighthouse/ordinateur" },
  },
};
