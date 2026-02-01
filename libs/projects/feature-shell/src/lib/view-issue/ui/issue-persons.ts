import {
  ChangeDetectionStrategy,
  Component,
  input,
  output,
} from '@angular/core';
import {
  AttributeComponent,
  AttributeListComponent,
} from '@eam-js/components/attribute-list';
import { CardImports } from '@eam-js/components/card';
import { TranslocoDirective } from '@eam-js/core/i18n';
import { PersonDto } from '@eam-js/persons/api';
import { PersonAvatarLazy, PersonPicker } from '@eam-js/persons/shared';
import { IssueDto } from '@eam-js/projects/api';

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
      <eamx-card>
        <eamx-card-header>
          <eamx-card-title>{{ t('people') }}</eamx-card-title>
        </eamx-card-header>
        <eamx-card-content>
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
        </eamx-card-content>
      </eamx-card>
    </ng-container>
  `,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class IssuePersons {
  readonly issue = input.required<IssueDto>();

  readonly updateAssignee = output<string>();

  onUpdateAssignee(person: PersonDto | undefined): void {
    this.updateAssignee.emit(person ? person.id : '');
  }
}
