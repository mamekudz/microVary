import type {ModelDefinition, ModelOptions, Composition} from './inheritance.mjs';
export interface SourceOptions extends ModelOptions { duplicateKeys?: 'error'|'last'; }
export declare function ParseModelSource(source:string,options?:SourceOptions):ModelDefinition;
export declare function ComposeModelSources(sources:Record<string,string>,options?:SourceOptions):Composition;
