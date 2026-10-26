import { Component, signal } from '@angular/core';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideL10n } from '@eam-js/core/l10n';
import { TranslocoTestingModule } from '@jsverse/transloco';
import { ChartCenter } from './chart-center';
import { ChartConfig, mergeWithDefault } from './chart-config';
import {
  ChartCategory,
  ChartCategoryClick,
  ChartData,
  ChartValueFormatter,
} from './chart-data';
import { ChartComponent } from './chart.component';

@Component({
  imports: [ChartComponent],
  template: `
    <vc-chart
      [categories]="categories()"
      [config]="config()"
      [data]="data()"
      [height]="200"
      [tooltipFormatter]="formatter()"
      [width]="400"
      (categoryClick)="clicked.push($event)"
    />
  `,
})
class TestHost {
  readonly config = signal<ChartConfig>({ type: 'line' });
  readonly data = signal<ChartData[]>([]);
  readonly categories = signal<ChartCategory[]>([]);
  readonly formatter = signal<ChartValueFormatter | undefined>(undefined);
  readonly clicked: ChartCategoryClick[] = [];
}

@Component({
  imports: [ChartComponent, ChartCenter],
  template: `
    <vc-chart
      [config]="{ type: 'donut' }"
      [data]="data"
      [height]="100"
      [width]="200"
    >
      <span vcChartCenter>Left to spend</span>
    </vc-chart>
  `,
})
class CenterHost {
  readonly data: ChartData[] = [{ data: [{ x: 1, y: 20 }] }];
}

const DAY = 24 * 60 * 60 * 1000;
const START = new Date(2026, 0, 1).getTime();

