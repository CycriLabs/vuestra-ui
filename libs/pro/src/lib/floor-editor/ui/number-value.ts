/**
 * The numeric value of an input event, NaN while the field is empty or
 * incomplete (`Number('')` would be 0 and snap the element to the origin).
 */
export function numberValue(ev: Event): number {
  return (ev.target as HTMLInputElement).valueAsNumber;
}
