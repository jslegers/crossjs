export interface CpuInfo { model: string; speed: number; times: { user: number; nice: number; sys: number; idle: number; irq: number }; }
export interface NetworkInterfaceInfo { address: string; netmask: string; family: 'IPv4' | 'IPv6'; mac: string; internal: boolean; cidr: string | null; scopeid?: number; }
export interface UserInfo { uid: number; gid: number; username: string; homedir: string; shell: string | null; }
export declare const EOL: string;
export declare const devNull: string | undefined;
export declare const constants: Record<string, unknown>;
export declare function arch(): string;
export declare function cpus(): CpuInfo[];
export declare function endianness(): 'BE' | 'LE';
export declare function freemem(): number;
export declare function getPriority(pid?: number): number;
export declare function homedir(): string;
export declare function hostname(): string;
export declare function loadavg(): number[];
export declare function networkInterfaces(): Record<string, NetworkInterfaceInfo[] | undefined>;
export declare function platform(): string;
export declare function release(): string;
export declare function setPriority(pid: number, priority: number): void;
export declare function tmpdir(): string;
export declare function totalmem(): number;
export declare function type(): string;
export declare function uptime(): number;
export declare function userInfo(options?: { encoding?: 'utf8' | 'buffer' }): UserInfo | { uid: number; gid: number; username: Uint8Array; homedir: Uint8Array; shell: Uint8Array | null };
export declare function version(): string;
export declare const machine: (() => string) | undefined;
export declare const availableParallelism: (() => number) | undefined;
