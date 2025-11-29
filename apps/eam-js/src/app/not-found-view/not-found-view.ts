import { Location } from '@angular/common';
import { ChangeDetectionStrategy, Component, inject } from '@angular/core';
import { MatButton } from '@angular/material/button';
import { RouterLink } from '@angular/router';

@Component({
  selector: 'not-found',
  imports: [RouterLink, MatButton],
  template: `
    <div class="flex justify-center">
      <div class="w-100 flex flex-col gap-3">
        <h1 class="mat-text-primary">404</h1>
        <h3 class="mat-text-primary">Page Not Found</h3>
        <p>
          We're sorry, but the page you are looking for has not been found. Try
          checking the URL for errors. Otherwise, use the navigation for another
          view.
        </p>

        <button mat-raised-button routerLink="/">Take Me Home</button>
        <button mat-stroked-button (click)="goBack()">Take Me Back</button>
      </div>
    </div>
  `,
  styles: [
    `
      h1 {
        font-size: 8rem;
        text-transform: uppercase;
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
