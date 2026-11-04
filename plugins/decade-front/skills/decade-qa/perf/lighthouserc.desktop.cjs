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
