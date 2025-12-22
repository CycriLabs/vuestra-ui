import {
  ChangeDetectionStrategy,
  Component,
  computed,
  input,
  output,
  signal,
} from '@angular/core';
import { ClickOutside } from '@eam-js/components/click-outside';
import { LabelComponent } from '@eam-js/components/label';
import { LabelType } from '@eam-js/components/label/label.component';
import { translate } from '@eam-js/core/i18n';
import { IssuePriority, IssuePriorityMapping } from '@eam-js/projects/api';

const LABEL_TYPE_MAP: Record<IssuePriority, LabelType> = {
  URGENT: 'error',
  HIGH: 'warn',
  NORMAL: 'primary',
  LOW: 'accent',
};

const PRIORITY_OPTIONS: IssuePriority[] = ['URGENT', 'HIGH', 'NORMAL', 'LOW'];

const DEFAULT_LABEL_TYPE: LabelType = 'default';

@Component({
  selector: 'issue-priority-picker',
  imports: [ClickOutside, LabelComponent],
  template: `
    <div class="relative inline-block">
      <button
        class="inline-block cursor-pointer"
        role="button"
        tabindex="0"
        type="button"
        [attr.aria-expanded]="selectMode()"
        [attr.aria-label]="'Change priority from ' + label()"
        (click)="onSelectMode()"
        (keydown.enter)="onSelectMode()"
        (keydown.space)="onSelectMode(); $event.preventDefault()"
      >
        <eamx-label [label]="label()" [type]="type()" />
      </button>

      @if (selectMode()) {
        <div
          class="absolute top-full left-0 z-10 mt-1"
          role="listbox"
          [attr.aria-label]="'Select priority'"
          (clickOutside)="selectMode.set(false)"
        >
          <div
            class="bg-card flex min-w-[120px] flex-col gap-1 rounded-lg border p-2 shadow-lg"
          >
            @for (priorityOption of priorityOptions; track priorityOption) {
              <button
                class="w-full cursor-pointer rounded px-2 py-1 text-left hover:bg-gray-100 focus:bg-gray-100 focus:ring-2 focus:ring-blue-500 focus:outline-none"
                role="option"
                tabindex="0"
                type="button"
                [attr.aria-selected]="priorityOption === priority()"
                (click)="onSelect(priorityOption)"
                (keydown.enter)="onSelect(priorityOption)"
                (keydown.space)="
                  onSelect(priorityOption); $event.preventDefault()
                "
              >
                <eamx-label
                  [label]="getPriorityLabel(priorityOption)"
                  [type]="getPriorityType(priorityOption)"
                />
              </button>
            }
          </div>
        </div>
      }
    </div>
  `,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class IssuePriorityPicker {
  readonly priority = input.required<IssuePriority>();

  readonly selected = output<IssuePriority>();

  protected readonly selectMode = signal(false);
  protected readonly priorityOptions = PRIORITY_OPTIONS;

  protected readonly label = computed(() =>
    translate(IssuePriorityMapping[this.priority()])
  );

  protected readonly type = computed(
    () => LABEL_TYPE_MAP[this.priority()] || DEFAULT_LABEL_TYPE
  );

  onSelectMode() {
    this.selectMode.set(true);
  }

  onSelect(priority: IssuePriority) {
    this.selected.emit(priority);
    this.selectMode.set(false);
  }

  protected getPriorityLabel(priority: IssuePriority): string {
    return translate(IssuePriorityMapping[priority]);
  }

  protected getPriorityType(priority: IssuePriority): LabelType {
    return LABEL_TYPE_MAP[priority] || DEFAULT_LABEL_TYPE;
  }
}
