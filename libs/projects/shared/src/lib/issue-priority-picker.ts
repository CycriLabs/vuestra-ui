import { booleanAttribute, Component, input, output } from '@angular/core';
import { Icon } from '@vuestra/components/icon';
import { MenuImports } from '@vuestra/components/menu';
import { TranslocoDirective } from '@vuestra/core/i18n';
import { IssuePriority } from '@vuestra/projects/api';
import { IssuePriorityLabel } from '@vuestra/projects/ui';

const PRIORITY_OPTIONS: IssuePriority[] = ['URGENT', 'HIGH', 'NORMAL', 'LOW'];

/**
 * The priority of an issue as label; a click opens a menu to change it.
 *
 * @example
 * <issue-priority-picker [priority]="issue.priority" (selected)="save($event)" />
 */
@Component({
  selector: 'issue-priority-picker',
  imports: [TranslocoDirective, Icon, MenuImports, IssuePriorityLabel],
  template: `
    <ng-container *transloco="let t; prefix: 'projects.labels'">
      @if (readonly()) {
        <issue-priority-label [priority]="priority()" />
      } @else {
        <button
          class="hover:bg-secondary -mx-1.5 inline-flex cursor-pointer items-center rounded-md px-1.5 py-0.5"
          type="button"
          [attr.aria-label]="t('changePriority')"
          [vxMenuTrigger]="menu"
        >
          <issue-priority-label [priority]="priority()" />
        </button>
        <vx-menu #menu="ngMenu">
          <ng-template ngMenuContent>
            @for (option of options; track option) {
              <button
                vxMenuItem
                [value]="option"
                (click)="selected.emit(option)"
              >
                <issue-priority-label [priority]="option" />
                @if (option === priority()) {
                  <vx-icon class="ms-auto" size="s">check</vx-icon>
                }
              </button>
            }
          </ng-template>
        </vx-menu>
      }
    </ng-container>
  `,
})
export class IssuePriorityPicker {
  readonly priority = input.required<IssuePriority>();

  readonly readonly = input(false, { transform: booleanAttribute });

  readonly selected = output<IssuePriority>();

  protected readonly options = PRIORITY_OPTIONS;
}
