import { Location } from '@angular/common';
import { ChangeDetectionStrategy, Component, inject } from '@angular/core';
import { RouterLink } from '@angular/router';
import { Button } from '@eam-js/components/button';

@Component({
  selector: 'not-found',
  imports: [RouterLink, Button],
  template: `
    <div class="flex justify-center">
      <div class="flex w-100 flex-col gap-3">
        <h1 class="text-primary text-9xl">404</h1>
        <h3 class="text-primary text-4xl">Page Not Found</h3>
        <p>
          We're sorry, but the page you are looking for has not been found. Try
          checking the URL for errors. Otherwise, use the navigation for another
          view.
        </p>

        <button eamxButton routerLink="/">Take Me Home</button>
        <button eamxButton variant="outline" (click)="goBack()">
          Take Me Back
        </button>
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
