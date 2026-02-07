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

export const DEFAULT_DIALOG_CONFIG_PROVIDER = {
  provide: DEFAULT_DIALOG_CONFIG,
  useValue: {
    container: DialogContainer,
    width: '800px',
    maxWidth: '800px',
    disableClose: true,
    hasBackdrop: true,
    autoFocus: 'first-tabbable' satisfies AutoFocusTarget,
  } satisfies DialogConfig,
} as const;

export const DialogImports = [
  DialogTitle,
  DialogContent,
  DialogActions,
] as const;
