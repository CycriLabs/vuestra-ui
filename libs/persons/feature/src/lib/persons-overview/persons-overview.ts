import { ChangeDetectionStrategy, Component, inject } from '@angular/core';
import { MatButton } from '@angular/material/button';
import { MatDialogModule } from '@angular/material/dialog';
import { MatIcon } from '@angular/material/icon';
import { HeadingActionsPortalComponent } from '@eam-js/components/heading';
import { TranslocoDirective } from '@eam-js/core/i18n';
import { PersonsOverviewStore } from './persons-overview-store';

@Component({
  selector: 'persons-overview',
  imports: [
    MatButton,
    MatDialogModule,
    MatIcon,
    TranslocoDirective,
    HeadingActionsPortalComponent,
  ],
  template: `
    <ng-container *transloco="let t; prefix: 'persons'">
      <eamx-heading-actions-portal id="persons-shell-actions__portal">
        <button mat-flat-button (click)="onCreatePerson($event)">
          <mat-icon>add</mat-icon> {{ t('sec-persons.add-person') }}
        </button>
      </eamx-heading-actions-portal>
    </ng-container>
  `,
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: {
    '(document:keydown.c)': 'onCreatePerson($event)',
  },
  providers: [PersonsOverviewStore],
})
export class PersonsOverview {
  private readonly store = inject(PersonsOverviewStore);

  onCreatePerson($event: Event | KeyboardEvent | MouseEvent) {
    if ($event.target instanceof HTMLInputElement) {
      return true;
    }

    this.store.openCreatePersonDialog();
    return false;
  }
}
