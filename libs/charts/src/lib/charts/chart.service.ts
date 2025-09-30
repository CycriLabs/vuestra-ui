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

const colors = [
  '#2196F3',
  '#4CAF50',
  '#FF9800',
  '#F44336',
  '#9C27B0',
  '#00BCD4',
  '#8BC34A',
  '#FFC107',
  '#E91E63',
  '#3F51B5',
];
function getDefaultColor(index: number): string {
  return colors[index % colors.length];
}

@Injectable()
export class ChartService {
  private readonly destroyRef = inject(DestroyRef);

  // eslint-disable-next-line @angular-eslint/prefer-signals
  svgChart!: Signal<ElementRef<SVGElement>>;
  // eslint-disable-next-line @angular-eslint/prefer-signals
  data!: Signal<ChartData[]>;
  // eslint-disable-next-line @angular-eslint/prefer-signals
  config!: Signal<Required<ChartConfig>>;
  // eslint-disable-next-line @angular-eslint/prefer-signals
  width!: Signal<number>;
  // eslint-disable-next-line @angular-eslint/prefer-signals
  height!: Signal<number>;

  readonly chartWidth = computed(
    () =>
      this.width() - this.config().padding.left - this.config().padding.right
  );
  readonly chartHeight = computed(
    () =>
      this.height() - this.config().padding.top - this.config().padding.bottom
  );

  readonly chartData = computed(() => (this.data() || [{ data: [] }])[0].data);

  readonly xValues = computed(() => this.chartData().map(d => d.x));
  readonly yValues = computed(() => this.chartData().map(d => d.y));

  // TODO: better default values needed
  readonly xDomain = linkedSignal({
    source: this.xValues,
    computation: () => ({
      min: Math.min(...this.xValues()),
      max: Math.max(...this.xValues()),
    }),
  });
  readonly yDomain = linkedSignal({
    source: this.yValues,
    computation: () => ({
      min: Math.min(...this.yValues(), 0),
      max: Math.max(...this.yValues(), 100),
    }),
  });

