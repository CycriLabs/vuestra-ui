import { Component } from '@angular/core';
import {
  FeatureShellContainer,
  FeatureShellSidebar,
} from '@vuestra/components/feature-shell-container';
import { FinancesSidebar } from '../finances-sidebar/finances-sidebar';

@Component({
  selector: 'finances-shell',
  imports: [FeatureShellContainer, FeatureShellSidebar, FinancesSidebar],
  template: `
    <vx-feature-shell-container fallbackTitle="finances.label">
      <finances-sidebar *vxShellSidebar />
    </vx-feature-shell-container>
  `,
})
export class FinancesShell {}
