import Vary, { Expand } from '../../implementations/javascript/src/index.mjs';
import { Render, Generate, FormatNumber, type DataValue, type Models } from '../../implementations/javascript/src/core.mjs';
const models: Models = { Red: { colorName: 'Red', data: {colors:[1,2]} } };
const result: Record<string,string> = Expand('{Red:{}}\n//#TEMPLATE:\n<idName/>');
const stream = Vary({ format: 'json', missing: 'error' });
stream.end();
const text: string = Render('<colorName/>', models.Red);
const data: DataValue = Render('<data json/>', models.Red, {format:'data'});
const all: Record<string, DataValue> = Generate(models,'<data json/>',{format:'data'});
const hex: string = FormatNumber(2,'hex',{prefix:'0x',width:6});
// @ts-expect-error data output is not always a string
const invalid: string = Render('<data json/>', models.Red, {format:'data'});
// @ts-expect-error native data is not a file adapter output format
Vary({format:'data'});
// @ts-expect-error no locale-specific numeric formatting
FormatNumber(2,'currency');

import { ComposeModels, ResolveModelGraph, type Composition, type ModelDefinition } from '../../implementations/javascript/src/core.mjs';
import { ParseModelSource, ComposeModelSources } from '../../implementations/javascript/src/model-source.mjs';
const model: ModelDefinition = ParseModelSource('{modelInfo:{isVirtual:true}}');
const plan: Composition = ComposeModels({Base:model},{variants:['WJS'],maxGraphSteps:100});
const body: string = plan.methods.Base_OnIntoLife.body.source;
const virtual: string[] = ResolveModelGraph({Base:model}).virtualModels;
const sourcePlan: Composition = ComposeModelSources({Base:'{modelInfo:{isVirtual:true}}'}, {duplicateKeys:'last'});
// @ts-expect-error roots are model identifiers
ComposeModels({Base:model},{roots:[1]});
import {GenerateClass,GenerateClassSources,ParseLibrarySource,type ClassArtifact} from '../../implementations/javascript/src/class-generator.mjs';
const artifact:ClassArtifact=GenerateClass({A:{modelInfo:{id:1}}});
const factorySource:string=artifact.source;
const library=ParseLibrarySource('function Lib(){}','Lib');
GenerateClassSources({A:'{modelInfo:{id:1}}'},{libraries:{Lib:library},modelIds:{A:1}});
