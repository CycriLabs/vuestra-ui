import {
  ChangeDetectionStrategy,
  Component,
  computed,
  input,
} from '@angular/core';
import { MatIcon } from '@angular/material/icon';
import { IssueType, IssueTypeNames } from '@eam-js/projects/api';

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
  imports: [MatIcon],
  selector: 'issue-type',
  template: `<mat-icon [attr.title]="label()" [attr.aria-label]="label()">{{
    icon()
  }}</mat-icon>`,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class IssueTypeComponent {
  type = input.required<IssueType>();

  icon = computed(() => deriveIcon(this.type()));
  label = computed(() => IssueTypeNames[this.type()] || IssueTypeNames.FEATURE);
}
