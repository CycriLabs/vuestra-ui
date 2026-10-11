import { Component, computed, inject, signal } from '@angular/core';
import { Button } from '@eam-js/components/button';
import { CardImports } from '@eam-js/components/card';
import { HeadingActionsPortalComponent } from '@eam-js/components/heading';
import { Icon } from '@eam-js/components/icon';
import { NotificationBox } from '@eam-js/components/notification';
import { RadioButton, RadioGroup } from '@eam-js/components/radio-group';
import { SkeletonComponent } from '@eam-js/components/skeleton';
import { TabImports } from '@eam-js/components/tabs';
import { injectQuery } from '@eam-js/core/http';
import {
  translateObjectSignal,
  TranslocoDirective,
  TranslocoService,
} from '@eam-js/core/i18n';
import { ReportTotalDto } from '@eam-js/finances/api';
import {
  CATEGORIES_KEYS,
  CategoriesApiService,
} from '@eam-js/finances/data-access';
import {
  BreakdownRow,
  DateRange,
  DateRangeFilterComponent,
  ReportBreakdown,
  ReportSummary,
} from '@eam-js/finances/ui';
import { lastValueFrom } from 'rxjs';
import { NetWorthChart } from './net-worth-chart';
import { REPORT_PRESETS } from './report-period';
import { ReportsStore } from './reports-store';

type Flow = 'expense' | 'income';
type Dimension = 'categories' | 'merchants' | 'accounts' | 'tags';

const DIMENSIONS: Dimension[] = ['categories', 'merchants', 'accounts', 'tags'];

@Component({
  selector: 'reports-dashboard',
  imports: [
    Button,
    CardImports,
    HeadingActionsPortalComponent,
    Icon,
    NotificationBox,
    RadioButton,
    RadioGroup,
    SkeletonComponent,
    TabImports,
    TranslocoDirective,
    DateRangeFilterComponent,
    ReportBreakdown,
    ReportSummary,
    NetWorthChart,
  ],
  template: `
    <ng-container *transloco="let t; prefix: 'finances.sec-reports'">
      <vx-heading-actions-portal id="finances-shell-actions__portal">
        <button
          vx-button
          [attr.aria-label]="t('refresh')"
          (click)="store.reload()"
        >
          <vx-icon>refresh</vx-icon>
        </button>
      </vx-heading-actions-portal>

      <div class="mb-3 flex flex-wrap items-center gap-2">
        @for (preset of presets; track preset) {
          <button
            size="sm"
            vx-button
            [attr.aria-pressed]="store.preset() === preset"
            [variant]="store.preset() === preset ? 'default' : 'outline'"
            (click)="store.selectPreset(preset)"
          >
            {{ t('presets.' + preset) }}
          </button>
        }
        <div class="grow"></div>
        <date-range-filter
          [end]="store.period().end"
          [start]="store.period().start"
          (dateRangeChanged)="onRangeChanged($event)"
        />
      </div>

      @if (statementQuery.error(); as error) {
        <vx-notification-box class="mb-3" type="error">
          {{ error.message }}
        </vx-notification-box>
      } @else if (statementQuery.data(); as statement) {
        <report-summary
          class="mb-3 block"
          [class.opacity-60]="statementQuery.isPlaceholderData()"
          [statement]="statement"
        />
      } @else {
        <div class="mb-3 grid grid-cols-2 gap-3 lg:grid-cols-4">
          @for (i of [1, 2, 3, 4]; track i) {
            <vx-skeleton height="5rem" width="100%" />
          }
        </div>
      }

      <vx-card class="mb-3">
        <vx-card-header>
          <vx-card-title>{{ t('net-worth') }}</vx-card-title>
          <vx-card-subtitle>{{ t('net-worth-subtitle') }}</vx-card-subtitle>
        </vx-card-header>
        <vx-card-content>
          @if (netWorthQuery.error(); as error) {
            <vx-notification-box type="error">
              {{ error.message }}
            </vx-notification-box>
          } @else if (netWorthQuery.data(); as netWorth) {
            <net-worth-chart
              [class.opacity-60]="netWorthQuery.isPlaceholderData()"
              [netWorth]="netWorth"
            />
          } @else {
            <vx-skeleton height="300px" width="100%" />
          }
        </vx-card-content>
      </vx-card>

      <vx-card>
        <vx-card-header>
          <vx-card-title>{{ t('breakdown') }}</vx-card-title>
          <vx-card-subtitle>{{ t('breakdown-subtitle') }}</vx-card-subtitle>
          <span class="sr-only" id="report-flow">{{ t('flow') }}</span>
          <vx-radio-group
            ariaLabelledby="report-flow"
            orientation="horizontal"
            [(value)]="flow"
          >
            <vx-radio-button value="expense">
              {{ t('expense') }}
            </vx-radio-button>
            <vx-radio-button value="income">
              {{ t('income') }}
            </vx-radio-button>
          </vx-radio-group>
        </vx-card-header>
        <vx-card-content>
          @if (statementQuery.data(); as statement) {
            <vx-tab-group [(selectedTab)]="dimension">
              @for (dimension of dimensions; track dimension) {
                <vx-tab
                  [label]="t('dimensions.' + dimension)"
                  [value]="dimension"
                >
                  <ng-template ngTabContent>
                    <report-breakdown
                      class="block pt-3"
                      [barColor]="flow() === 'income' ? '#4CAF50' : '#F44336'"
                      [currency]="statement.currency"
                      [rows]="rows()"
                    />
                  </ng-template>
                </vx-tab>
              }
            </vx-tab-group>
          } @else if (!statementQuery.error()) {
            <vx-skeleton height="200px" width="100%" />
          }
        </vx-card-content>
      </vx-card>
    </ng-container>
  `,
  providers: [ReportsStore],
})
export class ReportsDashboard {
  private readonly transloco = inject(TranslocoService);
  private readonly categoriesService = inject(CategoriesApiService);
  private readonly categoryTranslations = translateObjectSignal('category');
  protected readonly store = inject(ReportsStore);

