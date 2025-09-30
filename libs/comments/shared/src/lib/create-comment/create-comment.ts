import {
  ChangeDetectionStrategy,
  Component,
  ElementRef,
  input,
  output,
  viewChild,
} from '@angular/core';
import { MatButtonModule } from '@angular/material/button';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { CreateCommentDto } from '@eam-js/comments/api';
import { LoadingButtonDirective } from '@eam-js/components/loading-button';
import { NotificationComponent } from '@eam-js/components/notification';

@Component({
  selector: 'create-comment',
  imports: [
    MatButtonModule,
    MatFormFieldModule,
    MatInputModule,
    LoadingButtonDirective,
    NotificationComponent,
  ],
  template: `@if (error()) {
      <eamx-notification class="mb-3" type="error">
        <div aria-hidden="true" (click)="onReset()">
          {{ error() }}
        </div>
      </eamx-notification>
    }

    <mat-form-field class="w-100">
      <textarea
        #content
        matInput
        (keydown.control.enter)="onCreateComment(content.value)"
      ></textarea>
      <mat-hint>Use Ctrl + Enter for confirmation.</mat-hint>
    </mat-form-field>

    <div class="text-end">
      <button
        mat-raised-button
        [loading]="loading()"
        (click)="onCreateComment(content.value)"
      >
        Comment
      </button>
    </div>`,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class CreateComment {
  readonly businessIdentifier = input.required<string>();
  readonly businessType = input.required<string>();
  readonly error = input<string>('');
  readonly loading = input<boolean>(false);

  readonly createComment = output<CreateCommentDto>();
  readonly resetState = output<void>();

  private readonly contentRef =
    viewChild.required<ElementRef<HTMLTextAreaElement>>('content');

  onCreateComment(content: string) {
    if (!content.trim()) {
      return;
    }

    this.createComment.emit({
      businessType: this.businessType(),
      businessIdentifier: this.businessIdentifier(),
      content,
    });

    this.contentRef().nativeElement.focus();
    this.contentRef().nativeElement.value = '';
  }

  onReset() {
    this.resetState.emit();
  }
}
