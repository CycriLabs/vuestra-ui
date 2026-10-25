import { Component } from '@angular/core';
import { FeatureShellContainer } from '@eam-js/components/feature-shell-container';

@Component({
  selector: 'persons-shell',
  imports: [FeatureShellContainer],
  template: `
    <vx-feature-shell-container
      fallbackTitle="persons.label"
      [hasSidebar]="false"
    />
  `,
})
export class PersonsShell {}
