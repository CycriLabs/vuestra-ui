import {
  booleanAttribute,
  Component,
  computed,
  ElementRef,
  input,
  output,
  signal,
  viewChild,
} from '@angular/core';
import { ClickOutside } from '@vuestra/components/click-outside';
import { translate } from '@vuestra/core/i18n';
import { IssueType, IssueTypeMapping } from '@vuestra/projects/api';
import { IssueTypeIcon } from '@vuestra/projects/ui';

@Component({
  selector: 'issue-type-picker',
  imports: [ClickOutside, IssueTypeIcon],
  template: `
    <div class="relative">
      <button
        #trigger
        class="flex cursor-pointer items-center gap-1 disabled:cursor-default"
        role="button"
        tabindex="0"
        type="button"
        [attr.aria-expanded]="selectMode()"
        [attr.aria-label]="readonly() ? null : selectAriaLabel()"
        [disabled]="readonly()"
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
                class="hover:bg-accent hover:text-accent-foreground focus:bg-accent focus:text-accent-foreground focus-visible:ring-ring/50 flex w-full cursor-pointer items-center gap-2 rounded px-2 py-1 text-left outline-none focus-visible:ring-[3px]"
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
  host: { '(document:keydown.escape)': 'onEscape($event)' },
})
export class IssueTypePicker {
  readonly type = input.required<IssueType>();

  readonly readonly = input(false, { transform: booleanAttribute });

  readonly selected = output<IssueType>();

  private readonly trigger =
    viewChild.required<ElementRef<HTMLButtonElement>>('trigger');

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

  /** Closes the options; the prevented default tells others to ignore it. */
  protected onEscape(event: Event) {
    if (this.selectMode() && !event.defaultPrevented) {
      event.preventDefault();
      this.selectMode.set(false);
      this.trigger().nativeElement.focus();
    }
  }

  onSelectMode() {
    this.selectMode.set(true);
  }

  onSelect(issueType: IssueType) {
    this.selected.emit(issueType);
    this.selectMode.set(false);
  }
}
