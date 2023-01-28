import { CommonModule } from '@angular/common';
import {
  ChangeDetectionStrategy,
  Component,
  ElementRef,
  ViewChild,
} from '@angular/core';
import { MatButtonModule } from '@angular/material/button';
import { MatDialogModule, MatDialogRef } from '@angular/material/dialog';
import { MatIconModule } from '@angular/material/icon';
import { DomSanitizer, SafeUrl } from '@angular/platform-browser';
import { AuthFacade } from '@eam-js/auth/data-access';
import { UsersApiService } from '@eam-js/users/data-access';
import { defined } from '@eam-js/utilities/rxjs';
import { BehaviorSubject, first, switchMap } from 'rxjs';

@Component({
  standalone: true,
  imports: [CommonModule, MatButtonModule, MatDialogModule, MatIconModule],
  selector: 'avatar-upload-dialog',
  templateUrl: './avatar-upload-dialog.component.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class AvatarUploadDialogComponent {
  @ViewChild('preview', { read: ElementRef })
  preview: ElementRef<HTMLImageElement> | null = null;

  imageUrl$ = new BehaviorSubject<SafeUrl | null>(null);
  file: File | null = null;

  constructor(
    private readonly sanitizer: DomSanitizer,
    private readonly authFacade: AuthFacade,
    private readonly usersApiService: UsersApiService,
    private readonly dialogRef: MatDialogRef<AvatarUploadDialogComponent>
  ) {}

  onFileInput(fileList: FileList | null) {
    if (fileList?.length === 1) {
      this.file = fileList[0];
      this.updatePreview(this.file);
    }
  }

  onUpload() {
    if (this.file) {
      this.authFacade.user$
        .pipe(
          first(),
          defined(),
          switchMap(user =>
            this.usersApiService.uploadAvatar(user?.id, this.file!)
          )
        )
        .subscribe(user => {
          this.authFacade.updateUser(user);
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
    this.imageUrl$.next(trustedUrl);
  }
}
