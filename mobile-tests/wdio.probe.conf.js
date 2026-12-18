/**
 * Config for one-off diagnostics in test/probes.
 *
 * The main config excludes test/probes (they are not part of a run), and WDIO
 * applies `exclude` even for an explicit --spec, so probes need this override.
 *
 *   npx wdio run wdio.probe.conf.js --spec test/probes/probe.filteroptions.spec.js
 */
const base = require('./wdio.conf').config

exports.config = {
    ...base,
    exclude: [],
}
