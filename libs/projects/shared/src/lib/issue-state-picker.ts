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
import { Tag } from '@vuestra/components/tag';
import { ClickOutside } from '@vuestra/components/click-outside';
import {
  WorkflowDto,
  WorkflowStateDto,
  WorkflowTransitionDto,
} from '@vuestra/projects/api';

export interface IssueStateTransitionOption {
  toStateId: string;
  transition?: WorkflowTransitionDto;
  toState?: WorkflowStateDto;
}

@Component({
  selector: 'issue-state-picker',
  imports: [ClickOutside, Tag],
  template: `
    <div class="relative inline-block">
      <button
        #trigger
        class="inline-block cursor-pointer disabled:cursor-default"
        role="button"
        tabindex="0"
        type="button"
        [attr.aria-expanded]="selectMode()"
        [attr.aria-label]="
          readonly() ? null : 'Change state from ' + (state()?.name ?? '')
        "
        [disabled]="!transitionOptions().length"
        (click)="onSelectMode()"
        (keydown.enter)="onSelectMode()"
        (keydown.space)="onSelectMode(); $event.preventDefault()"
      >
        <vx-tag [color]="state()?.color">{{ state()?.name ?? '-' }}</vx-tag>
      </button>

      @if (selectMode()) {
        <div
          class="absolute top-full left-0 z-10 mt-1"
          role="listbox"
          [attr.aria-label]="'Select state'"
          (clickOutside)="selectMode.set(false)"
        >
          <div
            class="bg-card flex min-w-30 flex-col gap-1 rounded-lg border p-2 shadow-lg"
          >
            @for (option of transitionOptions(); track option.toStateId) {
              <button
                class="hover:bg-accent hover:text-accent-foreground focus:bg-accent focus:text-accent-foreground focus-visible:ring-ring/50 flex w-full cursor-pointer items-center justify-between gap-2 rounded px-2 py-1 text-left whitespace-nowrap outline-none focus-visible:ring-[3px]"
                role="option"
                tabindex="0"
                type="button"
                [attr.aria-selected]="false"
                [title]="option.transition?.description ?? ''"
                (click)="onSelect(option.toStateId)"
                (keydown.enter)="onSelect(option.toStateId)"
                (keydown.space)="
                  onSelect(option.toStateId); $event.preventDefault()
                "
              >
                @if (option.transition) {
                  <span class="text-sm">{{ option.transition.name }}</span>
                }
                @if (option.toState) {
                  <vx-tag [color]="option.toState.color">{{
                    option.toState.name
                  }}</vx-tag>
                }
              </button>
            }
          </div>
        </div>
      }
    </div>
  `,
  host: { '(document:keydown.escape)': 'onEscape($event)' },
})
export class IssueStatePicker {
  readonly stateId = input<string>();
  readonly state = input<WorkflowStateDto>();
  readonly workflow = input<WorkflowDto>();
  /** Shows the state without the possibility to change it. */
  readonly readonly = input(false, { transform: booleanAttribute });

  /**
   * Emits the id of the selected target state.
   */
  readonly selected = output<string>();

  private readonly trigger =
    viewChild.required<ElementRef<HTMLButtonElement>>('trigger');

  protected readonly selectMode = signal(false);

  protected readonly transitionOptions = computed<IssueStateTransitionOption[]>(
    () => {
      const stateId = this.stateId();
      const workflow = this.workflow();
      if (!workflow || this.readonly()) {
        return [];
      }

      // Issues without a state may be moved into any state of the workflow.
      if (!stateId) {
        return [...workflow.states]
          .sort((a, b) => (a.position ?? 0) - (b.position ?? 0))
          .map(toState => ({ toStateId: toState.id, toState }));
      }

      return workflow.transitions
        .filter(transition => transition.fromStateId === stateId)
        .map(transition => ({
          toStateId: transition.toStateId,
          transition,
          toState: workflow.states.find(s => s.id === transition.toStateId),
        }));
    }
  );

  /** Closes the options; the prevented default tells others to ignore it. */
  protected onEscape(event: Event) {
    if (this.selectMode() && !event.defaultPrevented) {
      event.preventDefault();
      this.selectMode.set(false);
      this.trigger().nativeElement.focus();
    }
  }

  onSelectMode() {
    if (this.transitionOptions().length) {
      this.selectMode.set(true);
    }
  }

  onSelect(stateId: string) {
    this.selected.emit(stateId);
    this.selectMode.set(false);
  }
}