  protected readonly presets = REPORT_PRESETS;
  protected readonly dimensions = DIMENSIONS;
  protected readonly statementQuery = this.store.incomeStatementQuery;
  protected readonly netWorthQuery = this.store.netWorthQuery;

  protected readonly flow = signal<Flow>('expense');
  protected readonly dimension = signal<string>('categories');

  private readonly categoriesQuery = injectQuery(() => ({
    queryKey: CATEGORIES_KEYS.all(),
    queryFn: () => lastValueFrom(this.categoriesService.read()),
  }));
  private readonly categoryColors = computed(
    () =>
      new Map(
        (this.categoriesQuery.data()?.data ?? []).map(category => [
          category.id,
          category.color,
        ])
      )
  );

  /** Totals of the selected dimension and flow with readable names. */
  protected readonly rows = computed<BreakdownRow[]>(() => {
    const statement = this.statementQuery.data();
    if (!statement) {
      return [];
    }
    const dimension = this.dimension() as Dimension;
    const flow = this.flow();
    const toRow = (total: ReportTotalDto): BreakdownRow => ({
      key: total.id ?? 'none',
      name: this.name(dimension, total.name),
      amount: total[flow],
      color:
        dimension === 'categories' && total.id
          ? this.categoryColors().get(total.id)
          : undefined,
      children: total.children?.map(toRow),
    });
    return statement[dimension].map(toRow).sort((a, b) => b.amount - a.amount);
  });

  onRangeChanged({ start, end }: DateRange) {
    if (start && end) {
      this.store.setPeriod({ start, end });
    }
  }

  private name(dimension: Dimension, name?: string | null): string {
    if (!name) {
      return this.transloco.translate(
        `finances.sec-reports.without.${dimension}`
      );
    }
    return dimension === 'categories'
      ? this.categoryTranslations()[name] || name
      : name;
  }
}
