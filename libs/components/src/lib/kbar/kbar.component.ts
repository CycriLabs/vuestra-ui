import { NgTemplateOutlet } from '@angular/common';
import {
  ChangeDetectionStrategy,
  Component,
  contentChild,
  DestroyRef,
  inject,
  OnInit,
  TemplateRef,
} from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { Router } from '@angular/router';
import { ESCAPE, SEARCH_TRIGGER_KEY } from './keys';
import { IS_SEARCH_DIALOG_OPEN } from './providers';
import { SearchDialogComponent } from './search-dialog.component';

@Component({
  selector: 'eamx-kbar',
  imports: [NgTemplateOutlet, SearchDialogComponent],
  template: `
    @defer (when displaySearchDialog(); prefetch on idle) {
      @if (displaySearchDialog()) {
        <eamx-search-dialog (closeDialog)="closeSearchDialog()">
          @if (quickLinksTemplate()) {
            <ng-container [ngTemplateOutlet]="quickLinksTemplate()!" />
          }
        </eamx-search-dialog>
      }
    }
  `,
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: {
    '(window:keydown)': 'setSearchDialogVisibilityOnKeyPress($event)',
  },
})
export class KbarComponent implements OnInit {
  readonly quickLinksTemplate =
    contentChild<TemplateRef<unknown>>('quickLinks');

  private readonly router = inject(Router);
  private readonly destroyRef = inject(DestroyRef);

  protected readonly displaySearchDialog = inject(IS_SEARCH_DIALOG_OPEN);

  ngOnInit(): void {
    this.closeSearchDialogOnNavigation();
  }

  closeSearchDialog() {
    this.displaySearchDialog.set(false);
  }

  protected setSearchDialogVisibilityOnKeyPress(event: KeyboardEvent): void {
    if (event.key === SEARCH_TRIGGER_KEY && (event.metaKey || event.ctrlKey)) {
      event.preventDefault();
      this.displaySearchDialog.update(display => !display);
    }

    if (event.key === ESCAPE && this.displaySearchDialog()) {
      event.preventDefault();
      this.displaySearchDialog.set(false);
    }
  }

  private closeSearchDialogOnNavigation(): void {
    this.router.events
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe(() => this.displaySearchDialog.set(false));
  }
}
