import {
  DialogActions,
  DialogContent,
  DialogTitle,
} from './dialog-content-directives';

export {
  DEFAULT_DIALOG_CONFIG,
  Dialog,
  DIALOG_DATA,
  DialogRef,
} from '@angular/cdk/dialog';
export { DialogContainer } from './dialog-container';
export {
  DialogActions,
  DialogContent,
  DialogTitle,
} from './dialog-content-directives';

export const DialogImports = [
  DialogTitle,
  DialogContent,
  DialogActions,
] as const;
