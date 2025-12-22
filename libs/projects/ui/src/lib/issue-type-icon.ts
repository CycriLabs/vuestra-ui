import {
  ChangeDetectionStrategy,
  Component,
  computed,
  input,
} from '@angular/core';
import { Icon } from '@eam-js/components/icon';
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
  imports: [Icon],
  template: `
    <eamx-icon [attr.aria-label]="label()" [attr.title]="label()">
      {{ icon() }}
    </eamx-icon>
  `,
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: {
    class: 'flex',
  },
})
export class IssueTypeIcon {
  readonly type = input.required<IssueType>();

  protected readonly icon = computed(() => deriveIcon(this.type()));
  protected readonly label = computed(() =>
    translate(IssueTypeMapping[this.type()])
  );
}
