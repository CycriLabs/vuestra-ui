import {
  ChangeDetectionStrategy,
  Component,
  input,
  output,
} from '@angular/core';
import { MatCardModule } from '@angular/material/card';
import {
  AttributeComponent,
  AttributeListComponent,
} from '@eam-js/components/attribute-list';
import { TranslocoDirective } from '@eam-js/core/i18n';
import { PersonAvatarLazy, PersonPicker } from '@eam-js/persons/shared';
import { IssueDto } from '@eam-js/projects/api';

@Component({
  selector: 'issue-persons',
  imports: [
    MatCardModule,
    TranslocoDirective,
    AttributeListComponent,
    AttributeComponent,
    PersonPicker,
    PersonAvatarLazy,
  ],
  template: `
    <ng-container *transloco="let t; prefix: 'projects.secViewIssue'">
      <mat-card>
        <mat-card-header>
          <mat-card-title>{{ t('people') }}</mat-card-title>
        </mat-card-header>
        <mat-card-content>
          <eamx-attribute-list>
            <eamx-attribute [key]="t('assignee')">
              <person-picker
                showInfo="true"
                [personId]="issue().assignee"
                (selected)="onUpdateAssignee($event)"
              />
            </eamx-attribute>
            <eamx-attribute [key]="t('creator')">
              <person-avatar-lazy
                cardTrigger="hover"
                showInfo="true"
                [personId]="issue().creator"
              />
            </eamx-attribute>
          </eamx-attribute-list>
        </mat-card-content>
      </mat-card>
    </ng-container>
  `,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class IssuePersons {
  readonly issue = input.required<IssueDto>();

  readonly updateAssignee = output<string>();

  onUpdateAssignee({ id }: { id: string }) {
    this.updateAssignee.emit(id);
  }
}
