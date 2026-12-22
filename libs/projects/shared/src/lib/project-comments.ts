import { Component, computed, input } from '@angular/core';
import { RouterLink } from '@angular/router';
import { CollectionDto } from '@vuestra/backend/api';
import { CommentDto } from '@vuestra/comments/api';
import { DateTimeDisplayComponent } from '@vuestra/components/date-time-display';
import { Divider } from '@vuestra/components/divider';
import { TranslocoDirective } from '@vuestra/core/i18n';
import { PersonAvatarLazy } from '@vuestra/persons/shared';

/**
 * Extracts the business id of the issue a comment belongs to. Issue comments
 * are identified by `<projectSlug>#<businessId>`.
 */
export function issueBusinessId(comment: CommentDto): string {
  const separator = comment.businessIdentifier.lastIndexOf('#');
  return comment.businessIdentifier.slice(separator + 1);
}

@Component({
  selector: 'project-comments',
  imports: [
    RouterLink,
    TranslocoDirective,
    DateTimeDisplayComponent,
    Divider,
    PersonAvatarLazy,
  ],
  template: `
    <ng-container *transloco="let t; prefix: 'projects.secViewProject'">
      @for (item of items(); track item.comment.id) {
        <div class="flex gap-3 p-2">
          <person-avatar-lazy
            cardTrigger="hover"
            class="shrink-0"
            [personId]="item.comment.creator"
          />

          <div class="flex min-w-0 flex-col gap-1">
            <div class="flex items-center gap-2">
              <a
                class="text-sm font-medium"
                [routerLink]="[
                  '/projects',
                  projectSlug(),
                  'issues',
                  item.issueId,
                ]"
              >
                {{ item.issueId }}
              </a>
              <vx-date-time
                class="text-muted-foreground text-xs"
                [date]="item.comment.created"
              />
            </div>

            <p class="line-clamp-2 text-sm break-words whitespace-pre-line">
              {{ item.comment.content }}
            </p>
          </div>
        </div>

        @if (!$last) {
          <vx-divider />
        }
      } @empty {
        <p class="text-muted-foreground text-sm">
          {{ t('noCommentsDescription') }}
        </p>
      }
    </ng-container>
  `,
  host: {
    class: 'flex flex-col',
  },
})
export class ProjectComments {
  readonly projectSlug = input.required<string>();
  readonly comments = input.required<CollectionDto<CommentDto>>();

  protected readonly items = computed(() =>
    this.comments().data.map(comment => ({
      comment,
      issueId: issueBusinessId(comment),
    }))
  );
}
