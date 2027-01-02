import { DestroyRef, inject, Renderer2 } from '@angular/core';
import { Dialog } from '../dialog';

/**
 * Calls `close` on Escape, unless a menu, tooltip or dialog handles the key.
 * For a docked side panel, which stays open beside the page. Call in an
 * injection context.
 */
export function onSidePanelEscape(close: () => void) {
  const dialog = inject(Dialog);
  const renderer = inject(Renderer2);
  const destroyRef = inject(DestroyRef);

  // after the document, where the open pickers and the editor listen
  destroyRef.onDestroy(
    renderer.listen('window', 'keydown', (event: KeyboardEvent) => {
      if (
        event.key !== 'Escape' ||
        event.defaultPrevented ||
        dialog.openDialogs.length > 0
      ) {
        return;
      }
      event.preventDefault();
      close();
    })
  );

  // The trigger of a closed menu stops Escape as well, e.g. after a priority
  // was picked. It gets caught on its way down and sent to all others.
  destroyRef.onDestroy(
    renderer.listen(
      'window',
      'keydown',
      (event: KeyboardEvent) => {
        if (event.key === 'Escape' && isClosedMenuTrigger(event.target)) {
          document.body.dispatchEvent(
            new KeyboardEvent('keydown', { key: 'Escape', bubbles: true })
          );
        }
      },
      { capture: true }
    )
  );
}

function isClosedMenuTrigger(target: EventTarget | null): boolean {
  return (
    target instanceof Element &&
    target.matches('[aria-haspopup="true"]:not([aria-expanded="true"])')
  );
}
