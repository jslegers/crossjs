import CrossJS, { capabilities, version, polyfills, install, installAll, ensurePlatform, uninstall, web, type InstallOptions, type RootCapabilities } from 'crossjs';

const report = capabilities();
const reportedVersion: string = report.version;
const currentVersion: string = version;
const environment: 'node' | 'browser' | 'unknown' = report.environment;
const featureFlags: Record<string, boolean> = report.features;
const nativeFlags: Record<string, boolean> = report.native;
// The ESM root includes a web report; the CommonJS root currently omits it.
const webReport: Record<string, unknown> | null = report.web;
const typedReport: RootCapabilities = report;
const defaultWeb: typeof web = CrossJS.web;
const defaultInstaller: typeof installAll = CrossJS.installAll;
const platformEnsurer: typeof ensurePlatform = CrossJS.ensurePlatform;

// @ts-expect-error the runtime environment is limited to the declared values
const invalidEnvironment: 'deno' = report.environment;

// @ts-expect-error the ESM root does not expose CommonJS-only lazy web loader helpers
const esmLoadWeb = CrossJS.loadWeb;
// @ts-expect-error ESM uninstall has no CommonJS options parameter
uninstall({ global: customGlobal });

void [reportedVersion, currentVersion, environment, featureFlags, nativeFlags, webReport, typedReport, defaultWeb, defaultInstaller, platformEnsurer, invalidEnvironment, esmLoadWeb];

const dynamicInstaller: unknown = polyfills['node.events'];
// @ts-expect-error Dynamic installer values must be narrowed before invocation.
dynamicInstaller();
const customGlobal = { Array };
const installOptions: InstallOptions = { global: customGlobal, mode: 'both', web: { skipDom: true } };
const installResult = install(installOptions);
const installedGlobal: object = installResult.global;
const installMode: 'polyfill' | 'native-first' | 'both' | 'web' = installResult.mode;
const removedFeatures: string[] = uninstall().removed;
void [dynamicInstaller, installedGlobal, installMode, removedFeatures];
