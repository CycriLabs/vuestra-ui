import { isPlatformBrowser } from '@angular/common';
import {
  ChangeDetectionStrategy,
  Component,
  inject,
  PLATFORM_ID,
} from '@angular/core';
import { MatIcon } from '@angular/material/icon';
import { KbdComponent } from '../kbd';
import { COMMAND, CONTROL, SEARCH_TRIGGER_KEY } from './keys';
import { IS_SEARCH_DIALOG_OPEN } from './providers';

// TODO: better place needed
export const isApple =
  typeof window !== 'undefined' &&
  (/iPad|iPhone/.test(window.navigator.userAgent) ||
    window.navigator.userAgent.includes('Mac'));

@Component({
  selector: 'eamx-kbar-button',
  imports: [MatIcon, KbdComponent],
  template: `
    <button
      class="d-flex align-items-center gap-3 p-2 rounded border-0"
      title="Search"
      type="button"
      (click)="toggleDialog($event)"
    >
      <mat-icon>search</mat-icon>
      <span class="flex-grow-1 text-start">Search...</span>
      <span [attr.aria-label]="'Open search dialog with ' + searchTitle">
        <eamx-kbd class="mr-1" size="xs">{{ searchLabel }}</eamx-kbd>
        <eamx-kbd size="xs">{{ searchKey }}</eamx-kbd>
      </span>
    </button>
  `,
  styles: [
    `
      button {
        color: var(--mat-sys-on-background);
        cursor: pointer;
        font-size: 14px;
        background-color: var(--mat-sys-primary-container);
        box-shadow: var(--mat-sys-level2);
        min-width: 250px;
      }
    `,
  ],
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class KbarButton {
  private readonly isBrowser = isPlatformBrowser(inject(PLATFORM_ID));
  private readonly isSearchDialogOpen = inject(IS_SEARCH_DIALOG_OPEN);

  // Set the values of the search label and title only on the client, because the label is user-agent specific.
  readonly APPLE_SEARCH_LABEL = `⌘`;
  readonly DEFAULT_SEARCH_LABEL = `ctrl`;

  searchLabel = this.isBrowser
    ? isApple
      ? this.APPLE_SEARCH_LABEL
      : this.DEFAULT_SEARCH_LABEL
    : '';
  searchTitle = this.isBrowser
    ? isApple
      ? `${COMMAND} ${SEARCH_TRIGGER_KEY}`
      : `${CONTROL} ${SEARCH_TRIGGER_KEY}`
    : '';
  searchKey = SEARCH_TRIGGER_KEY;

  toggleDialog(event: MouseEvent): void {
    event.stopPropagation();
    this.isSearchDialogOpen.update(isOpen => !isOpen);
  }
}
