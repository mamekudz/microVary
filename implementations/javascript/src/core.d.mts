export type DataValue = string | number | boolean | null | DataValue[] | { [key: string]: DataValue };
export type Parameters = { [key: string]: DataValue };
export type Models = { [modelId: string]: Parameters };
export interface Options {
  missing?: 'error' | 'empty';
  maxInput?: number;
  maxOutput?: number;
  maxTotalOutput?: number;
  maxModels?: number;
  maxDepth?: number;
}
export declare class VaryError extends Error {
  readonly code: string;
  readonly offset?: number;
  readonly modelId?: string;
  readonly parameter?: string;
}
export declare function Parse(source: string, options?: Options): { models: Models; template: string };
export declare function Render(template: string, context?: Parameters, options?: Options): string;
export declare function Generate(models: Models, template: string, options?: Options): Record<string, string>;
export declare function Expand(source: string, options?: Options): Record<string, string>;
export declare function ToModule(source: string): string;
