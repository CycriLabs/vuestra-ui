import { Location } from '@angular/common';
import { ChangeDetectionStrategy, Component, inject } from '@angular/core';
import { MatButtonModule } from '@angular/material/button';
import { RouterLink } from '@angular/router';
import { ErrorService } from '@eam-js/core';
import { ErrorContainerComponent } from '../error-container/error-container.component';

@Component({
  standalone: true,
  imports: [RouterLink, MatButtonModule, ErrorContainerComponent],
  selector: 'eamx-error-view',
  templateUrl: './error-view.component.html',
  styleUrls: ['./error-view.component.scss'],
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class ErrorViewComponent {
  #errorService = inject(ErrorService);
  #location = inject(Location);

  errors = this.#errorService.errors;

  onClearAll() {
    this.#errorService.clearAll();
  }

  onGoBack() {
    this.#location.back();
  }
}
