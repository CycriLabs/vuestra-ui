import { Component } from '@angular/core';
import {
  FeatureShellContainer,
  FeatureShellSidebar,
} from '@eam-js/components/feature-shell-container';

@Component({
  selector: 'document-shell',
  imports: [FeatureShellContainer, FeatureShellSidebar],
  template: `
    <vx-feature-shell-container>
      <ng-container *vxShellSidebar> sidebar </ng-container>
    </vx-feature-shell-container>
  `,
})
export class DocumentsShell {}
