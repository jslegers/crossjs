export interface CoreJSModule { readonly version?: string; detect(target?: any): boolean; install(target?: any): any; uninstall?(target?: any): any; }
declare const coreJS: CoreJSModule;
export default coreJS;
export { coreJS };
