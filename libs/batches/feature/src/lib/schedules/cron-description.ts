import { TranslocoService } from '@vuestra/core/i18n';
import { describeCron } from './cron';

/**
 * An expression of a preset in words, e.g. "Every Friday at 17:30";
 * `null` for any other expression, which is shown as it is.
 */
export function describeCronIn(
  transloco: TranslocoService,
  cron: string,
  lang: string
): string | null {
  const description = describeCron(cron, lang);
  return description
    ? transloco.translate(
        `batches.sec-schedule-form.descriptions.${description.preset}`,
        description.params,
        lang
      )
    : null;
}
