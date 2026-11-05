import {
  Component,
  ElementRef,
  inject,
  signal,
  viewChild,
} from '@angular/core';
import { toObservable } from '@angular/core/rxjs-interop';
import { DomSanitizer, SafeUrl } from '@angular/platform-browser';
import { Button } from '@vuestra/components/button';
import { DialogImports, DialogRef } from '@vuestra/components/dialog';
import { Icon } from '@vuestra/components/icon';
import { AuthService } from '@vuestra/core/auth';
import { TranslocoDirective } from '@vuestra/core/i18n';
import { UsersApiService } from '@vuestra/users/data-access';
import { defined } from '@vuestra/utilities/rxjs';
import { first, switchMap } from 'rxjs';

@Component({
  selector: 'avatar-upload-dialog',
  imports: [TranslocoDirective, Button, DialogImports, Icon],
  template: `
    <ng-container *transloco="let t; prefix: 'settings.secProfile'">
      <div mat-dialog-content [style.height.px]="260">
        <div class="flex flex-col items-center gap-4">
          <input
            #fileInput
            hidden
            type="file"
            (change)="onFileInput(fileInput.files)"
          />

          <div class="flex justify-center gap-2">
            <button vx-button (click)="fileInput.click()">
              <vx-icon>add</vx-icon> {{ t('browse') }}
            </button>

            <button vx-button [disabled]="!file" (click)="onUpload()">
              <vx-icon>upload</vx-icon> {{ t('upload') }}
            </button>
          </div>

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
        <button variant="outline" vx-button (click)="onCancel()">
          {{ t('cancel') }}
        </button>
      </div>
    </ng-container>
  `,
})
export class AvatarUploadDialog {
  private readonly sanitizer = inject(DomSanitizer);
  private readonly authService = inject(AuthService);
  private readonly usersApiService = inject(UsersApiService);
  private readonly dialogRef = inject(DialogRef);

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
    const file = this.file;
    if (file) {
      toObservable(this.authService.user)
        .pipe(
          first(),
          defined(),
          switchMap(user => this.usersApiService.uploadAvatar(user?.id, file))
        )
        .subscribe(() => {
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