describe('ChartComponent', () => {
  let fixture: ComponentFixture<TestHost>;

  beforeEach(async () => {
    TestBed.configureTestingModule({
      imports: [TranslocoTestingModule.forRoot({ langs: {} })],
      providers: [provideL10n({ langToLocaleMapping: { en: 'en-US' } })],
    });
    fixture = TestBed.createComponent(TestHost);
    await fixture.whenStable();
  });

  const render = async (data: ChartData[], config?: ChartConfig) => {
    fixture.componentInstance.data.set(data);
    if (config) {
      fixture.componentInstance.config.set(config);
    }
    await fixture.whenStable();
    return fixture.nativeElement as HTMLElement;
  };

  const svg = () =>
    (fixture.nativeElement as HTMLElement).querySelector('svg') as SVGElement;

  const mouse = (type: string, x: number, y: number) => {
    svg().getBoundingClientRect = () => new DOMRect(0, 0, 400, 200);
    svg().dispatchEvent(
      new MouseEvent(type, { clientX: x, clientY: y, bubbles: true })
    );
  };

  it('renders without data', async () => {
    const element = await render([]);
    expect(element.querySelectorAll('path')).toHaveLength(0);
  });

  it('renders a single data point', async () => {
    const element = await render([{ data: [{ x: START, y: 5 }] }]);
    expect(element.querySelectorAll('circle')).toHaveLength(1);
  });

  it('renders one line per series in its color', async () => {
    const element = await render([
      {
        color: '#111111',
        data: [
          { x: START, y: 1 },
          { x: START + DAY, y: 2 },
        ],
      },
      {
        color: '#222222',
        data: [
          { x: START, y: 3 },
          { x: START + DAY, y: 4 },
        ],
      },
    ]);
    const strokes = [...element.querySelectorAll('path')].map(path =>
      path.getAttribute('stroke')
    );
    expect(strokes).toEqual(['#111111', '#222222']);
  });

  it('shows the values of all series at the hovered x value', async () => {
    await render([
      {
        label: 'A',
        data: [
          { x: START, y: 1 },
          { x: START + DAY, y: 2 },
        ],
      },
      {
        label: 'B',
        data: [
          { x: START, y: 3 },
          { x: START + DAY, y: 4 },
        ],
      },
    ]);
    mouse('mousemove', 375, 100);
    await fixture.whenStable();

    const tooltip = (fixture.nativeElement as HTMLElement).querySelector(
      '[role="tooltip"]'
    );
    expect(tooltip?.textContent).toMatch(/A\s*2/);
    expect(tooltip?.textContent).toMatch(/B\s*4/);
  });

  it('interrupts lines at null values', async () => {
    const element = await render([
      {
        data: [
          { x: START, y: 1 },
          { x: START + DAY, y: null },
          { x: START + 2 * DAY, y: 2 },
          { x: START + 3 * DAY, y: 3 },
        ],
      },
    ]);
    expect(element.querySelectorAll('circle')).toHaveLength(3);
    expect(element.querySelector('path')?.getAttribute('d')).toMatch(
      /^M [\d.]+ [\d.]+ M [\d.]+ [\d.]+ L [\d.]+ [\d.]+$/
    );
  });

  it('does not show a tooltip for donut charts', async () => {
    await render(
      [
        {
          data: [
            { x: 1, y: 20 },
            { x: 2, y: 30 },
          ],
        },
      ],
      {
        type: 'donut',
      }
    );
    mouse('mousemove', 200, 100);
    await fixture.whenStable();

    expect(
      (fixture.nativeElement as HTMLElement).querySelector('[role="tooltip"]')
    ).toBeNull();
  });

  it('shows the total and the center label in donut charts', async () => {
    const element = await render(
      [
        {
          data: [
            { x: 1, y: 20, color: 'var(--vx-muted)' },
            { x: 2, y: 30 },
          ],
        },
      ],
      { type: 'donut', centerLabel: 'Total' }
    );

    expect(element.querySelector('svg text')?.textContent).toMatch(
      /50\s+Total/
    );
    expect(element.querySelector('.center')).toBeNull();
    const segments = element.querySelectorAll<SVGPathElement>('.donut-segment');
    expect(segments).toHaveLength(2);
    expect(segments[0].style.fill).toBe('var(--vx-muted)');
  });

  it('shows a muted ring for donut charts without values', async () => {
    const element = await render([{ data: [{ x: 1, y: 0 }] }], {
      type: 'donut',
    });

    expect(element.querySelectorAll('.donut-segment')).toHaveLength(0);
    expect(element.querySelectorAll('path.unavailable')).toHaveLength(1);
  });

  it('renders pie slices from the center without a total', async () => {
    const element = await render(
      [
        {
          data: [
            { x: 1, y: 20 },
            { x: 2, y: 30 },
          ],
        },
      ],
      { type: 'pie', centerLabel: 'Total' }
    );

    const segments = element.querySelectorAll('.donut-segment');
    expect(segments).toHaveLength(2);
    // Plot of 360 x 160 centered at (200, 100)
    expect(segments[0].getAttribute('d')).toMatch(/^M 200 100 L /);
    expect(element.querySelector('svg text')).toBeNull();
  });

  it('renders a single pie value as a full disc', async () => {
    const element = await render([{ data: [{ x: 1, y: 20 }] }], {
      type: 'pie',
    });

    const path = element.querySelector('.donut-segment')?.getAttribute('d');
    expect(path).toMatch(
      /^M 200 20 A 80 80 0 0 1 200 180 A 80 80 0 0 1 200 20 Z$/
    );
  });

  it('shows a muted disc for pie charts without values', async () => {
    const element = await render([{ data: [] }], { type: 'pie' });

    expect(element.querySelectorAll('.donut-segment')).toHaveLength(0);
    expect(element.querySelectorAll('path.unavailable')).toHaveLength(1);
  });

  it('resets the zoom to the initial domain', async () => {
    const element = await render([
      {
        data: [
          { x: START, y: 50 },
          { x: START + 10 * DAY, y: 150 },
        ],
      },
    ]);
    const ticks = () =>
      [...element.querySelectorAll('text')].map(text => text.textContent);
    const initial = ticks();

    mouse('mousedown', 100, 50);
    mouse('mousemove', 200, 150);
    mouse('mouseup', 200, 150);
    await fixture.whenStable();
    expect(ticks()).not.toEqual(initial);

    mouse('mousedown', 200, 150);
    mouse('mouseup', 100, 50);
    await fixture.whenStable();
    expect(ticks()).toEqual(initial);
  });
});

