import { computed, inject, Signal } from '@angular/core';
import { toSignal } from '@angular/core/rxjs-interop';
import { TranslocoService } from '@vuestra/core/i18n';

export function getRandomHexColor() {
  // Generate a random number between 0 and 16777215 (0xFFFFFF in decimal)
  const randomColor = Math.floor(Math.random() * 16777216);

  // Convert to hexadecimal and pad with zeros if necessary
  return '#' + randomColor.toString(16).padStart(6, '0');
}

/**
 * Select options of the values, labeled with the translations below `key`
 * (e.g. `finances.transaction-kinds`). Uses the full key, so it also works in
 * dialogs that are opened without the translation scope of the page.
 */
export function injectTranslatedOptions<T extends string>(
  values: readonly T[],
  key: string
): Signal<{ value: T; label: string }[]> {
  const transloco = inject(TranslocoService);
  const lang = toSignal(transloco.langChanges$, {
    initialValue: transloco.getActiveLang(),
  });
  return computed(() => {
    lang();
    return values.map(value => ({
      value,
      label: transloco.translate(`${key}.${value}`),
    }));
  });
}
