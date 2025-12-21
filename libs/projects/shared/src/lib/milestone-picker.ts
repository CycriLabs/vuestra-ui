import {
  ChangeDetectionStrategy,
  Component,
  inject,
  input,
  output,
  signal,
} from '@angular/core';
import { ClickOutside } from '@eam-js/components/click-outside';
import {
  CollectionSelectComponent,
  DataLoader,
} from '@eam-js/components/collection-select';
import { MilestoneDto } from '@eam-js/projects/api';
import { ProjectMilestonesApiService } from '@eam-js/projects/data-access';

@Component({
  selector: 'milestone-picker',
  imports: [ClickOutside, CollectionSelectComponent],
  template: `
    @if (!selectMode() && milestone(); as milestone) {
      <span
        class="cursor-pointer"
        role="button"
        tabindex="0"
        (click)="onSelectMode()"
        (keydown.enter)="onSelectMode(); $event.preventDefault()"
        (keydown.space)="onSelectMode(); $event.preventDefault()"
      >
        {{ milestone.version }}
      </span>
    } @else if (!selectMode()) {
      <span
        class="text-muted-foreground cursor-pointer"
        role="button"
        tabindex="0"
        (click)="onSelectMode()"
        (keydown.enter)="onSelectMode(); $event.preventDefault()"
        (keydown.space)="onSelectMode(); $event.preventDefault()"
      >
        {{ emptyLabel() }}
      </span>
    } @else if (selectMode()) {
      <eamx-collection-select
        bindLabel="version"
        filterProperty="version"
        orderByProperty="version"
        [dataLoader]="milestoneLoader"
        [placeholder]="placeholder()"
        [selected]="milestone()"
        (clickOutside)="selectMode.set(false)"
        (selectedItems)="onSelect($event)"
      />
    }
  `,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class MilestonePicker {
  readonly milestone = input<MilestoneDto | undefined>();
  readonly projectSlug = input.required<string>();
  readonly emptyLabel = input('None');
  readonly placeholder = input('Select milestone');

  readonly selected = output<MilestoneDto | undefined>();

  private readonly milestonesApiService = inject(ProjectMilestonesApiService);

  protected readonly selectMode = signal(false);

  protected readonly milestoneLoader: DataLoader<MilestoneDto> = params =>
    this.milestonesApiService.read(this.projectSlug(), params);

  onSelectMode() {
    this.selectMode.set(true);
  }

  onSelect(selectedItems: MilestoneDto[]) {
    // Allow clearing milestone selection (unlike PersonPicker where assignee is required)
    // Users can deselect to set milestone to "None"
    if (selectedItems.length === 0) {
      this.selected.emit(undefined);
      this.selectMode.set(false);
      return;
    }

    if (selectedItems.length !== 1) {
      return;
    }

    this.selected.emit(selectedItems[0]);
    this.selectMode.set(false);
  }
}
