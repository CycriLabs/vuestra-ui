import { Component, computed, input } from '@angular/core';

export interface BudgetDonutSegment {
  color: string;
  value: number;
}

/**
 * Donut showing the share of each segment. Projected content is centered
 * inside the ring.
 */
@Component({
  selector: 'budget-donut',
  template: `
    <div
      class="relative aspect-square w-full rounded-full"
      [style.background]="background()"
    >
      <div
        class="bg-card absolute inset-[12%] flex flex-col items-center justify-center rounded-full text-center"
      >
        <ng-content />
      </div>
    </div>
  `,
  host: { class: 'block' },
})
export class BudgetDonut {
  readonly segments = input.required<BudgetDonutSegment[]>();

  protected readonly background = computed(() => {
    const segments = this.segments().filter(segment => segment.value > 0);
    const total = segments.reduce((sum, segment) => sum + segment.value, 0);
    if (!total) {
      return 'var(--color-muted)';
    }

    let start = 0;
    const stops = segments.map(segment => {
      const end = start + (segment.value / total) * 100;
      const stop = `${segment.color} ${start}% ${end}%`;
      start = end;
      return stop;
    });
    return `conic-gradient(${stops.join(', ')})`;
  });
}
