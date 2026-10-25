/**
 * Heights shared by buttons and form controls, so a control lines up with a
 * button of the same size. Paddings stay per component.
 */
export const CONTROL_HEIGHTS = {
  sm: 'h-8',
  default: 'h-9',
  lg: 'h-10',
} as const;

/** Like {@link CONTROL_HEIGHTS}, for controls that grow with their content. */
export const CONTROL_MIN_HEIGHTS = {
  sm: 'min-h-8',
  default: 'min-h-9',
  lg: 'min-h-10',
} as const;

export type ControlSize = keyof typeof CONTROL_HEIGHTS;