  readonly scale = computed(() => ({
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

  readonly xAxisTicks = computed(() => {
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
  readonly yAxisTicks = computed(() => {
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
  readonly scaledPoints = computed<ScaledDataPoint[]>(() =>
    this.chartData().map(point => ({
      x: this.scale().xScale(point.x),
      y: this.scale().yScale(point.y),
      origin: point,
    }))
  );
  readonly pathData = computed(() =>
    this.scaledPoints()
      .map((point, i) => `${i === 0 ? 'M' : 'L'} ${point.x} ${point.y}`)
      .join(' ')
  );

  // Donut chart computed properties
  readonly donutData = computed(() => {
    if (this.config().type !== 'donut') {
      return [];
    }

    const data = this.data();
    if (!data.length) {
      return [];
    }

    // For donut charts, we simply use the first segment of provided data-sets.
    // We'll use the sum of y values from the first data point of each dataset.
    const values = data[0].data;
    const total = values.reduce((sum, value) => sum + value.y, 0);
    if (total === 0) {
      return [];
    }

    let currentAngle = 0;
    const centerX = this.width() / 2;
    const centerY = this.height() / 2;
    const outerRadius = Math.min(this.width(), this.height()) / 2 - 40;
    const innerRadius = outerRadius * 0.8; // Creates the donut hole

    return values.map((value, index) => {
      const percentage = value.y / total;
      const startAngle = currentAngle;
      const endAngle = currentAngle + percentage * 2 * Math.PI;
      currentAngle = endAngle;

      // Handle full or near-full circle (single segment case)
      const angleSpan = endAngle - startAngle;
      if (angleSpan >= 2 * Math.PI - 0.001) {
        // For a full circle, create two semicircle arcs to avoid SVG arc limitations
        const pathData = [
          `M ${centerX} ${centerY - outerRadius}`, // Move to top of outer circle
          `A ${outerRadius} ${outerRadius} 0 0 1 ${centerX} ${centerY + outerRadius}`, // First semicircle
          `A ${outerRadius} ${outerRadius} 0 0 1 ${centerX} ${centerY - outerRadius}`, // Second semicircle
          `M ${centerX} ${centerY - innerRadius}`, // Move to top of inner circle
          `A ${innerRadius} ${innerRadius} 0 0 0 ${centerX} ${centerY + innerRadius}`, // First inner semicircle (reverse)
          `A ${innerRadius} ${innerRadius} 0 0 0 ${centerX} ${centerY - innerRadius}`, // Second inner semicircle (reverse)
          'Z', // Close path
        ].join(' ');

        return {
          pathData,
          color: data[index]?.color || getDefaultColor(index),
        };
      }

      // Calculate arc path for partial segments
      const startAngleRadians = startAngle - Math.PI / 2; // Start from top
      const endAngleRadians = endAngle - Math.PI / 2;

      const x1 = centerX + outerRadius * Math.cos(startAngleRadians);
      const y1 = centerY + outerRadius * Math.sin(startAngleRadians);
      const x2 = centerX + outerRadius * Math.cos(endAngleRadians);
      const y2 = centerY + outerRadius * Math.sin(endAngleRadians);

      const x3 = centerX + innerRadius * Math.cos(endAngleRadians);
      const y3 = centerY + innerRadius * Math.sin(endAngleRadians);
      const x4 = centerX + innerRadius * Math.cos(startAngleRadians);
      const y4 = centerY + innerRadius * Math.sin(startAngleRadians);

      const largeArcFlag = endAngle - startAngle > Math.PI ? 1 : 0;

      const pathData = [
        `M ${x1} ${y1}`, // Move to start of outer arc
        `A ${outerRadius} ${outerRadius} 0 ${largeArcFlag} 1 ${x2} ${y2}`, // Outer arc
        `L ${x3} ${y3}`, // Line to start of inner arc
        `A ${innerRadius} ${innerRadius} 0 ${largeArcFlag} 0 ${x4} ${y4}`, // Inner arc (reverse direction)
        'Z', // Close path
      ].join(' ');

      return {
        pathData,
        color: data[index]?.color || getDefaultColor(index),
        value,
        percentage: percentage * 100,
        startAngle,
        endAngle,
      };
    });
  });

  readonly mouseEnter = signal<MouseEvent | null>(null);
  readonly mouseDown = signal<MouseEvent | null>(null);
  readonly mouseMove = signal<MouseEvent | null>(null);
  readonly mouseUp = signal<MouseEvent | null>(null);
  readonly mouseLeave = signal<MouseEvent | null>(null);

  readonly mousePosition = computed(() =>
    this.calculateMouseSvgCoordinates(this.mouseMove())
  );
  readonly isMouseOverChart = computed(() => {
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

    this.setupEventListeners();
  }

  private setupEventListeners() {
    const element = this.svgChart().nativeElement;
    if (!element) {
      return;
    }

    fromEvent<MouseEvent>(element, 'mouseenter')
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe(event => this.mouseEnter.set(event));
    fromEvent<MouseEvent>(element, 'mousedown')
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe(event => this.mouseDown.set(event));
    fromEvent<MouseEvent>(element, 'mousemove')
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe(event => this.mouseMove.set(event));
    fromEvent<MouseEvent>(element, 'mouseup')
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe(event => this.mouseUp.set(event));
    fromEvent<MouseEvent>(element, 'mouseleave')
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe(event => this.mouseLeave.set(event));
  }

  /**
   * Calculate x & y coordinates of the mouse pointer relative to the SVG element.
   *
   * @param event mouse event
   * @returns x & y coordinates of the mouse pointer relative to the SVG element
   */
  private calculateMouseSvgCoordinates(event: MouseEvent | null): {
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
