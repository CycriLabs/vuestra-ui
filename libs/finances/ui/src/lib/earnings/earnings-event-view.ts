import { EarningsEventDto } from '@vuestra/finances/api';

/** An earnings event with its amounts formatted; `null` if unavailable. */
export interface EarningsEventView {
  event: EarningsEventDto;
  fiscalPeriodEnd: Date | null;
  estimatedEps: string | null;
  reportedEps: string | null;
  surprise: string | null;
  surprisePercent: string | null;
  /** Sign of the surprise to colour it. */
  surpriseSign: number;
  estimatedRevenue: string | null;
  reportedRevenue: string | null;
  hasRevenue: boolean;
}

/** Local date of an ISO 8601 date, e.g. `2026-10-26`. */
export function localDate(isoDate: string): Date {
  const [year, month, day] = isoDate.slice(0, 10).split('-').map(Number);
  return new Date(year, month - 1, day);
}

/** Formats the amounts of an earnings event for the locale. */
export function earningsEventView(
  event: EarningsEventDto,
  locale: string
): EarningsEventView {
  const currency = event.currency ?? null;
  const eps = (value: number, signed = false) =>
    new Intl.NumberFormat(locale, {
      ...(currency ? { style: 'currency', currency } : {}),
      minimumFractionDigits: 2,
      maximumFractionDigits: 4,
      signDisplay: signed ? 'exceptZero' : 'auto',
    }).format(value);
  const revenue = (value: number) =>
    new Intl.NumberFormat(locale, {
      ...(currency ? { style: 'currency', currency } : {}),
      notation: 'compact',
      maximumFractionDigits: 2,
    }).format(value);
  const surprise = event.surprise ?? null;
  const surprisePercent = event.surprisePercent ?? null;
  const estimatedRevenue = event.estimatedRevenue ?? null;
  const reportedRevenue = event.reportedRevenue ?? null;

  return {
    event,
    fiscalPeriodEnd: event.fiscalPeriodEnd
      ? localDate(event.fiscalPeriodEnd)
      : null,
    estimatedEps: event.estimatedEps == null ? null : eps(event.estimatedEps),
    reportedEps: event.reportedEps == null ? null : eps(event.reportedEps),
    surprise: surprise === null ? null : eps(surprise, true),
    surprisePercent:
      surprisePercent === null
        ? null
        : new Intl.NumberFormat(locale, {
            style: 'percent',
            maximumFractionDigits: 2,
            signDisplay: 'exceptZero',
          }).format(surprisePercent / 100),
    surpriseSign: Math.sign(surprise ?? surprisePercent ?? 0),
    estimatedRevenue:
      estimatedRevenue === null ? null : revenue(estimatedRevenue),
    reportedRevenue: reportedRevenue === null ? null : revenue(reportedRevenue),
    hasRevenue: estimatedRevenue !== null || reportedRevenue !== null,
  };
}