describe('ChartComponent with bars', () => {
  let fixture: ComponentFixture<TestHost>;

  // Four categories of 90px each between the default padding of 20px
  const categories: ChartCategory[] = [
    { label: 'Jan' },
    { label: 'Feb' },
    { label: 'Mar', unavailable: true },
    { label: 'Apr' },
  ];
  const data: ChartData[] = [
    {
      label: 'Actual',
      color: '#111111',
      data: [
        { x: 0, y: 10 },
        { x: 1, y: 20 },
        { x: 3, y: null },
      ],
    },
    {
      label: 'Forecast',
      color: '#222222',
      fill: 'hatched',
      data: [
        { x: 1, y: 5 },
        { x: 3, y: 30 },
      ],
    },
  ];

  beforeEach(async () => {
    TestBed.configureTestingModule({
      imports: [TranslocoTestingModule.forRoot({ langs: {} })],
      providers: [provideL10n({ langToLocaleMapping: { en: 'en-US' } })],
    });
    fixture = TestBed.createComponent(TestHost);
    fixture.componentInstance.categories.set(categories);
    fixture.componentInstance.data.set(data);
    fixture.componentInstance.config.set({
      type: 'bar',
      unavailableLabel: 'No data',
    });
    await fixture.whenStable();
  });

  const element = () => fixture.nativeElement as HTMLElement;
  const bars = () =>
    [...element().querySelectorAll('g[clip-path] rect')].map(rect =>
      rect.getAttribute('fill')
    );
  const mouse = async (type: string, x: number, y = 100) => {
    const svg = element().querySelector('svg') as SVGElement;
    svg.getBoundingClientRect = () => new DOMRect(0, 0, 400, 200);
    svg.dispatchEvent(
      new MouseEvent(type, { clientX: x, clientY: y, bubbles: true })
    );
    await fixture.whenStable();
  };
  const tooltip = () => element().querySelector('[role="tooltip"]');

  it('stacks the series and skips null values', () => {
    const hatch = element().querySelector('pattern')?.id;
    expect(bars()).toEqual([
      '#111111',
      '#111111',
      `url(#${hatch})`,
      `url(#${hatch})`,
    ]);
  });

  it('starts the y axis at zero if all bars are zero', async () => {
    fixture.componentInstance.data.set([
      { label: 'Actual', data: [0, 1, 2, 3].map(x => ({ x, y: 0 })) },
    ]);
    await fixture.whenStable();
    const ticks = [...element().querySelectorAll('text')]
      .map(text => text.textContent?.trim())
      .filter(text => text && !/[A-Za-z]/.test(text));
    expect(ticks).toContain('0');
    expect(ticks.some(tick => tick?.startsWith('-'))).toBe(false);
  });

  it('labels the categories on the x axis', () => {
    const labels = [...element().querySelectorAll('text')].map(text =>
      text.textContent?.trim()
    );
    expect(labels).toEqual(expect.arrayContaining(['Jan', 'Feb', 'Apr']));
  });

  it('shows unavailable categories with a label instead of a bar', () => {
    expect(element().querySelectorAll('rect.unavailable')).toHaveLength(1);
    expect(element().querySelector('.unavailable-label')?.textContent).toBe(
      ' No data '
    );
  });

  it('shows the values of all series in the hovered category', async () => {
    await mouse('mousemove', 150);
    expect(tooltip()?.textContent).toMatch(/Feb/);
    expect(tooltip()?.textContent).toMatch(/Actual\s*20/);
    expect(tooltip()?.textContent).toMatch(/Forecast\s*5/);
  });

  it('shows the sum of the values in the tooltip', async () => {
    fixture.componentInstance.config.set({
      type: 'bar',
      tooltipTotalLabel: 'Total',
    });
    await mouse('mousemove', 150);
    expect(tooltip()?.querySelector('.total')?.textContent).toMatch(
      /Total\s*25/
    );
  });

  it('shows no sum in the tooltip by default', async () => {
    await mouse('mousemove', 150);
    expect(tooltip()?.querySelector('.total')).toBeNull();
  });

  it('shows the unavailable label in the tooltip', async () => {
    await mouse('mousemove', 240);
    expect(tooltip()?.textContent).toMatch(/Mar\s*No data/);
  });

  it('formats the tooltip values with the formatter', async () => {
    fixture.componentInstance.formatter.set(
      (value, series) => `${series.label}: ${value} €`
    );
    await mouse('mousemove', 330);
    expect(tooltip()?.textContent).toMatch(/Forecast: 30 €/);
    expect(tooltip()?.textContent).not.toMatch(/Actual/);
  });

  it('emits the clicked category', async () => {
    await mouse('click', 60);
    await mouse('click', 240);
    await mouse('click', 390);
    expect(fixture.componentInstance.clicked).toEqual([
      { index: 0, category: categories[0] },
      { index: 2, category: categories[2] },
    ]);
  });

  it('moves through the categories with the keyboard', async () => {
    const svg = element().querySelector('svg') as SVGElement;
    const key = async (key: string) => {
      svg.dispatchEvent(new KeyboardEvent('keydown', { key, bubbles: true }));
      await fixture.whenStable();
    };
    expect(svg.getAttribute('tabindex')).toBe('0');

    await key('ArrowRight');
    expect(tooltip()?.textContent).toMatch(/Jan/);
    await key('ArrowRight');
    await key('Enter');
    expect(tooltip()?.textContent).toMatch(/Feb/);
    await key('End');
    await key('ArrowRight');
    await key(' ');
    expect(tooltip()?.textContent).toMatch(/Apr/);
    expect(fixture.componentInstance.clicked).toEqual([
      { index: 1, category: categories[1] },
      { index: 3, category: categories[3] },
    ]);

    svg.dispatchEvent(new FocusEvent('blur'));
    await fixture.whenStable();
    expect(tooltip()).toBeNull();
  });
});

