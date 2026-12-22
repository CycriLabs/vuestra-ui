import {
  AutoFocusTarget,
  DEFAULT_DIALOG_CONFIG,
  DialogConfig,
} from '@angular/cdk/dialog';
import { DialogContainer } from './dialog-container';
import {
  DialogActions,
  DialogContent,
  DialogTitle,
} from './dialog-content-directives';
import { DialogFormDirective } from './dialog-form.directive';

export {
  DEFAULT_DIALOG_CONFIG,
  Dialog,
  DIALOG_DATA,
  DialogConfig,
  DialogRef,
  type AutoFocusTarget,
} from '@angular/cdk/dialog';
export { DialogContainer } from './dialog-container';
export {
  DialogActions,
  DialogContent,
  DialogTitle,
} from './dialog-content-directives';
export { DialogFormDirective } from './dialog-form.directive';

/**
 * Without `providers`, whose type depends on the dialog and would keep the
 * defaults from being spread into the config of a specific one.
 */
const CDK_DEFAULTS: Omit<DialogConfig, 'providers'> = new DialogConfig();

/**
 * The defaults of all dialogs. The CDK uses a provided config instead of its
 * own defaults, so they are spread here: without them, a dialog has no role
 * and does not return the focus to the element that opened it.
 *
 * `ariaModal` stays off as in the CDK: it hides overlays that a dialog opens,
 * and everything outside of the dialog is `aria-hidden` anyway.
 */
export const DEFAULT_DIALOG_CONFIG_PROVIDER = {
  provide: DEFAULT_DIALOG_CONFIG,
  useValue: {
    ...CDK_DEFAULTS,
    container: DialogContainer,
    width: '800px',
    maxWidth: '800px',
    disableClose: true,
    hasBackdrop: true,
    autoFocus: 'first-tabbable' satisfies AutoFocusTarget,
  } satisfies DialogConfig,
} as const;

export const DialogImports = [
  DialogFormDirective,
  DialogTitle,
  DialogContent,
  DialogActions,
] as const;
