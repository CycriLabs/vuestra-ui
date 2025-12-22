import {
  ChangeDetectionStrategy,
  Component,
  input,
  output,
  signal,
} from '@angular/core';
import { ClickOutside } from '@eam-js/components/click-outside';
import { translate } from '@eam-js/core/i18n';
import { IssueType, IssueTypeMapping } from '@eam-js/projects/api';
import { IssueTypeIcon } from '@eam-js/projects/ui';

const ISSUE_TYPES: IssueType[] = ['EPIC', 'STORY', 'FEATURE', 'BUG'];

@Component({
  selector: 'issue-type-picker',
  imports: [ClickOutside, IssueTypeIcon],
  template: `
    @if (!selectMode() && type(); as issueType) {
      <span
        class="flex cursor-pointer items-center gap-1"
        role="button"
        tabindex="0"
        [attr.aria-label]="selectAriaLabel"
        (click)="onSelectMode()"
        (keydown.enter)="onSelectMode()"
        (keydown.space)="onSelectMode()"
      >
        <issue-type-icon [type]="issueType" />
        <span>{{ getTypeLabel(issueType) }}</span>
      </span>
    } @else if (selectMode()) {
      <div
        class="rounded-md border border-gray-300 bg-white p-2 shadow-lg dark:border-gray-700 dark:bg-gray-800"
        role="listbox"
        [attr.aria-label]="optionsAriaLabel"
        (clickOutside)="selectMode.set(false)"
      >
        @for (issueType of issueTypes; track issueType) {
          <div
            class="flex cursor-pointer items-center gap-2 rounded px-3 py-2 hover:bg-gray-100 dark:hover:bg-gray-700"
            role="option"
            tabindex="0"
            [attr.aria-selected]="issueType === type()"
            [class.bg-gray-100]="issueType === type()"
            [class.dark:bg-gray-700]="issueType === type()"
            (click)="onSelect(issueType)"
            (keydown.enter)="onSelect(issueType)"
            (keydown.space)="onSelect(issueType)"
          >
            <issue-type-icon [type]="issueType" />
            <span>{{ getTypeLabel(issueType) }}</span>
          </div>
        }
      </div>
    }
  `,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class IssueTypePicker {
  readonly type = input.required<IssueType>();

  readonly selected = output<IssueType>();

  protected readonly selectMode = signal(false);
  protected readonly issueTypes = ISSUE_TYPES;
  protected readonly selectAriaLabel = translate('Select issue type');
  protected readonly optionsAriaLabel = translate('Issue type options');

  protected getTypeLabel(type: IssueType): string {
    return translate(IssueTypeMapping[type]);
  }

  onSelectMode() {
    this.selectMode.set(true);
  }

  onSelect(issueType: IssueType) {
    this.selected.emit(issueType);
    this.selectMode.set(false);
  }
}
