import { ChangeDetectionStrategy, Component } from '@angular/core';
import { FeatureShellContainer } from '@eam-js/components/feature-shell-container';

@Component({
  selector: 'document-shell',
  imports: [FeatureShellContainer],
  template: `<vx-feature-shell-container
    actionsId="documents-shell-actions__portal"
  >
    <ng-container slot="sidebar"> sidebar </ng-container>
  </vx-feature-shell-container>`,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class DocumentsShell {}
