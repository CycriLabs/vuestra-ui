import { Component } from '@angular/core';
import { FeatureShellContainer } from '@eam-js/components/feature-shell-container';

@Component({
  selector: 'projects-shell',
  imports: [FeatureShellContainer],
  template: `
    <vx-feature-shell-container
      actionsId="projects-shell-actions__portal"
      menubarId="projects-shell-menubar__portal"
      titleId="projects-shell-title__portal"
      [hasSidebar]="false"
    />
  `,
})
export class ProjectsShell {}
