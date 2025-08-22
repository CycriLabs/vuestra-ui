import { ChangeDetectionStrategy, Component } from '@angular/core';
import { FeatureShellContainer } from '@eam-js/components/feature-shell-container';

@Component({
  selector: 'lib-documents-feature',
  imports: [FeatureShellContainer],
  template: `<eamx-feature-shell-container>
    <ng-container slot="sidebar"> sidebar </ng-container>
  </eamx-feature-shell-container>`,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class DocumentsShell {}
