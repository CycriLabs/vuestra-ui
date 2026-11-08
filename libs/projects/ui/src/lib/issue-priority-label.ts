import { Component, computed, input } from '@angular/core';
import { Icon } from '@vuestra/components/icon';
import { TranslocoPipe } from '@vuestra/core/i18n';
import { IssuePriority, IssuePriorityMapping } from '@vuestra/projects/api';

/**
 * Priority of an issue as text. Only urgent and high get a color and an icon,
 * normal and low stay muted.
 */
@Component({
  selector: 'issue-priority-label',
  imports: [Icon, TranslocoPipe],
  template: `
    @switch (priority()) {
      @case ('URGENT') {
        <vx-icon aria-hidden="true" size="s">error</vx-icon>
      }
      @case ('HIGH') {
        <vx-icon aria-hidden="true" size="s">keyboard_arrow_up</vx-icon>
      }
    }
    <span>{{ label() | transloco }}</span>
  `,
  host: {
    class: 'inline-flex items-center gap-1 whitespace-nowrap',
    '[class.text-destructive]': "priority() === 'URGENT'",
    '[class.font-semibold]': "priority() === 'URGENT'",
    '[class.text-warning]': "priority() === 'HIGH'",
    '[class.text-muted-foreground]':
      "priority() !== 'URGENT' && priority() !== 'HIGH'",
  },
})
export class IssuePriorityLabel {
  readonly priority = input.required<IssuePriority>();

  protected readonly label = computed(
    () => IssuePriorityMapping[this.priority()] ?? this.priority()
  );
}
