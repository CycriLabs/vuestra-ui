import { Component } from '@angular/core';
import { FeatureShellContainer } from '@vuestra/components/feature-shell-container';

@Component({
  selector: 'projects-shell',
  imports: [FeatureShellContainer],
  template: `<vx-feature-shell-container />`,
})
export class ProjectsShell {}
