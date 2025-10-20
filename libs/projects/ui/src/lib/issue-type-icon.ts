import {
  ChangeDetectionStrategy,
  Component,
  computed,
  input,
} from '@angular/core';
import { MatIcon } from '@angular/material/icon';
import { translate } from '@eam-js/core/i18n';
import { IssueType, IssueTypeMapping } from '@eam-js/projects/api';

const TYPE_ICON_MAP: Record<IssueType, string> = {
  EPIC: 'crown',
  STORY: 'import_contacts',
  FEATURE: 'trophy',
  BUG: 'bug_report',
};

function deriveIcon(type: IssueType): string {
  return TYPE_ICON_MAP[type] || 'question_mark';
}

@Component({
  selector: 'issue-type-icon',
  imports: [MatIcon],
  template: `<mat-icon [attr.aria-label]="label()" [attr.title]="label()">
    {{ icon() }}
  </mat-icon>`,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class IssueTypeIcon {
  readonly type = input.required<IssueType>();

  protected readonly icon = computed(() => deriveIcon(this.type()));
  protected readonly label = computed(() =>
    translate(IssueTypeMapping[this.type()])
  );
}
