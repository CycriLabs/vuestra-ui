import {
  ChangeDetectionStrategy,
  Component,
  ElementRef,
  input,
  viewChild,
} from '@angular/core';
import { MatButton } from '@angular/material/button';
import { MatFormField, MatHint } from '@angular/material/form-field';
import { MatInput } from '@angular/material/input';
import { CommentDto } from '@eam-js/comments/api';
import { LoadingButtonDirective } from '@eam-js/components/loading-button';
import { ApiErrorBox } from '@eam-js/components/notification';
import { CreateMutationResult } from '@eam-js/core/http';

@Component({
  selector: 'create-comment',
  imports: [
    MatButton,
    MatFormField,
    MatHint,
    MatInput,
    ApiErrorBox,
    LoadingButtonDirective,
  ],
  template: `@if (mutation().isError()) {
      <eamx-api-error-box class="mb-3" [mutation]="mutation()" />
    }

    <mat-form-field class="w-full">
      <textarea
        #content
        matInput
        [disabled]="mutation().isPending()"
        (keydown.control.enter)="onCreateComment(content.value)"
      ></textarea>
      <mat-hint>Use Ctrl + Enter for confirmation.</mat-hint>
    </mat-form-field>

    <div class="text-end">
      <button
        mat-raised-button
        [loading]="mutation().isPending()"
        (click)="onCreateComment(content.value)"
      >
        Comment
      </button>
    </div>`,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class CreateComment {
  readonly mutation =
    input.required<CreateMutationResult<CommentDto, Error, string, unknown>>();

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
