import { Component, input, output } from '@angular/core';
import {
  AttributeComponent,
  AttributeListComponent,
} from '@vuestra/components/attribute-list';
import { CardImports } from '@vuestra/components/card';
import { TranslocoDirective } from '@vuestra/core/i18n';
import { PersonDto } from '@vuestra/persons/api';
import { PersonAvatarLazy, PersonPicker } from '@vuestra/persons/shared';
import { IssueDto } from '@vuestra/projects/api';

@Component({
  selector: 'issue-persons',
  imports: [
    TranslocoDirective,
    AttributeListComponent,
    AttributeComponent,
    CardImports,
    PersonPicker,
    PersonAvatarLazy,
  ],
  template: `
    <ng-container *transloco="let t; prefix: 'projects.secViewIssue'">
      <vx-card>
        <vx-card-header>
          <vx-card-title>{{ t('people') }}</vx-card-title>
        </vx-card-header>
        <vx-card-content>
          <vx-attribute-list>
            <vx-attribute [key]="t('assignee')">
              <person-picker
                showInfo="true"
                [personId]="issue().assignee"
                (selected)="onUpdateAssignee($event)"
              />
            </vx-attribute>
            <vx-attribute [key]="t('creator')">
              <person-avatar-lazy
                cardTrigger="hover"
                showInfo="true"
                [personId]="issue().creator"
              />
            </vx-attribute>
          </vx-attribute-list>
        </vx-card-content>
      </vx-card>
    </ng-container>
  `,
})
export class IssuePersons {
  readonly issue = input.required<IssueDto>();

  readonly updateAssignee = output<string>();

  onUpdateAssignee(person: PersonDto | undefined): void {
    this.updateAssignee.emit(person ? person.id : '');
  }
}
