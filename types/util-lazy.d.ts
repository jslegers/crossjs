export declare const utilModules: readonly string[];
export declare function loadUtilModule(name: string): Promise<Record<string, unknown>>;
export declare function loadUtils(names?: string | string[]): Promise<Record<string, unknown>>;
