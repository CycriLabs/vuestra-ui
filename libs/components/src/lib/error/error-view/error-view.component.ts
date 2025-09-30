import { Location } from '@angular/common';
import { ChangeDetectionStrategy, Component, inject } from '@angular/core';
import { MatButtonModule } from '@angular/material/button';
import { RouterLink } from '@angular/router';
import { ErrorService } from '@eam-js/core';
import { ErrorContainerComponent } from '../error-container/error-container.component';

@Component({
  selector: 'eamx-error-view',
  imports: [RouterLink, MatButtonModule, ErrorContainerComponent],
  templateUrl: './error-view.component.html',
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
