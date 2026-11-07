import {
  DAYS_OF_WEEK,
  DayOfWeek,
  DeskBookingFrequency,
  DeskBookingOccurrenceDto,
  DeskBookingRecurrenceDto,
  DeskBookingSlot,
} from '@vuestra/persons/api';
import { addDays, addWeeks, getISODay, parseISO, startOfDay } from 'date-fns';
import { isoDate } from './desk-booking-model';

/** The input of the series dialog. */
export interface SeriesModel {
  slot: DeskBookingSlot;
  frequency: DeskBookingFrequency;
  interval: number;
  weekdays: DayOfWeek[];
  endDate: Date | null;
}

/** Weeks a new series lasts unless the horizon ends earlier. */
const DEFAULT_WEEKS = 4;
export const MAX_INTERVAL = 52;

/** The weekday of an ISO date. */
export function dayOfWeek(date: string): DayOfWeek {
  return DAYS_OF_WEEK[getISODay(parseISO(date)) - 1];
}

/** The last date a series may reach: today plus the series horizon. */
export function lastSeriesDate(horizonDays: number): Date {
  return addDays(startOfDay(new Date()), horizonDays);
}

/** Weekly on the weekday of the start date, for four weeks within the horizon. */
export function initialSeries(
  startDate: string,
  slot: DeskBookingSlot,
  horizonDays: number
): SeriesModel {
  const end = addWeeks(parseISO(startDate), DEFAULT_WEEKS);
  const last = lastSeriesDate(horizonDays);
  return {
    slot,
    frequency: 'WEEKLY',
    interval: 1,
    weekdays: [dayOfWeek(startDate)],
    endDate: end > last ? last : end,
  };
}

/** The recurrence to preview and book, or null while the end date is missing. */
export function toRecurrence(
  model: SeriesModel,
  deskId: string,
  startDate: string,
  personId?: string | null
): DeskBookingRecurrenceDto | null {
  if (!model.endDate) {
    return null;
  }
  return {
    deskId,
    slot: model.slot,
    startDate,
    endDate: isoDate(model.endDate),
    frequency: model.frequency,
    interval: model.interval,
    ...(model.frequency === 'WEEKLY'
      ? // in week order, as the backend lists them
        { weekdays: DAYS_OF_WEEK.filter(day => model.weekdays.includes(day)) }
      : {}),
    ...(personId ? { personId } : {}),
  };
}

export function isBookable(occurrence: DeskBookingOccurrenceDto): boolean {
  return !occurrence.violations?.length;
}
