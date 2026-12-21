// Differential test: synthetic inputs isolate generic behavior in the unchanged trusted original generator.
import {readFile,mkdtemp,writeFile} from 'node:fs/promises';
import {tmpdir} from 'node:os';import {join} from 'node:path';import {pathToFileURL} from 'node:url';
import vm from 'node:vm';import assert from 'node:assert/strict';import {parse} from 'acorn';
import {GenerateClass} from '../../implementations/javascript/src/class-generator.mjs';import {ParseModelSource} from '../../implementations/javascript/src/model-source.mjs';
if(!process.env.OXYD_ROOT)throw new Error('Set OXYD_ROOT to the trusted original source tree.');
const original=await readFile(join(process.env.OXYD_ROOT,'libs/OxydLibs.js'),'utf8');const parser=await readFile(join(process.env.OXYD_ROOT,'libs/OxydFunctionParser.js'),'utf8');
const ast=parse(original,{ecmaVersion:2022});const functions=['SwitchCommentVersion','DefaultDelegateParameter','ResetOxydObject','CreateOxydObjectClass'].map(name=>{const node=ast.body.find(n=>n.type==='FunctionDeclaration'&&n.id.name===name);return original.slice(node.start,node.end);}).join('\n');
const fixture=`{
None:{modelInfo:{id:0,idName:'None',version:0,inherits:[],usings:[],isVirtual:true,methodes:{OnIntoLife:function()/*#bool*/{return false;}}}},
Base:{modelInfo:{id:10,idName:'Base',version:1,inherits:[],usings:[],isVirtual:true,properties:{count:{type:'int',default:1},list:{type:'int[]',default:'[]'}},staticProperties:{total:{type:'int',default:0}},methodes:{OnProbe:function(/*#int*/x)/*#int*/{return this.count+x;}},staticMethodes:{Init:function(){
OxydObject.total+=1;
},Start:function(){
OxydObject.total+=10;
},Exit:function(){
OxydObject.total+=100;
}},configs:{speed:{type:'double',default:3},caption:{type:'string',default:'hello'}}}},
Child:{modelInfo:{id:20,idName:'Child',version:2,inherits:['Base'],usings:[],properties:{count:{type:'int',default:7}},methodes:{OnIntoLife:function()/*#bool*/{this.count=9;return true;},OnIntoMorph:function()/*#bool*/{return this.count===9;}}}}
}`;
const context=vm.createContext({});
vm.runInContext(`var window=globalThis,OxydObject=function(){},OXYDENGINE_VERSION=1,DISPLAYFRAMERATE=60,MOTIONFRAMERATE=60,CONTROLFRAMERATE=60,CONF_PLAYERMODE_ERRORPROTECTION=false,CONF_PLAYERMODE_CODEOPTIMIZATION=false;
var Vector2D={ConstructorStr:()=>"({x:0,y:0})"},Directions={NONE:0};
function ObjIsEmpty(o){return Object.keys(o).length===0;}function ObjMergeInTo(a,b){return Object.assign(b,a);}function log(){}function errlog(){}
Array.prototype.isIntersection=function(a){return this.some(v=>a.includes(v));};Array.prototype.containsAll=function(a){return a.every(v=>this.includes(v));};
String.prototype.str_replace=function(a,b){return this.split(a).join(b);};String.prototype.splitTrim=function(s){return this.split(s).map(x=>x.trim());};String.prototype.removeLastChar=function(){return this.slice(0,-1);};String.prototype.makeSingleSpaces=function(){return this.replace(/\\s+/g,' ');};
`+parser+'\n'+functions+'\nvar models=('+fixture+');var status=CreateOxydObjectClass({tilesSeries:{},spritesSeries:{},soundsSeries:{}},models,[],["WJS","W2D"],true);',context);
assert.equal(context.status.error,0);
const generated=GenerateClass(ParseModelSource(fixture),{variants:['WJS','W2D']});const directory=await mkdtemp(join(tmpdir(),'mu-vary-oracle-'));const path=join(directory,'class.mjs');await writeFile(path,generated.source);const {default:Create}=await import(pathToFileURL(path));
function Exercise(Class){const a=new Class(),b=new Class();a.list.push(1);const before=[a.count,b.list.length,a.OnProbe(8)];Class.InitModels();Class.StartModels();Class.ExitModels();Class.SetUpConfig({speed:0,caption:null});const life=Class.intoLifeMeths[2](a),morph=Class.intoMorphMeths[2](a,2);return {before,total:Class.total,speed:Class.speed,caption:Class.caption,life,morph,count:a.count,model:a.modelId,ids:Class.MODELID_MAP,names:Class.MODELID_NAMES};}
const actual=Exercise(Create()),expected=Exercise(context.OxydObject);assert.deepEqual(JSON.parse(JSON.stringify(actual)),JSON.parse(JSON.stringify(expected)));console.log('Full original class generator: constructor, defaults, callbacks, config, lifecycle, IDs and dispatch behavior match.');
