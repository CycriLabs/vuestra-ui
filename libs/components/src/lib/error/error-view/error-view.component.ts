import { Location } from '@angular/common';
import { ChangeDetectionStrategy, Component, inject } from '@angular/core';
import { MatButtonModule } from '@angular/material/button';
import { RouterLink } from '@angular/router';
import { ErrorService } from '@eam-js/core/common';
import { ErrorContainerComponent } from '../error-container/error-container.component';

@Component({
  selector: 'eamx-error-view',
  imports: [RouterLink, MatButtonModule, ErrorContainerComponent],
  template: `
    <h3 class="mat-text-primary">An Error Occurred</h3>
    <p>
      We're sorry, but an error occurred on the page. Please report the error
      listed below to our support team.
    </p>

    <eamx-error-container [errors]="errors()" (clearAll)="onClearAll()" />

    <div>
      <button class="mr-3" mat-raised-button routerLink="/">
        Take Me Home
      </button>
      <button mat-stroked-button (click)="onGoBack()">Take Me Back</button>
    </div>
  `,
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: { class: 'p-3' },
})
export class ErrorViewComponent {
  private readonly errorService = inject(ErrorService);
  private readonly location = inject(Location);

  errors = this.errorService.errors;

  onClearAll() {
    this.errorService.clearAll();
  }

  onGoBack() {
    this.location.back();
  }
}
