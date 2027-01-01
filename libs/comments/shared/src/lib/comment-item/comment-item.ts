import { Component, computed, inject, input } from '@angular/core';
import { CommentDto } from '@vuestra/comments/api';
import { DateTimeDisplayComponent } from '@vuestra/components/date-time-display';
import { injectQuery } from '@vuestra/core/http';
import { personName } from '@vuestra/persons/api';
import { PersonsRepository } from '@vuestra/persons/data-access';
import { PersonAvatarLazy } from '@vuestra/persons/shared';

/** A comment: avatar, the author's name and the date above the text. */
@Component({
  selector: 'comment-item',
  imports: [DateTimeDisplayComponent, PersonAvatarLazy],
  template: `
    <div class="flex gap-3 p-2">
      <person-avatar-lazy cardTrigger="hover" [personId]="comment().creator" />

      <div class="flex min-w-0 flex-col gap-1">
        <div class="flex flex-wrap items-baseline gap-x-2 text-sm">
          <span class="font-semibold">{{ authorName() }}</span>
          <vx-date-time
            class="text-muted-foreground text-xs"
            [date]="comment().created"
          />
        </div>

        <p class="text-sm break-words whitespace-pre-line">
          {{ comment().content }}
        </p>
      </div>
    </div>
  `,
})
export class CommentItem {
  readonly comment = input.required<CommentDto>();

  private readonly repository = inject(PersonsRepository);

  /** Shares the cached person of the avatar. */
  private readonly authorQuery = injectQuery(() =>
    this.repository.person(this.comment().creator)
  );
  protected readonly authorName = computed(() => {
    const author = this.authorQuery.data();
    return author ? personName(author) : '';
  });
}
