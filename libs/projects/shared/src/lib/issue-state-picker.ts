import { Component, computed, input, output, signal } from '@angular/core';
import { Badge } from '@eam-js/components/badge';
import { ClickOutside } from '@eam-js/components/click-outside';
import {
  WorkflowDto,
  WorkflowStateDto,
  WorkflowTransitionDto,
} from '@eam-js/projects/api';

export interface IssueStateTransitionOption {
  toStateId: string;
  transition?: WorkflowTransitionDto;
  toState?: WorkflowStateDto;
}

@Component({
  selector: 'issue-state-picker',
  imports: [ClickOutside, Badge],
  template: `
    <div class="relative inline-block">
      <button
        class="inline-block cursor-pointer disabled:cursor-default"
        role="button"
        tabindex="0"
        type="button"
        [attr.aria-expanded]="selectMode()"
        [attr.aria-label]="'Change state from ' + (state()?.name ?? '')"
        [disabled]="!transitionOptions().length"
        (click)="onSelectMode()"
        (keydown.enter)="onSelectMode()"
        (keydown.space)="onSelectMode(); $event.preventDefault()"
      >
        <eamx-badge [color]="state()?.color" [label]="state()?.name ?? '-'" />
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
                class="flex w-full cursor-pointer items-center justify-between gap-2 rounded px-2 py-1 text-left whitespace-nowrap hover:bg-gray-100 focus:bg-gray-100 focus:ring-2 focus:ring-blue-500 focus:outline-none"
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
                  <eamx-badge
                    [color]="option.toState.color"
                    [label]="option.toState.name"
                  />
                }
              </button>
            }
          </div>
        </div>
      }
    </div>
  `,
})
export class IssueStatePicker {
  readonly stateId = input<string>();
  readonly state = input<WorkflowStateDto>();
  readonly workflow = input<WorkflowDto>();

  /**
   * Emits the id of the selected target state.
   */
  readonly selected = output<string>();

  protected readonly selectMode = signal(false);

  protected readonly transitionOptions = computed<IssueStateTransitionOption[]>(
    () => {
      const stateId = this.stateId();
      const workflow = this.workflow();
      if (!workflow) {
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
