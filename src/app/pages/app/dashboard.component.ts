import { ChangeDetectionStrategy, Component, computed, inject, signal } from '@angular/core';
import { RouterLink } from '@angular/router';
import { TranslocoModule, TranslocoService } from '@jsverse/transloco';
import type { ApexOptions } from 'apexcharts';
import { AuthService } from '../../core/services/auth.service';
import { PrintService } from '../../core/services/print.service';
import { computeMetrics, ordersByCategory, ordersSeries } from '../../data/query';
import { CATEGORIES, ACTIVE_STAGES } from '../../data/stages';
import { BEST_SELLERS, productById, clientName } from '../../data/mock';
import { formatCurrency, formatCompact, formatDate } from '../../lib/format';
import { PageHeaderComponent } from '../../components/app/page-header.component';
import { StatsCardComponent } from '../../components/ui/stats-card.component';
import { ApexChartComponent } from '../../components/ui/apex-chart.component';
import { StageStatusPillComponent } from '../../components/print/status-pill.component';
import { IconComponent } from '../../components/ui/icon-base.component';
import { usePageTitle } from '../../core/page-title';

@Component({
  selector: 'app-dashboard-page',
  standalone: true,
  imports: [
    RouterLink,
    TranslocoModule,
    PageHeaderComponent,
    StatsCardComponent,
    ApexChartComponent,
    StageStatusPillComponent,
    IconComponent,
  ],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <ng-container *transloco="let t">
      <app-page-header [title]="t('dashboard.title')" [subtitle]="t('dashboard.welcome', { name: user()?.name ?? '' })" />

      <div class="grid grid-cols-1 gap-5 sm:grid-cols-2 xl:grid-cols-4">
        <app-stats-card [title]="t('dashboard.kpis.orders')" [value]="m().totalOrders" icon="package" accent="brand" trend="up" trendValue="9%" />
        <app-stats-card [title]="t('dashboard.kpis.revenue')" [value]="formatCurrency(m().revenue, lang())" icon="dollar" accent="success" trend="up" trendValue="14%" />
        <app-stats-card [title]="t('dashboard.kpis.inProduction')" [value]="m().inProduction" icon="printer" accent="warning" />
        <app-stats-card [title]="t('dashboard.kpis.leadTime')" [value]="t('dashboard.leadDays', { count: m().avgLeadDays })" icon="clock" accent="info" />
      </div>

      <div class="mt-5 grid grid-cols-1 gap-5 xl:grid-cols-3">
        <div class="surface-card rounded-2xl border p-5 xl:col-span-2">
          <h3 class="text-base font-semibold text-heading">{{ t('dashboard.ordersChartTitle') }}</h3>
          <div class="mt-4">
            <app-apex-chart
              type="area"
              [height]="320"
              [series]="ordersSeriesData()"
              [options]="ordersOptions()"
            />
          </div>
        </div>

        <div class="surface-card rounded-2xl border p-5">
          <h3 class="text-base font-semibold text-heading">{{ t('dashboard.categoryChartTitle') }}</h3>
          <div class="mt-4">
            <app-apex-chart type="donut" [height]="320" [series]="donutSeries()" [options]="donutOptions()" />
          </div>
        </div>
      </div>

      <div class="mt-5 grid grid-cols-1 gap-5 xl:grid-cols-3">
        <div class="surface-card rounded-2xl border p-5 xl:col-span-2">
          <div class="flex items-center justify-between">
            <h3 class="text-base font-semibold text-heading">{{ t('dashboard.recentOrders') }}</h3>
            <a routerLink="/app/pedidos" class="text-sm font-medium text-brand-600 hover:text-brand-700">{{ t('common.viewAll') }}</a>
          </div>
          <div class="mt-4 overflow-x-auto">
            <table class="w-full text-left text-sm">
              <thead>
                <tr class="border-b border-themed text-muted">
                  <th class="pb-2 pr-4 font-medium">{{ t('orders.code') }}</th>
                  <th class="pb-2 pr-4 font-medium">{{ t('orders.client') }}</th>
                  <th class="pb-2 pr-4 font-medium">{{ t('orders.stage') }}</th>
                  <th class="pb-2 text-right font-medium">{{ t('orders.total') }}</th>
                </tr>
              </thead>
              <tbody>
                @for (o of recentOrders(); track o.id) {
                  <tr class="border-b border-themed last:border-0">
                    <td class="py-3 pr-4 font-medium text-brand-600 dark:text-brand-400">{{ o.code }}</td>
                    <td class="py-3 pr-4 text-muted">{{ clientNameFor(o.clientId) }}</td>
                    <td class="py-3 pr-4"><app-stage-status-pill [stage]="o.stage" size="sm" /></td>
                    <td class="py-3 text-right font-semibold text-heading">{{ formatCurrency(o.total, lang()) }}</td>
                  </tr>
                }
              </tbody>
            </table>
          </div>
        </div>

        <div class="surface-card rounded-2xl border p-5">
          <h3 class="text-base font-semibold text-heading">{{ t('dashboard.bestSellersTitle') }}</h3>
          <ul class="mt-4 space-y-4">
            @for (b of bestSellers; track b.productId; let i = $index) {
              <li class="flex items-center gap-3">
                <span class="text-sm font-bold text-muted">{{ i + 1 }}</span>
                <div class="flex-1">
                  <p class="line-clamp-1 text-sm font-medium text-heading">{{ productName(b.productId) }}</p>
                  <p class="text-xs text-muted">{{ t('dashboard.soldCount', { count: b.sold }) }}</p>
                </div>
                <span class="text-sm font-semibold text-brand-600 dark:text-brand-400">{{ formatCompact(b.revenue, lang()) }}</span>
              </li>
            }
          </ul>
        </div>
      </div>

      <div class="mt-5 surface-card rounded-2xl border p-5">
        <div class="flex items-center justify-between">
          <h3 class="text-base font-semibold text-heading">{{ t('dashboard.inProductionTitle') }}</h3>
          <a routerLink="/app/producao" class="text-sm font-medium text-brand-600 hover:text-brand-700">{{ t('dashboard.viewBoard') }}</a>
        </div>
        @if (inProduction().length === 0) {
          <p class="mt-6 text-center text-sm text-muted">{{ t('dashboard.noInProduction') }}</p>
        } @else {
          <div class="mt-4 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
            @for (o of inProduction(); track o.id) {
              <div class="rounded-xl border border-themed p-3">
                <div class="flex items-center justify-between">
                  <span class="text-xs font-semibold text-brand-600 dark:text-brand-400">{{ o.code }}</span>
                  <app-stage-status-pill [stage]="o.stage" size="sm" />
                </div>
                <p class="mt-1.5 line-clamp-1 text-sm font-medium text-heading">{{ o.items[0].name }}</p>
                <div class="mt-1 flex items-center justify-between text-xs text-muted">
                  <span>{{ clientNameFor(o.clientId) }}</span>
                  <span class="inline-flex items-center gap-1">
                    <app-icon name="calendar" [size]="12" /> {{ formatDate(o.deadline, lang()) }}
                  </span>
                </div>
              </div>
            }
          </div>
        }
      </div>
    </ng-container>
  `,
})
export class DashboardPageComponent {
  private auth = inject(AuthService);
  private print = inject(PrintService);
  private transloco = inject(TranslocoService);

  readonly lang = signal(this.transloco.getActiveLang());
  readonly formatCurrency = formatCurrency;
  readonly formatCompact = formatCompact;
  readonly formatDate = formatDate;
  readonly clientNameFor = clientName;
  readonly bestSellers = BEST_SELLERS;

  readonly user = this.auth.user;

  readonly m = computed(() => computeMetrics(this.print.orders()));
  readonly catCounts = computed(() => ordersByCategory(this.print.orders()));
  readonly recentOrders = computed(() =>
    [...this.print.orders()].sort((a, b) => +new Date(b.createdAt) - +new Date(a.createdAt)).slice(0, 6)
  );
  readonly inProduction = computed(() =>
    this.print.orders().filter((o) => ACTIVE_STAGES.includes(o.stage)).slice(0, 6)
  );

  readonly series = ordersSeries();
  readonly ordersSeriesData = computed(() => {
    this.lang();
    return [
      { name: this.transloco.translate('dashboard.ordersLegend'), data: this.series.orders },
      { name: this.transloco.translate('dashboard.revenueLegend'), data: this.series.revenue },
    ];
  });
  readonly ordersOptions = computed<ApexOptions>(() => ({
    chart: { stacked: false },
    xaxis: { categories: this.series.categories },
    yaxis: [
      { labels: { formatter: (v: number) => String(Math.round(v)) } },
      { opposite: true, labels: { formatter: (v: number) => formatCompact(v, this.lang()) } },
    ],
    fill: { type: 'gradient', gradient: { opacityFrom: 0.4, opacityTo: 0.05 } },
    legend: { show: true, position: 'top' },
    colors: ['#465fff', '#12b76a'],
  }));

  readonly donutCats = computed(() => {
    const counts = this.catCounts();
    return CATEGORIES.filter((c) => (counts[c.id] ?? 0) > 0);
  });
  readonly donutSeries = computed(() => this.donutCats().map((c) => this.catCounts()[c.id] ?? 0));
  readonly donutOptions = computed<ApexOptions>(() => {
    this.lang();
    const cats = this.donutCats();
    return {
      chart: { type: 'donut' },
      labels: cats.map((c) => this.transloco.translate('categories.' + c.nameKey)),
      colors: cats.map((c) => c.color),
      legend: { position: 'bottom' },
      plotOptions: { pie: { donut: { size: '65%' } } },
      dataLabels: { enabled: true, formatter: (v: number) => `${Math.round(v)}%` },
    };
  });

  constructor() {
    usePageTitle('dashboard.title');
    this.transloco.langChanges$.subscribe((l) => this.lang.set(l));
  }

  productName(id: number) {
    return productById(id)?.name ?? '';
  }
}
