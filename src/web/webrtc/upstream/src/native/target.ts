import fs = require("node:fs");

export type LinuxLibc = "glibc" | "musl";

export interface PrebuiltTarget {
  target: string;
  os: NodeJS.Platform;
  cpu: NodeJS.Architecture;
  libc?: LinuxLibc;
}

export const PREBUILT_TARGETS: readonly PrebuiltTarget[] = [
  { target: "linux-x64-glibc", os: "linux", cpu: "x64", libc: "glibc" },
  { target: "linux-x64-musl", os: "linux", cpu: "x64", libc: "musl" },
  { target: "linux-arm64-glibc", os: "linux", cpu: "arm64", libc: "glibc" },
  { target: "linux-arm64-musl", os: "linux", cpu: "arm64", libc: "musl" },
  { target: "darwin-x64", os: "darwin", cpu: "x64" },
  { target: "darwin-arm64", os: "darwin", cpu: "arm64" },
  { target: "win32-x64", os: "win32", cpu: "x64" },
  { target: "win32-arm64", os: "win32", cpu: "arm64" },
];

export function linuxLibc(): LinuxLibc | null {
  if (process.platform !== "linux") return null;
  const report = process.report?.getReport?.() as { header?: { glibcVersionRuntime?: string } } | undefined;
  if (report?.header?.glibcVersionRuntime) return "glibc";
  const arch = process.arch === "arm64" ? "aarch64" : process.arch === "x64" ? "x86_64" : process.arch;
  const muslLoaders = [
    `/lib/ld-musl-${arch}.so.1`,
    `/usr/lib/ld-musl-${arch}.so.1`,
    "/etc/alpine-release",
  ];
  return muslLoaders.some(file => fs.existsSync(file)) ? "musl" : null;
}

export function currentTarget(): string {
  return [process.platform, process.arch, linuxLibc()].filter(Boolean).join("-");
}

export function platformPackageName(target: string): string {
  return `@webrtc-node/webrtc-${target}`;
}
