import {
  ChangeDetectionStrategy,
  Component,
  ElementRef,
  inject,
  viewChild,
} from '@angular/core';
import { MatButtonModule } from '@angular/material/button';
import { MatCardModule } from '@angular/material/card';
import { MatDivider } from '@angular/material/divider';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { LoadingButtonDirective } from '@eam-js/components/loading-button';
import { NotificationComponent } from '@eam-js/components/notification';
import { PostCommentComponent } from './post-comment/post-comment.component';
import { PostStore } from './view-post.store';

@Component({
  selector: 'post-comments',
  imports: [
    MatButtonModule,
    MatCardModule,
    MatDivider,
    MatFormFieldModule,
    MatInputModule,
    LoadingButtonDirective,
    NotificationComponent,
    PostCommentComponent,
  ],
  template: `
    <div class="grid grid-nogutter">
      <div class="col-9 col-offset-1">
        <mat-card>
          <mat-card-content>
            <section>
              @if (mutation.error()) {
                <eamx-notification type="error" class="mb-3">
                  <div (click)="mutation.reset()" aria-hidden="true">
                    {{ mutation.error()?.message }}
                  </div>
                </eamx-notification>
              }

              <mat-form-field class="w-100">
                <textarea
                  #content
                  matInput
                  (keydown.control.enter)="createComment(content.value)"
                ></textarea>
                <mat-hint>Use Ctrl + Enter for confirmation.</mat-hint>
              </mat-form-field>

              <div class="text-end">
                <button
                  mat-raised-button
                  [loading]="mutation.isPending()"
                  (click)="createComment(content.value)"
                >
                  Comment
                </button>
              </div>
            </section>

            <mat-divider class="my-3" />

            @if (comments.isSuccess()) {
              @for (comment of comments.data().data; track comment) {
                <post-comment [comment]="comment" />
              }
            }
          </mat-card-content>
        </mat-card>
      </div>
    </div>
  `,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class PostCommentsComponent {
  private readonly store = inject(PostStore);
  private readonly contentRef =
    viewChild.required<ElementRef<HTMLTextAreaElement>>('content');

  post = this.store.post;
  comments = this.store.comments;

  mutation = this.store.commentMutation;

  createComment(content: string) {
    if (this.post.isSuccess()) {
      this.store.commentMutation.mutate(
        {
          businessType: 'post',
          businessIdentifier: this.post.data().slug,
          content,
        },
        {
          onSuccess: () => {
            this.contentRef().nativeElement.focus();
            this.contentRef().nativeElement.value = '';
          },
        }
      );
    }
  }
}
