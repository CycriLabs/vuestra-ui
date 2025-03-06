import {
  computed,
  DestroyRef,
  ElementRef,
  inject,
  Injectable,
  linkedSignal,
  signal,
  Signal,
} from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { fromEvent } from 'rxjs';
import { ChartConfig } from './chart-config';
import { ChartData, ScaledDataPoint } from './chart-data';

@Injectable()
export class ChartService {
  #destroyRef = inject(DestroyRef);

  svgChart!: Signal<ElementRef<SVGElement>>;
  data!: Signal<ChartData[]>;
  config!: Signal<Required<ChartConfig>>;
  width!: Signal<number>;
  height!: Signal<number>;

  chartWidth = computed(
    () =>
      this.width() - this.config().padding.left - this.config().padding.right
  );
  chartHeight = computed(
    () =>
      this.height() - this.config().padding.top - this.config().padding.bottom
  );

  chartData = computed(() => (this.data() || [{ data: [] }])[0].data);

  xValues = computed(() => this.chartData().map(d => d.x));
  yValues = computed(() => this.chartData().map(d => d.y));

  // TODO: better default values needed
  xDomain = linkedSignal({
    source: this.xValues,
    computation: () => ({
      min: Math.min(...this.xValues()),
      max: Math.max(...this.xValues()),
    }),
  });
  yDomain = linkedSignal({
    source: this.yValues,
    computation: () => ({
      min: Math.min(...this.yValues(), 0),
      max: Math.max(...this.yValues(), 100),
    }),
  });

  scale = computed(() => ({
    xScale: (x: number): number =>
      this.config().padding.left +
      ((x - this.xDomain().min) / (this.xDomain().max - this.xDomain().min)) *
        this.chartWidth(),
    yScale: (y: number): number =>
      this.height() -
      this.config().padding.bottom -
      ((y - this.yDomain().min) / (this.yDomain().max - this.yDomain().min)) *
        this.chartHeight(),
    inverseScaleX: (x: number): number =>
      this.xDomain().min +
      ((x - this.config().padding.right) /
        (this.width() - 2 * this.config().padding.right)) *
        (this.xDomain().max - this.xDomain().min),
    inverseScaleY: (y: number): number =>
      this.yDomain().min +
      ((this.height() - this.config().padding.top - y) /
        (this.height() - 2 * this.config().padding.top)) *
        (this.yDomain().max - this.yDomain().min),
  }));

  xAxisTicks = computed(() => {
    const xAxisTicks = [];
    const xRange = this.xDomain().max - this.xDomain().min;
    const xStep = Math.ceil(xRange / 10);
    for (
      let i = Math.ceil(this.xDomain().min);
      i <= this.xDomain().max;
      i += xStep
    ) {
      xAxisTicks.push({
        text: i,
        x: this.scale().xScale(i),
        y: this.height() - this.config().padding.bottom + 20,
        id: i,
      });
    }
    return xAxisTicks;
  });
  yAxisTicks = computed(() => {
    const yAxisTicks = [];
    const yRange = this.yDomain().max - this.yDomain().min;
    const yStep = Math.ceil(yRange / 10);
    for (
      let i = Math.ceil(this.yDomain().min);
      i <= this.yDomain().max;
      i += yStep
    ) {
      yAxisTicks.push({
        text: i,
        x: this.config().padding.left - 5,
        y: this.scale().yScale(i),
        id: i,
      });
    }
    return yAxisTicks;
  });
  scaledPoints = computed<ScaledDataPoint[]>(() =>
    this.chartData().map(point => ({
      x: this.scale().xScale(point.x),
      y: this.scale().yScale(point.y),
      origin: point,
    }))
  );

  mouseEnter = signal<MouseEvent | null>(null);
  mouseDown = signal<MouseEvent | null>(null);
  mouseMove = signal<MouseEvent | null>(null);
  mouseUp = signal<MouseEvent | null>(null);
  mouseLeave = signal<MouseEvent | null>(null);

  mousePosition = computed(() =>
    this.#calculateMouseSvgCoordinates(this.mouseMove())
  );
  isMouseOverChart = computed(() => {
    const { x, y } = this.mousePosition();
    const padding = this.config().padding;
    if (
      x < padding.left ||
      x > this.width() - padding.right ||
      y < padding.top ||
      y > this.height() - padding.bottom
    ) {
      return false;
    }
    return true;
  });

  initialize(
    svgChart: Signal<ElementRef<SVGElement>>,
    config: Signal<ChartConfig>,
    width: Signal<number>,
    height: Signal<number>,
    data: Signal<ChartData[]>
  ) {
    this.svgChart = svgChart;
    this.config = config as Signal<Required<ChartConfig>>;
    this.width = width;
    this.height = height;
    this.data = data;

    this.#setupEventListeners();
  }

  #setupEventListeners() {
    const element = this.svgChart().nativeElement;
    if (!element) {
      return;
    }

    fromEvent<MouseEvent>(element, 'mouseenter')
      .pipe(takeUntilDestroyed(this.#destroyRef))
      .subscribe(event => this.mouseEnter.set(event));
    fromEvent<MouseEvent>(element, 'mousedown')
      .pipe(takeUntilDestroyed(this.#destroyRef))
      .subscribe(event => this.mouseDown.set(event));
    fromEvent<MouseEvent>(element, 'mousemove')
      .pipe(takeUntilDestroyed(this.#destroyRef))
      .subscribe(event => this.mouseMove.set(event));
    fromEvent<MouseEvent>(element, 'mouseup')
      .pipe(takeUntilDestroyed(this.#destroyRef))
      .subscribe(event => this.mouseUp.set(event));
    fromEvent<MouseEvent>(element, 'mouseleave')
      .pipe(takeUntilDestroyed(this.#destroyRef))
      .subscribe(event => this.mouseLeave.set(event));
  }

  /**
   * Calculate x & y coordinates of the mouse pointer relative to the SVG element.
   *
   * @param event mouse event
   * @returns x & y coordinates of the mouse pointer relative to the SVG element
   */
  #calculateMouseSvgCoordinates(event: MouseEvent | null): {
    x: number;
    y: number;
  } {
    if (!event) {
      return { x: 0, y: 0 };
    }

    const svgRect = this.svgChart().nativeElement.getBoundingClientRect();
    return {
      x: event.clientX - svgRect.left,
      y: event.clientY - svgRect.top,
    };
  }
}
