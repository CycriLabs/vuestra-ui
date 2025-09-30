import { ChangeDetectionStrategy, Component } from '@angular/core';
import { FeatureShellContainer } from '@eam-js/components/feature-shell-container';
import { FinancesSidebar } from '../finances-sidebar/finances-sidebar';

@Component({
  selector: 'finances-shell',
  imports: [FeatureShellContainer, FinancesSidebar],
  template: `
    <eamx-feature-shell-container
      actionsId="finances-shell-actions__portal"
      fallbackTitle="finances.label"
    >
      <ng-container slot="sidebar">
        <finances-sidebar />
      </ng-container>
    </eamx-feature-shell-container>
  `,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class FinancesShell {}
