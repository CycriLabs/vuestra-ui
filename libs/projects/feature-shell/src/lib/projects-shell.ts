import { ChangeDetectionStrategy, Component } from '@angular/core';
import { FeatureShellContainer } from '@eam-js/components/feature-shell-container';

@Component({
  selector: 'projects-shell',
  imports: [FeatureShellContainer],
  template: ` <eamx-feature-shell-container
    actionsId="projects-shell-actions__portal"
    fallbackTitle="projects.label"
    titleId="projects-shell-title__portal"
    [hasSidebar]="false"
  />`,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class ProjectsShell {}
