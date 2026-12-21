/// <reference types="node" />
import type { Transform } from 'node:stream';
import type { Options } from './core.mjs';
export * from './core.mjs';
export interface GulpOptions extends Omit<Options, 'format'> { format?: 'source' | 'text' | 'esm' | 'json'; }
export default function Vary(options?: GulpOptions): Transform;
