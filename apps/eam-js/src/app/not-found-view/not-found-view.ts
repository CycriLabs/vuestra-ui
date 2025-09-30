import { Location } from '@angular/common';
import { ChangeDetectionStrategy, Component, inject } from '@angular/core';
import { MatButtonModule } from '@angular/material/button';
import { RouterLink } from '@angular/router';

@Component({
  selector: 'not-found',
  imports: [RouterLink, MatButtonModule],
  template: `
    <div class="d-flex justify-content-center">
      <div class="error-box">
        <h1 class="mat-text-primary">404</h1>
        <h3 class="mat-text-primary">Page Not Found</h3>
        <p>
          We're sorry, but the page you are looking for has not been found. Try
          checking the URL for errors. Otherwise, use the navigation for another
          view.
        </p>

        <button class="mr-3" mat-raised-button routerLink="/">
          Take Me Home
        </button>
        <button mat-stroked-button (click)="goBack()">Take Me Back</button>
      </div>
    </div>
  `,
  styles: [
    `
      .error-box {
        max-width: 400px;
      }

      h1 {
        font-size: 8rem;
        text-transform: uppercase;
        margin: 8px 0;
      }
    `,
  ],
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export default class NotFoundView {
  private readonly location = inject(Location);

  goBack() {
    this.location.back();
  }
}
