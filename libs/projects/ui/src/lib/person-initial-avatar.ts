import { booleanAttribute, Component, computed, input } from '@angular/core';
import { TranslocoPipe } from '@vuestra/core/i18n';

/**
 * A small round avatar with the initial of a person, the full name as label
 * and tooltip. Without a name, it is a dashed empty circle labelled
 * "Unassigned". The consumer resolves the name.
 */
@Component({
  selector: 'person-initial-avatar',
  imports: [TranslocoPipe],
  template: `
    @if (name(); as name) {
      <span
        class="person-initial-avatar"
        role="img"
        [attr.aria-hidden]="showName() || null"
        [attr.aria-label]="showName() ? null : name"
        [attr.title]="name"
      >
        {{ initial() }}
      </span>
      @if (showName()) {
        <span class="truncate">{{ name }}</span>
      }
    } @else {
      @let unassigned =
        emptyLabel() || ('projectLabels.unassigned' | transloco);
      <span
        class="person-initial-avatar person-initial-avatar-empty"
        role="img"
        [attr.aria-hidden]="showName() || null"
        [attr.aria-label]="showName() ? null : unassigned"
        [attr.title]="unassigned"
      ></span>
      @if (showName()) {
        <span class="text-muted-foreground truncate">{{ unassigned }}</span>
      }
    }
  `,
  styles: `
    .person-initial-avatar {
      display: inline-flex;
      flex-shrink: 0;
      align-items: center;
      justify-content: center;
      width: 24px;
      height: 24px;
      border-radius: 9999px;
      border: 1px solid var(--border);
      background-color: var(--avatar-background);
      color: var(--foreground);
      font-size: 11px;
      font-weight: 600;
      line-height: 1;
    }

    .person-initial-avatar-empty {
      background-color: transparent;
      border-style: dashed;
      border-color: var(--muted-foreground);
    }
  `,
  host: { class: 'inline-flex min-w-0 items-center gap-2 align-middle' },
})
export class PersonInitialAvatar {
  /** Full name of the person; unset means unassigned. */
  readonly name = input<string | null | undefined>();
  /** Shows the name next to the avatar. */
  readonly showName = input(false, { transform: booleanAttribute });
  /** Label without a person; defaults to "Unassigned". */
  readonly emptyLabel = input<string>();

  protected readonly initial = computed(
    () => this.name()?.trim().charAt(0).toLocaleUpperCase() ?? ''
  );
}
