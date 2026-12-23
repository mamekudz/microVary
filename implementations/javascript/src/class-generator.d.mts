import type {ModelDefinition,ModelOptions,Composition,SourceValue} from './inheritance.mjs';
import type {DataValue} from './core.mjs';
export interface MethodSignature {returnType:string;parameters:Array<{name:string;type:string;default:string}>;types:Record<string,string>;usings:string[];casts:Record<string,DataValue>;}
export interface LibraryDefinition {properties?:Record<string,Record<string,DataValue>>;methods?:Record<string,{body:SourceValue;static?:boolean}>;metadata?:unknown;}
export interface ClassOptions extends ModelOptions {className?:string;modelIds?:Record<string,number>;libraries?:Record<string,LibraryDefinition>;extraLibraries?:string[];series?:Record<string,Record<string,number>>;defaultLayer?:DataValue;duplicateKeys?:'error'|'last';engine?:LibraryDefinition & {finalProperties?:Record<string,Record<string,DataValue>>};}
export interface ClassArtifact {sourceOrigins?:Record<string,import("./inheritance.mjs").SourceArtifact>;source:string;annotatedSource:string;requirements:string[];staticBindings:string[];plan:Composition;metadata:{className:string;usings:string[];casts:Record<string,DataValue>;types:Record<string,string>;delegates:Record<string,MethodSignature>;signatures:Record<string,MethodSignature>;callbacks:Record<string,{type:string;fallback:string;signatureFrom:string}>;modelIds:Record<string,number>;modelNames:Record<string,number>;virtualModels:string[];concreteModels:string[]};}
export declare function GenerateClass(models:Record<string,ModelDefinition>,options?:ClassOptions):ClassArtifact;
export declare function GenerateClassSources(sources:Record<string,string>,options?:ClassOptions):ClassArtifact;
export declare function ParseLibrarySource(source:string,name:string,options?:ModelOptions):LibraryDefinition;
export declare function AnalyzeMethod(source:string,options?:ModelOptions):MethodSignature;
export declare function SelectMethodSource(source:string,variants?:string[]):string;
