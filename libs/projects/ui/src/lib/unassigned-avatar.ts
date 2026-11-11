import { Component, input } from '@angular/core';
import { AvatarSize } from '@vuestra/components/avatar';
import { TranslocoPipe } from '@vuestra/core/i18n';

/**
 * A dashed empty circle in the size of a `vx-avatar`, labelled
 * "Unassigned", for work without an assignee.
 */
@Component({
  selector: 'unassigned-avatar',
  imports: [TranslocoPipe],
  template: `
    @let label = 'projects.labels.unassigned' | transloco;
    <span
      class="unassigned-avatar"
      role="img"
      [attr.aria-label]="label"
      [attr.title]="label"
      [class.unassigned-avatar-s]="size() === 's'"
    ></span>
  `,
  styles: `
    .unassigned-avatar {
      display: block;
      width: 28px;
      height: 28px;
      border-radius: 9999px;
      border: 1px dashed var(--muted-foreground);
    }

    .unassigned-avatar-s {
      width: 20px;
      height: 20px;
    }
  `,
  host: { class: 'inline-flex shrink-0 align-middle' },
})
export class UnassignedAvatar {
  /** Size of the avatars next to it; `m` (28px) like `person-avatar-lazy`. */
  readonly size = input<Extract<AvatarSize, 's' | 'm'>>('m');
}
