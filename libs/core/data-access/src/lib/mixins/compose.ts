import { Constructor } from './base';

/**
 * Composes multiple mixins into a single class
 *
 * @param mixins - Array of mixin functions to apply
 * @returns A class that extends an empty base with all mixin behaviors
 *
 * Usage example:
 * ```ts
 * export class MyStore extends composeMixins(Pagination, DateRange) {
 *   // your store logic - all mixin methods will be available
 * }
 * ```
 */
// Function overloads for mixin-only compositions
export function composeMixins<M1>(mixin1: (base: Constructor) => M1): M1;
export function composeMixins<M1, M2>(
  mixin1: (base: Constructor) => M1,
  mixin2: (base: M1) => M2
): M2;
export function composeMixins<M1, M2, M3>(
  mixin1: (base: Constructor) => M1,
  mixin2: (base: M1) => M2,
  mixin3: (base: M2) => M3
): M3;
export function composeMixins<M1, M2, M3, M4>(
  mixin1: (base: Constructor) => M1,
  mixin2: (base: M1) => M2,
  mixin3: (base: M2) => M3,
  mixin4: (base: M3) => M4
): M4;
// Implementation
export function composeMixins(
  ...mixins: Array<(base: Constructor) => Constructor>
): Constructor {
  const base = class {};
  return mixins.reduce((currentBase, mixin) => mixin(currentBase), base);
}
