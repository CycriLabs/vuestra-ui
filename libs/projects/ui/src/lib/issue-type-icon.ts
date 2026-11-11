import { Component, computed, input } from '@angular/core';
import { Icon, IconSize } from '@vuestra/components/icon';
import { translate } from '@vuestra/core/i18n';
import { IssueType, IssueTypeMapping } from '@vuestra/projects/api';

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
  imports: [Icon],
  template: `
    <vx-icon [attr.title]="label()" [label]="label()" [size]="size()">
      {{ icon() }}
    </vx-icon>
  `,
  host: {
    class: 'flex',
  },
})
export class IssueTypeIcon {
  readonly type = input.required<IssueType>();
  readonly size = input<IconSize>('m');

  protected readonly icon = computed(() => deriveIcon(this.type()));
  protected readonly label = computed(() =>
    translate(IssueTypeMapping[this.type()])
  );
}
