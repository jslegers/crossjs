import { capabilities, version, polyfills, install, type InstallOptions } from 'crossjs';

const report = capabilities();
const reportedVersion: string = report.version;
const currentVersion: string = version;
const environment: 'node' | 'browser' | 'unknown' = report.environment;
const featureFlags: Record<string, boolean> = report.features;
const nativeFlags: Record<string, boolean> = report.native;
// The ESM root includes a web report; the CommonJS root currently omits it.
const webReport: Record<string, unknown> | null | undefined = report.web;

// @ts-expect-error the runtime environment is limited to the declared values
const invalidEnvironment: 'deno' = report.environment;

void [reportedVersion, currentVersion, environment, featureFlags, nativeFlags, webReport, invalidEnvironment];

const dynamicInstaller: unknown = polyfills['node.events'];
// @ts-expect-error Dynamic installer values must be narrowed before invocation.
dynamicInstaller();
const customGlobal = { Array };
const installOptions: InstallOptions = { global: customGlobal };
const installResult = install(installOptions);
const installedGlobal: object = installResult.global;
void [dynamicInstaller, installedGlobal];
