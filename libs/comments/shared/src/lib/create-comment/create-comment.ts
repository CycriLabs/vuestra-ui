import {
  ChangeDetectionStrategy,
  Component,
  ElementRef,
  input,
  viewChild,
} from '@angular/core';
import { CommentDto } from '@eam-js/comments/api';
import { Button } from '@eam-js/components/button';
import { FormFieldImports } from '@eam-js/components/form-field';
import { LoadingButtonDirective } from '@eam-js/components/loading-button';
import { ApiErrorBox } from '@eam-js/components/notification';
import { Textarea } from '@eam-js/components/textarea';
import { ApiError, CreateMutationResult } from '@eam-js/core/http';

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
      <eamx-api-error-box class="mb-3" [mutation]="mutation()" />
    }

    <eamx-form-field class="w-full">
      <textarea
        #content
        eamxTextarea
        [disabled]="mutation().isPending()"
        (keydown.control.enter)="onCreateComment(content.value)"
      ></textarea>
      <eamx-hint>Use Ctrl + Enter for confirmation.</eamx-hint>
    </eamx-form-field>

    <div class="text-end">
      <button
        eamx-button
        [disabled]="mutation().isPending()"
        [loading]="mutation().isPending()"
        (click)="onCreateComment(content.value)"
      >
        Comment
      </button>
    </div>
  `,
  changeDetection: ChangeDetectionStrategy.OnPush,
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
