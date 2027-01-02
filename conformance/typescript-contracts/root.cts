import CrossJS = require('crossjs');

const version: string = CrossJS.version;
const installResult: CrossJS.InstallResult = CrossJS.install({
  global: { Array },
  features: []
});
const installed: string[] = installResult.installed;
const report: CrossJS.RootCapabilities = CrossJS.capabilities();
const webLoader: Promise<typeof import('crossjs/web')> = CrossJS.loadWeb();
const webInstaller: Promise<{ installed: string[] }> = CrossJS.installWeb();
const webEnsurer: Promise<Record<string, unknown>> = CrossJS.ensureWeb();
const uninstallResult: void = CrossJS.uninstall({ features: [] });

// @ts-expect-error the CommonJS install result does not have the ESM mode field
const cjsMode: string = installResult.mode;
// @ts-expect-error the CommonJS root does not expose the ESM web namespace
const cjsWeb = CrossJS.web;
// @ts-expect-error ESM-only install modes are not accepted by CommonJS
CrossJS.install({ mode: 'both' });
// @ts-expect-error the CommonJS capabilities report has no web property
const cjsWebReport = report.web;

void [version, installed, report, webLoader, webInstaller, webEnsurer, uninstallResult, cjsMode, cjsWeb, cjsWebReport];
