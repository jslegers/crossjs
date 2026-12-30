export interface CpuInfo { model: string; speed: number; times: { user: number; nice: number; sys: number; idle: number; irq: number }; }
export interface NetworkInterfaceInfo { address: string; netmask: string; family: 'IPv4' | 'IPv6'; mac: string; internal: boolean; cidr: string | null; scopeid?: number; }
export declare const EOL: string;
export declare const constants: Record<string, never>;
export declare function arch(): 'unknown';
export declare function cpus(): CpuInfo[];
export declare function endianness(): 'BE' | 'LE';
export declare function freemem(): 0;
export declare function homedir(): '/';
export declare function hostname(): '';
export declare function loadavg(): [0, 0, 0];
export declare function networkInterfaces(): Record<string, NetworkInterfaceInfo[]>;
export declare function platform(): 'browser';
export declare function release(): '';
export declare function tmpdir(): '/tmp';
export declare function totalmem(): 0;
export declare function type(): 'Browser';
export declare function uptime(): 0;
