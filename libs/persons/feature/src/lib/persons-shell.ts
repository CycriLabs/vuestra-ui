import { ChangeDetectionStrategy, Component } from '@angular/core';
import { FeatureShellContainer } from '@eam-js/components/feature-shell-container';

@Component({
  selector: 'persons-shell',
  imports: [FeatureShellContainer],
  template: ` <vx-feature-shell-container
    actionsId="persons-shell-actions__portal"
    fallbackTitle="persons.label"
    [hasSidebar]="false"
  />`,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class PersonsShell {}
