import { Component, inject } from '@angular/core';
import { Router, RouterOutlet } from '@angular/router';
import { isTypingInForm } from '@eam-js/components/hotkeys';
import { NotesActions } from '../state/notes-actions';
import { NotesSidebar } from './notes-sidebar';

const NARROW_SCREEN = '(max-width: 900px)';

/**
 * Layout of the notes app: a collapsible navigation sidebar next to the
 * routed content, plus the app-wide keyboard shortcuts.
 */
@Component({
  selector: 'notes-shell',
  imports: [RouterOutlet, NotesSidebar],
  template: `
    <!-- the app styles routed components as blocks, so the layout lives inside -->
    <div class="relative flex h-full overflow-hidden">
      @if (actions.sidebarOpen()) {
        <notes-sidebar
          class="max-[900px]:bg-background z-20 h-full w-64 shrink-0 border-r max-[900px]:absolute max-[900px]:shadow-xl"
        />
      }
      <main class="relative h-full min-w-0 flex-1 overflow-y-auto">
        <router-outlet />
      </main>
    </div>
  `,
  host: {
    class: 'block h-full overflow-hidden',
    '(document:keydown)': 'onKeydown($event)',
  },
})
export class NotesShell {
  protected readonly actions = inject(NotesActions);
  private readonly router = inject(Router);

  constructor() {
    if (window.matchMedia?.(NARROW_SCREEN).matches) {
      this.actions.sidebarOpen.set(false);
    }
  }

  protected onKeydown(event: KeyboardEvent) {
    if (event.defaultPrevented) {
      return;
    }
    const mod = event.ctrlKey || event.metaKey;
    const key = event.key.toLowerCase();

    // shortcuts that also work while typing
    if (mod && !event.shiftKey && (key === 'p' || key === 'o')) {
      event.preventDefault();
      this.actions.openSwitcher();
      return;
    }
    if (mod && event.shiftKey && key === 'f') {
      event.preventDefault();
      this.router.navigate(['/notes/search']);
      return;
    }
    if (mod && key === '\\') {
      event.preventDefault();
      this.actions.sidebarOpen.update(open => !open);
      return;
    }
    if (event.altKey && !mod) {
      const handled = this.onAltShortcut(event.code);
      if (handled) {
        event.preventDefault();
      }
      return;
    }

    if (mod || event.altKey || isTypingInForm(event)) {
      return;
    }
    if (
      document.querySelector('.cdk-overlay-container .cdk-dialog-container')
    ) {
      return;
    }
    switch (event.key) {
      case 'n':
        this.actions.create('PAGE');
        break;
      case 'c':
        this.actions.openCapture();
        break;
      case '/':
        this.router.navigate(['/notes/search']);
        break;
      case '?':
        this.actions.openShortcuts();
        break;
      case 'g':
        this.router.navigate(['/notes']);
        break;
      default:
        return;
    }
    event.preventDefault();
  }

  /** Alt-based shortcuts use `code` since Alt changes `key` on macOS. */
  private onAltShortcut(code: string): boolean {
    switch (code) {
      case 'KeyN':
        this.actions.create('PAGE');
        return true;
      case 'KeyC':
        this.actions.openCapture();
        return true;
      case 'KeyS':
        this.actions.createScratch();
        return true;
      case 'KeyH':
        this.router.navigate(['/notes']);
        return true;
      default:
        return false;
    }
  }
}
