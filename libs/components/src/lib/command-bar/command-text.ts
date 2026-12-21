import { inject, Pipe, PipeTransform } from '@angular/core';
import { TranslocoService } from '@vuestra/core/i18n';

/**
 * Translates the text if it is a translation key of the active language, and
 * returns it as it is otherwise, e.g. the title of a project. Texts of command
 * items can be either.
 */
export function translateCommandText(
  transloco: TranslocoService,
  text: string,
  params?: Record<string, unknown>
): string {
  const translation = transloco.getTranslation(transloco.getActiveLang());
  return translation?.[text] === undefined
    ? text
    : transloco.translate(text, params);
}

/** {@link translateCommandText} in a template; follows the active language. */
@Pipe({ name: 'vxCommandText', pure: false })
export class CommandTextPipe implements PipeTransform {
  private readonly transloco = inject(TranslocoService);

  transform(text: string, params?: Record<string, unknown>): string {
    return translateCommandText(this.transloco, text, params);
  }
}
