import { Component, computed, input } from '@angular/core';
import { Tag } from '@vuestra/components/tag';
import { TranslocoPipe } from '@vuestra/core/i18n';
import { ProjectState, ProjectStateMapping } from '@vuestra/projects/api';

/**
 * Status of a project: active is a soft success tag with a dot, every other
 * state a quiet outline tag. Both have a border, so they are as high as the
 * other tags next to them.
 */
@Component({
  selector: 'project-status-tag',
  imports: [Tag, TranslocoPipe],
  template: `
    @if (state() === 'ACTIVE') {
      <vx-tag outline variant="success">
        <span
          aria-hidden="true"
          class="size-1.5 rounded-full bg-current"
        ></span>
        {{ label() | transloco }}
      </vx-tag>
    } @else {
      <vx-tag outline>{{ label() | transloco }}</vx-tag>
    }
  `,
  host: { class: 'inline-flex' },
})
export class ProjectStatusTag {
  readonly state = input.required<ProjectState>();

  protected readonly label = computed(
    () => ProjectStateMapping[this.state()] ?? this.state()
  );
}
