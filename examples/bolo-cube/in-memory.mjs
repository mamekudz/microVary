import { Generate, Render } from '../../implementations/javascript/src/core.mjs';
import { parameters } from './parameters.mjs';
export const template = `{"id":<idName json/>,"modus":<modus json/>,"name":<name json/>
<modus if="A">,"stil":<stil json/></modus>
<modus if="C">,"farben":<farben json/></modus>
<modus if="B">,"basis":<basis json/></modus>
<modus if="P">,"hue":<hue json/></modus>}`;
export const models = Generate(parameters, template, { format: 'data' });
// The host supplies runtime values explicitly. This is not implicit inheritance.
export function LiveColor(_hue, _strength) {
  const context = { ...parameters.Individuell, hue: _hue, strength: _strength };
  return Render('{"basis":<basis json/>,"hue":<hue json/>,"strength":<strength json/>}', context, {format:'data'});
}
export const liveColor = LiveColor(250, 0.8);
// Numeric data stays numeric; source-code formatting is a separate choice.
export const stoneLiteral = Render('<farben.stein format="hex" prefix="0x"/>', parameters.Neu);
console.log(JSON.stringify({models, liveColor, stoneLiteral}, null, 2));
