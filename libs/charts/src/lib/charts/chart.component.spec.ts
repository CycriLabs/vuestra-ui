import { Component, signal } from '@angular/core';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideL10n } from '@eam-js/core/l10n';
import { TranslocoTestingModule } from '@jsverse/transloco';
import { ChartConfig, mergeWithDefault } from './chart-config';
import { ChartData } from './chart-data';
import { ChartComponent } from './chart.component';

@Component({
  imports: [ChartComponent],
  template: `
    <eamc-chart
      [config]="config()"
      [data]="data()"
      [height]="200"
      [width]="400"
    />
  `,
})
class TestHost {
  readonly config = signal<ChartConfig>({ type: 'line' });
  readonly data = signal<ChartData[]>([]);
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

describe('mergeWithDefault', () => {
  it('disables axes and interaction for donut charts', () => {
    const config = mergeWithDefault({ type: 'donut' });
    expect(config.enableXAxis).toBe(false);
    expect(config.enableZoom).toBe(false);
    expect(config.enableBackground).toBe(true);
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
