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
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class IssuePersons {
  readonly issue = input.required<IssueDto>();

  readonly updateAssignee = output<string>();

  onUpdateAssignee(person: PersonDto | undefined): void {
    this.updateAssignee.emit(person ? person.id : '');
  }
}
