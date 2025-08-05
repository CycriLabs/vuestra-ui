import { ChangeDetectionStrategy, Component, inject } from '@angular/core';
import { HeadingActionsPortalComponent } from '@eam-js/components/heading';
import { BudgetStore } from './budget-store';
import { BudgetTimeNavigator } from './budget-time-navigator';

@Component({
  imports: [HeadingActionsPortalComponent, BudgetTimeNavigator],
  template: `
    <eamx-heading-actions-portal id="finances-shell-actions__portal">
      <budget-time-navigator
        [date]="budgetDate()"
        (dateChanged)="onDateChanged($event)"
      />
    </eamx-heading-actions-portal>
  `,
  changeDetection: ChangeDetectionStrategy.OnPush,
  providers: [BudgetStore],
})
export class BudgetsDashboard {
  private readonly budgetStore = inject(BudgetStore);

  protected readonly budgetDate = this.budgetStore.budgetDate;

  onDateChanged(date: Date) {
    this.budgetStore.updateDate(date);
  }
}
