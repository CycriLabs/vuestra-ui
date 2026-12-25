import { Component } from '@angular/core';
import { FeatureShellContainer } from '@vuestra/components/feature-shell-container';

/** Frame of the role administration. */
@Component({
  selector: 'roles-shell',
  imports: [FeatureShellContainer],
  template: `<vx-feature-shell-container fallbackTitle="roles.title" />`,
  host: { class: 'block h-full' },
})
export class RolesShell {}
