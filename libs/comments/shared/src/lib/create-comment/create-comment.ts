import { Component, ElementRef, input, viewChild } from '@angular/core';
import { CommentDto } from '@vuestra/comments/api';
import { Button } from '@vuestra/components/button';
import { LoadingButtonDirective } from '@vuestra/components/loading-button';
import { ApiErrorBox } from '@vuestra/components/notification';
import { Textarea } from '@vuestra/components/textarea';
import { ApiError, CreateMutationResult } from '@vuestra/core/http';
import {
  provideI18nFeatureScope,
  TranslocoDirective,
} from '@vuestra/core/i18n';

/**
 * A textarea to write a comment; Ctrl + Enter or the button sends it with the
 * given mutation.
 */
@Component({
  selector: 'create-comment',
  imports: [
    TranslocoDirective,
    ApiErrorBox,
    Button,
    LoadingButtonDirective,
    Textarea,
  ],
  template: `
    <ng-container *transloco="let t; prefix: 'comments'">
      @if (mutation().isError()) {
        <vx-api-error-box class="mb-3" [mutation]="mutation()" />
      }

      <textarea
        #content
        class="bg-background w-full"
        vxTextarea
        [attr.aria-label]="t('label')"
        [disabled]="mutation().isPending()"
        (keydown.control.enter)="onCreateComment(content.value)"
      ></textarea>

      <div class="mt-2 flex items-center justify-between gap-3">
        <span class="text-muted-foreground text-xs">{{ t('hint') }}</span>
        <button
          size="sm"
          variant="outline"
          vx-button
          [disabled]="mutation().isPending()"
          [loading]="mutation().isPending()"
          (click)="onCreateComment(content.value)"
        >
          {{ t('send') }}
        </button>
      </div>
    </ng-container>
  `,
  providers: [
    provideI18nFeatureScope(
      'comments',
      lang => import(`../../i18n/${lang}.json`)
    ),
  ],
})
export class CreateComment {
  readonly mutation =
    input.required<
      CreateMutationResult<CommentDto, ApiError, string, unknown>
    >();

  private readonly contentRef =
    viewChild.required<ElementRef<HTMLTextAreaElement>>('content');

  onCreateComment(content: string) {
    if (!content.trim()) {
      return;
    }

    this.mutation().mutate(content, {
      onSuccess: () => {
        this.contentRef().nativeElement.value = '';
        this.focusTextArea();
      },
      onError: () => {
        this.focusTextArea();
      },
    });
  }

  onReset() {
    this.mutation().reset();
  }

  private focusTextArea() {
    // Slight delay to ensure textarea is enabled again before focusing
    setTimeout(() => {
      this.contentRef().nativeElement.focus();
    }, 10);
  }
}
