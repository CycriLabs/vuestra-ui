export {
  TranslocoDatePipe,
  TranslocoLocaleService,
  type DateFormatOptions,
  type NumberFormatOptions,
} from '@jsverse/transloco-locale';
export {
  TranslocoCurrencyPipe,
  TranslocoDecimalPipe,
  TranslocoPercentPipe,
} from './number-pipes';
export { DurationPipe, formatDuration } from './duration';
export { injectLocale } from './inject-locale';
export { provideL10n } from './providers';
export { formatTimeAgo, TimeAgoPipe } from './time-ago';
