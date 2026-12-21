/// <reference types="node" />
import type { Transform } from 'node:stream';
import type { Options } from './core.mjs';
export * from './core.mjs';
export interface GulpOptions extends Options { format?: 'source' | 'esm'; }
export default function Vary(options?: GulpOptions): Transform;
