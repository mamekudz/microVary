export { ResolveModelGraph, ComposeModels, type ModelDefinition, type ModelOptions, type ModelGraph, type Composition, type SourceValue } from './inheritance.mjs';
export type DataValue = string | number | boolean | null | DataValue[] | { [key: string]: DataValue };
export type Parameters = { [key: string]: DataValue };
export type Models = { [modelId: string]: Parameters };
export interface Options {
  format?: 'text' | 'json' | 'data';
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
export declare function Render(template: string, context: Parameters | undefined, options: Options & { format: 'data' }): DataValue;
export declare function Render(template: string, context?: Parameters, options?: Options & { format?: 'text' | 'json' }): string;
export declare function Render(template: string, context?: Parameters, options?: Options): DataValue;
export declare function Generate(models: Models, template: string, options: Options & { format: 'data' }): Record<string, DataValue>;
export declare function Generate(models: Models, template: string, options?: Options & { format?: 'text' | 'json' }): Record<string, string>;
export declare function Generate(models: Models, template: string, options?: Options): Record<string, DataValue>;
export declare function Expand(source: string, options: Options & { format: 'data' }): Record<string, DataValue>;
export declare function Expand(source: string, options?: Options & { format?: 'text' | 'json' }): Record<string, string>;
export declare function Expand(source: string, options?: Options): Record<string, DataValue>;
export declare function ToModule(source: string): string;

export type NumberFormat = 'decimal' | 'hex' | 'HEX' | 'bin' | 'oct' | 'fixed' | 'scientific';
export declare function FormatNumber(value: number, format?: NumberFormat, options?: {precision?: number; width?: number; prefix?: string}): string;
