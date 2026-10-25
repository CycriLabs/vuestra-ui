import { Component } from '@angular/core';
import { FeatureShellContainer } from '@eam-js/components/feature-shell-container';

@Component({
  selector: 'projects-shell',
  imports: [FeatureShellContainer],
  template: ` <vx-feature-shell-container [hasSidebar]="false" /> `,
})
export class ProjectsShell {}
