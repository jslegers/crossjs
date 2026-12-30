export interface ChildProcessUnavailable {
  readonly pid: undefined;
}
export declare class ChildProcess {
  constructor(...args: never[]);
}
export declare function spawn(...args: unknown[]): never;
export declare function spawnSync(...args: unknown[]): never;
export declare function exec(...args: unknown[]): never;
export declare function execSync(...args: unknown[]): never;
export declare function execFile(...args: unknown[]): never;
export declare function execFileSync(...args: unknown[]): never;
export declare function fork(...args: unknown[]): never;
export declare function _forkChild(...args: unknown[]): never;
export declare const constants: Readonly<Record<string, never>>;
declare const childProcess: {
  ChildProcess: typeof ChildProcess;
  spawn: typeof spawn; spawnSync: typeof spawnSync;
  exec: typeof exec; execSync: typeof execSync;
  execFile: typeof execFile; execFileSync: typeof execFileSync;
  fork: typeof fork; _forkChild: typeof _forkChild;
  constants: typeof constants;
};
export default childProcess;
