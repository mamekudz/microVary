export interface SourceArtifact { kind: "mu.annotated-source"; schemaVersion: 1; sourceId: string; original: string; text: string; mappings: Array<{generatedStart:number;generatedEnd:number;originalStart:number;originalEnd:number;line:number;column:number}>; }
import type { DataValue, Options } from './core.mjs';
export interface ModelOptions extends Options { roots?: string[]; variants?: string[]; maxGraphSteps?: number; }
export interface ModelDefinition { modelInfo: { inherits?: string[]; usings?: string[]; isVirtual?: boolean; [key:string]: DataValue | undefined }; [key:string]: unknown; }
export interface SourceValue { kind: 'function' | 'expression'; source: string; sourceArtifact?: SourceArtifact; }
export interface ModelGraph {
  models: Record<string, ModelDefinition>;
  declarationOrder: string[];
  order: string[];
  concreteModels: string[];
  virtualModels: string[];
}
export interface Composition extends ModelGraph {
  properties: Record<string, Record<string, DataValue>>;
  propertyOwners: Record<string,string>;
  methods: Record<string,{modelId:string; name:string; static:boolean; generated:boolean; body:SourceValue}>;
  configs: Record<string,Record<string,DataValue>>;
  configOwners: Record<string,string>;
  resources: Record<string,Array<{modelId:string;path:string}>>;
  libraries: string[];
  lifecycle: {Init:string[]; Start:string[]; Exit:string[]};
  dispatch: Record<string,Record<string,{method:string;wrapper:string;bindOnSuccess:boolean;setModelIdOnSuccess:boolean}>>;
  callbacks: Record<string,{signatureFrom:string;fallback:string}>;
  collisions: Array<{name:string;previous:string;next:string;table:string}>;
}
export declare function ResolveModelGraph(models: Record<string,ModelDefinition>,options?:ModelOptions):ModelGraph;
export declare function ComposeModels(models: Record<string,ModelDefinition>,options?:ModelOptions):Composition;
