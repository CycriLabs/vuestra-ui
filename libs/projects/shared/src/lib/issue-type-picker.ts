import {
  ChangeDetectionStrategy,
  Component,
  computed,
  input,
  output,
  signal,
} from '@angular/core';
import { ClickOutside } from '@eam-js/components/click-outside';
import { translate } from '@eam-js/core/i18n';
import { IssueType, IssueTypeMapping } from '@eam-js/projects/api';
import { IssueTypeIcon } from '@eam-js/projects/ui';

@Component({
  selector: 'issue-type-picker',
  imports: [ClickOutside, IssueTypeIcon],
  template: `
    <div class="relative">
      <button
        class="flex cursor-pointer items-center gap-1"
        role="button"
        tabindex="0"
        type="button"
        [attr.aria-expanded]="selectMode()"
        [attr.aria-label]="selectAriaLabel()"
        (click)="onSelectMode()"
        (keydown.enter)="onSelectMode()"
        (keydown.space)="onSelectMode(); $event.preventDefault()"
      >
        <issue-type-icon [type]="type()" />
        <span>{{ typeLabel() }}</span>
      </button>

      @if (selectMode()) {
        <div
          class="absolute top-full left-0 z-10 mt-1"
          role="listbox"
          [attr.aria-label]="optionsAriaLabel"
          (clickOutside)="selectMode.set(false)"
        >
          <div
            class="bg-card flex min-w-40 flex-col gap-1 rounded-lg border p-2 shadow-lg"
          >
            @for (issueType of issueTypes; track issueType) {
              <button
                class="flex w-full cursor-pointer items-center gap-2 rounded px-2 py-1 text-left hover:bg-gray-100 focus:bg-gray-100 focus:ring-2 focus:ring-blue-500 focus:outline-none"
                role="option"
                tabindex="0"
                type="button"
                [attr.aria-selected]="issueType === type()"
                (click)="onSelect(issueType)"
                (keydown.enter)="onSelect(issueType)"
                (keydown.space)="onSelect(issueType); $event.preventDefault()"
              >
                <issue-type-icon [type]="issueType" />
                <span>{{ getTypeLabel(issueType) }}</span>
              </button>
            }
          </div>
        </div>
      }
    </div>
  `,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class IssueTypePicker {
  readonly type = input.required<IssueType>();

  readonly selected = output<IssueType>();

  protected readonly selectMode = signal(false);
  protected readonly issueTypes = Object.keys(IssueTypeMapping) as IssueType[];
  protected readonly optionsAriaLabel = translate('Issue type options');

  protected readonly typeLabel = computed(() =>
    translate(IssueTypeMapping[this.type()])
  );

  protected readonly selectAriaLabel = computed(
    () => `Change issue type from ${this.typeLabel()}`
  );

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
