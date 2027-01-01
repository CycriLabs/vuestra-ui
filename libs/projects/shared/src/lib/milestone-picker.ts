import {
  booleanAttribute,
  Component,
  inject,
  input,
  output,
  signal,
} from '@angular/core';
import { ClickOutside } from '@vuestra/components/click-outside';
import {
  CollectionSelectComponent,
  DataLoader,
} from '@vuestra/components/collection-select';
import { MilestoneDto } from '@vuestra/projects/api';
import { ProjectMilestonesApiService } from '@vuestra/projects/data-access';

@Component({
  selector: 'milestone-picker',
  imports: [ClickOutside, CollectionSelectComponent],
  template: `
    @if (!selectMode() && milestone(); as milestone) {
      <span
        class="block w-full"
        [attr.role]="readonly() ? null : 'button'"
        [attr.tabindex]="readonly() ? null : 0"
        [class.cursor-pointer]="!readonly()"
        (click)="onSelectMode()"
        (keydown.enter)="onSelectMode()"
        (keydown.space)="onSelectMode()"
      >
        {{ milestone.version }}
      </span>
    } @else if (!selectMode()) {
      <span
        class="text-muted-foreground block w-full"
        [attr.role]="readonly() ? null : 'button'"
        [attr.tabindex]="readonly() ? null : 0"
        [class.cursor-pointer]="!readonly()"
        (click)="onSelectMode()"
        (keydown.enter)="onSelectMode()"
        (keydown.space)="onSelectMode()"
      >
        {{ emptyLabel() }}
      </span>
    } @else if (selectMode()) {
      <vx-collection-select
        bindLabel="version"
        filterProperty="version"
        orderByProperty="version"
        [dataLoader]="milestoneLoader"
        [placeholder]="placeholder()"
        [value]="milestone()"
        (clickOutside)="selectMode.set(false)"
        (selectedItems)="onSelect($event)"
      />
    }
  `,
  host: { '(document:keydown.escape)': 'onEscape($event)' },
})
export class MilestonePicker {
  readonly milestone = input<MilestoneDto | undefined>();
  readonly projectSlug = input.required<string>();
  readonly emptyLabel = input('None');
  readonly placeholder = input('Select milestone');

  readonly readonly = input(false, { transform: booleanAttribute });

  readonly selected = output<MilestoneDto | undefined>();

  private readonly milestonesApiService = inject(ProjectMilestonesApiService);

  protected readonly selectMode = signal(false);

  protected readonly milestoneLoader: DataLoader<MilestoneDto> = params =>
    this.milestonesApiService.read(this.projectSlug(), params);

  /** Cancels picking; the prevented default tells others to ignore it. */
  protected onEscape(event: Event) {
    if (this.selectMode() && !event.defaultPrevented) {
      event.preventDefault();
      this.selectMode.set(false);
    }
  }

  onSelectMode() {
    if (!this.readonly()) {
      this.selectMode.set(true);
    }
    return false;
  }

  onSelect(selectedItems: MilestoneDto | undefined) {
    // Allow clearing milestone selection
    // Users can deselect to set milestone to "None"
    if (!selectedItems) {
      this.selected.emit(undefined);
      this.selectMode.set(false);
      return;
    }

    this.selected.emit(selectedItems);
    this.selectMode.set(false);
  }
}
