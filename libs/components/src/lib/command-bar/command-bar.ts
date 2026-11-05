import {
  Component,
  contentChild,
  DestroyRef,
  effect,
  inject,
  Injector,
  TemplateRef,
  untracked,
} from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { createGlobalPositionStrategy } from '@angular/cdk/overlay';
import { NavigationStart, Router } from '@angular/router';
import { TranslocoService } from '@vuestra/core/i18n';
import { filter } from 'rxjs';
import { Dialog, DialogContainer, DialogRef } from '../dialog';
import { CommandBarService } from './command-bar.service';
import type { CommandDialogData } from './command-dialog';
import { isCommandBarShortcut } from './keys';

/**
 * Searches pages and actions in a dialog, opened with ⌘K / Ctrl+K, a
 * `vx-command-bar-button` or the {@link CommandBarService}. Provide a
 * `COMMAND_CLIENT` next to it; its results can be links or actions, grouped
 * by `group`.
 *
 * @example
 * ```html
 * <vx-command-bar>
 *   <ng-template #quickLinks>Shown while nothing is typed</ng-template>
 * </vx-command-bar>
 * <vx-command-bar-button />
 * ```
 */
@Component({
  selector: 'vx-command-bar',
  template: '',
  host: {
    '(window:keydown)': 'onWindowKeydown($event)',
  },
})
export class CommandBar {
  /** Shown in the dialog while the search field is empty. */
  readonly quickLinks = contentChild<TemplateRef<unknown>>('quickLinks');

  private readonly service = inject(CommandBarService);
  private readonly dialog = inject(Dialog);
  private readonly injector = inject(Injector);
  private readonly transloco = inject(TranslocoService);

  private dialogRef: DialogRef | undefined;
  private opening = false;

  constructor() {
    effect(() => {
      const isOpen = this.service.isOpen();
      untracked(() => (isOpen ? this.open() : this.dialogRef?.close()));
    });

    inject(Router)
      .events.pipe(
        filter(event => event instanceof NavigationStart),
        takeUntilDestroyed()
      )
      .subscribe(() => this.service.close());

    inject(DestroyRef).onDestroy(() => {
      this.dialogRef?.close();
      this.service.close();
    });
  }

  protected onWindowKeydown(event: KeyboardEvent): void {
    if (isCommandBarShortcut(event)) {
      event.preventDefault();
      this.service.toggle();
    }
  }

  private async open(): Promise<void> {
    if (this.dialogRef || this.opening) {
      return;
    }
    this.opening = true;
    // loaded on first use, it isn't needed to render the page
    const { CommandDialog } = await import('./command-dialog');
    this.opening = false;
    if (!this.service.isOpen()) {
      return;
    }

    this.dialogRef = this.dialog.open<unknown, CommandDialogData>(
      CommandDialog,
      {
        container: DialogContainer,
        injector: this.injector,
        data: { quickLinks: this.quickLinks() },
        ariaLabel: this.transloco.translate('commandBar.label'),
        width: 'min(40rem, calc(100vw - 2rem))',
        maxWidth: 'calc(100vw - 2rem)',
        disableClose: false,
        autoFocus: '[role="combobox"]',
        restoreFocus: true,
        // near the top, so the dialog doesn't jump while results load
        positionStrategy: createGlobalPositionStrategy(this.injector)
          .centerHorizontally()
          .top('10vh'),
      }
    );
    this.dialogRef.closed.subscribe(() => {
      this.dialogRef = undefined;
      this.service.close();
    });
  }
}