describe('ChartComponent donut center', () => {
  it('replaces the total with the projected content', async () => {
    TestBed.configureTestingModule({
      imports: [TranslocoTestingModule.forRoot({ langs: {} })],
      providers: [provideL10n({ langToLocaleMapping: { en: 'en-US' } })],
    });
    const fixture = TestBed.createComponent(CenterHost);
    await fixture.whenStable();
    const element = fixture.nativeElement as HTMLElement;

    expect(element.querySelector('svg text')).toBeNull();
    const center = element.querySelector<HTMLElement>('.center');
    expect(center?.textContent?.trim()).toBe('Left to spend');
    // Default padding of 20, so the plot is 160 x 60 and the hole has a radius of 24
    expect(center?.style.left).toBe('76px');
    expect(center?.style.top).toBe('26px');
    expect(center?.style.width).toBe('48px');
  });
});

describe('mergeWithDefault', () => {
  it('disables axes and interaction for donut charts', () => {
    const config = mergeWithDefault({ type: 'donut' });
    expect(config.enableXAxis).toBe(false);
    expect(config.enableZoom).toBe(false);
    expect(config.enableBackground).toBe(true);
  });

  it('disables axes and interaction for pie charts', () => {
    const config = mergeWithDefault({ type: 'pie' });
    expect(config.enableYAxis).toBe(false);
    expect(config.enableCrosshair).toBe(false);
  });

  it('keeps explicit options and merges the padding', () => {
    const config = mergeWithDefault({
      type: 'donut',
      enableXAxis: true,
      padding: { top: 1, right: 2, bottom: 3, left: 4 },
    });
    expect(config.enableXAxis).toBe(true);
    expect(config.padding).toEqual({ top: 1, right: 2, bottom: 3, left: 4 });
  });
});
