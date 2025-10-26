import {
  ChangeDetectionStrategy,
  Component,
  ElementRef,
  inject,
  signal,
  viewChild,
} from '@angular/core';
import { toObservable } from '@angular/core/rxjs-interop';
import { MatButton } from '@angular/material/button';
import { MatDialogModule, MatDialogRef } from '@angular/material/dialog';
import { MatIcon } from '@angular/material/icon';
import { DomSanitizer, SafeUrl } from '@angular/platform-browser';
import { AuthService } from '@eam-js/core/auth';
import { TranslocoDirective } from '@eam-js/core/i18n';
import { UsersApiService } from '@eam-js/users/data-access';
import { defined } from '@eam-js/utilities/rxjs';
import { first, switchMap } from 'rxjs';

@Component({
  selector: 'avatar-upload-dialog',
  imports: [MatButton, MatDialogModule, MatIcon, TranslocoDirective],
  template: `
    <ng-container *transloco="let t; prefix: 'settings.secProfile'">
      <div mat-dialog-content [style.height.px]="260">
        <div class="text-center">
          <input
            #fileInput
            hidden
            type="file"
            (change)="onFileInput(fileInput.files)"
          />

          <button mat-raised-button (click)="fileInput.click()">
            <mat-icon>add</mat-icon> {{ t('browse') }}
          </button>

          <button
            class="ml-3"
            mat-raised-button
            [disabled]="!file"
            (click)="onUpload()"
          >
            <mat-icon>upload</mat-icon> {{ t('upload') }}
          </button>
        </div>

        <div class="text-center mt-3">
          @if (imageUrl(); as imageUrl) {
            <img
              #preview
              alt="Uploaded avatar preview"
              height="200"
              width="200"
              [src]="imageUrl"
            />
          }
        </div>
      </div>

      <div mat-dialog-actions>
        <button mat-stroked-button (click)="onCancel()">
          {{ t('cancel') }}
        </button>
      </div>
    </ng-container>
  `,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class AvatarUploadDialog {
  private readonly sanitizer = inject(DomSanitizer);
  private readonly authService = inject(AuthService);
  private readonly usersApiService = inject(UsersApiService);
  private readonly dialogRef = inject(MatDialogRef);

  readonly preview = viewChild<ElementRef<HTMLImageElement>>('preview');

  protected readonly imageUrl = signal<SafeUrl | null>(null);
  protected file: File | null = null;

  onFileInput(fileList: FileList | null) {
    if (fileList?.length === 1) {
      this.file = fileList[0];
      this.updatePreview(this.file);
    }
  }

  onUpload() {
    if (this.file) {
      toObservable(this.authService.user)
        .pipe(
          first(),
          defined(),
          switchMap(user =>
            this.usersApiService.uploadAvatar(user?.id, this.file!)
          )
        )
        .subscribe(user => {
          // TODO(Marc): must the user be reloaded here?!?
          // this.authService.user.set(user);
          this.dialogRef.close();
        });
    }
  }

  onCancel() {
    this.dialogRef.close();
  }

  private updatePreview(file: File) {
    const url = URL.createObjectURL(file);
    const trustedUrl = this.sanitizer.bypassSecurityTrustUrl(url);
    this.imageUrl.set(trustedUrl);
  }
}
