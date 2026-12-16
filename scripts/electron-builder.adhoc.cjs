// Build configuration used when no Apple Developer certificate is available.
// macOS on Apple silicon refuses to run an app with no signature at all ("is damaged and can't be opened").
// An ad-hoc signature ("-") costs nothing and makes the app launchable after the user approves it once.
const base = require('../package.json').build;

module.exports = { ...base, mac: { ...base.mac, identity: '-', hardenedRuntime: false, gatekeeperAssess: false } };
