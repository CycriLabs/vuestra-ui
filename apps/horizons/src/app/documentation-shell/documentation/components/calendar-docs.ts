import { Component, computed, signal } from '@angular/core';
import { Calendar, CalendarDay, isoDate } from '@vuestra/components/calendar';
import { RadioGroupImports } from '@vuestra/components/radio-group';
import { Tag, TagVariant } from '@vuestra/components/tag';
import { DemoComponents } from '../../../../components/demo-components';

interface DemoEvent {
  title: string;
  variant: TagVariant;
}

/** Days of the current month with demo events, relative to its first day. */
const DEMO_EVENTS: [number, DemoEvent][] = [
  [2, { title: 'Team meeting', variant: 'info' }],
  [8, { title: 'Release', variant: 'success' }],
  [8, { title: 'Retro', variant: 'default' }],
  [14, { title: 'Deadline', variant: 'error' }],
  [21, { title: 'Workshop', variant: 'warning' }],
  [35, { title: 'Next month', variant: 'primary' }],
];

@Component({
  imports: [Calendar, CalendarDay, DemoComponents, RadioGroupImports, Tag],
  template: `
    <demo-container>
      <demo-title>Calendar Component</demo-title>
      <demo-description>
        The <code>vx-calendar</code> component shows a month as a grid with a
        row per week. The week starts with the first weekday of the locale; the
        header navigates to the previous, next and current month. Today and the
        days outside the month are highlighted, and a
        <code>*vxCalendarDay</code> template renders the content of each day.
      </demo-description>

      <demo-section id="basic-usage" title="Basic Usage">
        <vx-calendar [(month)]="month" />
        <p class="text-muted-foreground mt-2 text-xs">
          Shown month: {{ month().toDateString() }}
        </p>
      </demo-section>

      <demo-section id="day-content" title="Day Content and Selection">
        <p>
          The template gets the day as <code>Date</code> and its ISO date,
          whether it belongs to the month, is today or is selected. Clicking a
          day emits <code>daySelect</code>.
        </p>
        <vx-calendar
          [(month)]="eventsMonth"
          [(selected)]="selected"
          (daySelect)="lastSelected.set($event)"
        >
          <div
            *vxCalendarDay="let day; date as date"
            class="flex flex-col gap-1"
          >
            @for (event of events()[date]; track $index) {
              <vx-tag class="truncate" [variant]="event.variant">
                {{ event.title }}
              </vx-tag>
            }
          </div>
        </vx-calendar>
        <p class="text-muted-foreground mt-2 text-xs">
          Selected: {{ lastSelected()?.toDateString() ?? 'none' }}
        </p>
      </demo-section>

      <demo-section id="locale" title="Locale">
        <p>
          The names and the first weekday follow the app locale or the
          <code>locale</code> input; <code>firstDayOfWeek</code> overrides the
          first weekday.
        </p>
        <vx-radio-group
          class="mb-3"
          orientation="horizontal"
          [(value)]="locale"
        >
          @for (option of locales; track option) {
            <vx-radio-button [value]="option">{{ option }}</vx-radio-button>
          }
        </vx-radio-group>
        <vx-calendar [locale]="locale()" />
      </demo-section>

      <api-docs>
        <ul>
          <li>
            <code>month</code>: model&lt;Date&gt; - A day of the shown month;
            the current month by default
          </li>
          <li>
            <code>selected</code>: model&lt;Date | null&gt; - The highlighted
            day
          </li>
          <li>
            <code>locale</code>: string | null - Locale of the names and the
            first weekday; the app locale by default
          </li>
          <li>
            <code>firstDayOfWeek</code>: number | null - 1 (Monday) to 7
            (Sunday); from the locale by default
          </li>
          <li><code>today</code>: Date | null - Overrides the current day</li>
          <li>
            <code>previousLabel</code>, <code>nextLabel</code>,
            <code>todayLabel</code>: string - Labels of the navigation
          </li>
          <li>
            <code>daySelect</code>: output&lt;Date&gt; - A day was clicked
          </li>
          <li>
            <code>*vxCalendarDay</code> - Template of the content of a day with
            the context <code>$implicit</code> (Date), <code>date</code> (ISO
            date), <code>inMonth</code>, <code>today</code> and
            <code>selected</code>
          </li>
        </ul>
      </api-docs>
    </demo-container>
  `,
})
export class CalendarDocs {
  protected readonly month = signal(new Date());
  protected readonly eventsMonth = signal(new Date());
  protected readonly selected = signal<Date | null>(null);
  protected readonly lastSelected = signal<Date | null>(null);
  protected readonly locales = ['en-US', 'en-GB', 'de-DE', 'ar-EG'];
  protected readonly locale = signal('de-DE');

  protected readonly events = computed(() => {
    const today = new Date();
    const events: Record<string, DemoEvent[]> = {};
    for (const [offset, event] of DEMO_EVENTS) {
      const date = isoDate(
        new Date(today.getFullYear(), today.getMonth(), offset)
      );
      (events[date] ??= []).push(event);
    }
    return events;
  });
}
