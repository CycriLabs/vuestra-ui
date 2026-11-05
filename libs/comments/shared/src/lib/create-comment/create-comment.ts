import { Component, ElementRef, input, viewChild } from '@angular/core';
import { CommentDto } from '@vuestra/comments/api';
import { Button } from '@vuestra/components/button';
import { FormFieldImports } from '@vuestra/components/form-field';
import { LoadingButtonDirective } from '@vuestra/components/loading-button';
import { ApiErrorBox } from '@vuestra/components/notification';
import { Textarea } from '@vuestra/components/textarea';
import { ApiError, CreateMutationResult } from '@vuestra/core/http';

@Component({
  selector: 'create-comment',
  imports: [
    ApiErrorBox,
    Button,
    FormFieldImports,
    LoadingButtonDirective,
    Textarea,
  ],
  template: `
    @if (mutation().isError()) {
      <vx-api-error-box class="mb-3" [mutation]="mutation()" />
    }

    <vx-form-field class="w-full">
      <textarea
        #content
        vxTextarea
        [disabled]="mutation().isPending()"
        (keydown.control.enter)="onCreateComment(content.value)"
      ></textarea>
      <vx-hint>Use Ctrl + Enter for confirmation.</vx-hint>
    </vx-form-field>

    <div class="text-end">
      <button
        vx-button
        [disabled]="mutation().isPending()"
        [loading]="mutation().isPending()"
        (click)="onCreateComment(content.value)"
      >
        Comment
      </button>
    </div>
  `,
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
