import { CdkDialogContainer } from '@angular/cdk/dialog';
import { CdkPortalOutlet } from '@angular/cdk/portal';
import { ChangeDetectionStrategy, Component, signal } from '@angular/core';

@Component({
  selector: 'eamx-dialog-container',
  imports: [CdkPortalOutlet],
  template: `<ng-template cdkPortalOutlet />`,
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: {
    '[class]': 'hostClasses()',
    role: 'dialog',
  },
})
export class DialogContainer extends CdkDialogContainer {
  readonly hostClasses = signal(
    'bg-background block w-full rounded-lg border p-4 shadow-lg'
  );
}
