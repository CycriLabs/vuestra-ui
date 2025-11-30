import { Location } from '@angular/common';
import { ChangeDetectionStrategy, Component, inject } from '@angular/core';
import { RouterLink } from '@angular/router';
import { ErrorService } from '@eam-js/core/common';
import { Button } from '../button';
import { ErrorContainer } from './error-container';

@Component({
  selector: 'eamx-error-view',
  imports: [RouterLink, Button, ErrorContainer],
  template: `
    <h2 class="mat-h2 mat-text-primary">An Error Occurred</h2>
    <p>
      We're sorry, but an error occurred on the page. Please report the error
      listed below to our support team.
    </p>

    <eamx-error-container
      class="mb-3 block"
      [errors]="errors()"
      (clearAll)="onClearAll()"
    />

    <div class="flex gap-3">
      <a eamxButton routerLink="/">Take Me Home</a>
      <button eamxButton variant="outline" (click)="onGoBack()">
        Take Me Back
      </button>
    </div>
  `,
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: { class: 'p-3' },
})
export class ErrorView {
  private readonly errorService = inject(ErrorService);
  private readonly location = inject(Location);

  protected readonly errors = this.errorService.errors;

  onClearAll() {
    this.errorService.clearAll();
  }

  onGoBack() {
    this.location.back();
  }
}
