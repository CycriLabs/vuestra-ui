import { CdkDialogContainer } from '@angular/cdk/dialog';
import { CdkPortalOutlet } from '@angular/cdk/portal';
import { Component, signal } from '@angular/core';

@Component({
  selector: 'vx-dialog-container',
  imports: [CdkPortalOutlet],
  template: `<ng-template cdkPortalOutlet />`,
  host: {
    '[class]': 'hostClasses()',
    role: 'dialog',
  },
})
export class DialogContainer extends CdkDialogContainer {
  readonly hostClasses = signal(
    'vx-dialog block max-h-[calc(100dvh-2rem)] w-full overflow-y-auto rounded-(--dialog-radius) border bg-(--dialog-background) shadow-(--dialog-shadow)'
  );
}
