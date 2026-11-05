import { Component } from '@angular/core';
import { FeatureShellContainer } from '@vuestra/components/feature-shell-container';

@Component({
  selector: 'persons-shell',
  imports: [FeatureShellContainer],
  template: ` <vx-feature-shell-container fallbackTitle="persons.label" /> `,
})
export class PersonsShell {}
