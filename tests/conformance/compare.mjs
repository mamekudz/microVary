import { isDeepStrictEqual } from 'node:util';
export function Compare(_actual, _expected) {
  if (!isDeepStrictEqual(_actual, _expected)) throw new Error('CONFORMANCE_MISMATCH');
}
