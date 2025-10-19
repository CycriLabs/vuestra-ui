import { ChangeDetectionStrategy, Component } from '@angular/core';
import { MatButton } from '@angular/material/button';
import { MatIcon } from '@angular/material/icon';
import { HeadingActionsPortalComponent } from '@eam-js/components/heading';
import { TranslocoDirective } from '@eam-js/core/i18n';

@Component({
  selector: 'persons-overview',
  imports: [
    MatButton,
    MatIcon,
    TranslocoDirective,
    HeadingActionsPortalComponent,
  ],
  template: `
    <ng-container *transloco="let t; prefix: 'persons'">
      <eamx-heading-actions-portal id="persons-shell-actions__portal">
        <button mat-flat-button (click)="add()">
          <mat-icon>add</mat-icon> {{ t('sec-persons.add-person') }}
        </button>
      </eamx-heading-actions-portal>
    </ng-container>
  `,
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: {},
})
export class PersonsOverview {
  add() {
    alert('Add person clicked');
  }
}
