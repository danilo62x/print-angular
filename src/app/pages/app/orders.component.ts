import {
  ChangeDetectionStrategy,
  Component,
  TemplateRef,
  ViewChild,
  computed,
  inject,
  signal,
} from '@angular/core';
import { FormsModule } from '@angular/forms';
import { TranslocoModule, TranslocoService } from '@jsverse/transloco';
import { PrintService } from '../../core/services/print.service';
import { filterOrders } from '../../data/query';
import { CATEGORIES, PRODUCTION_STAGES } from '../../data/stages';
import { clientName } from '../../data/mock';
import { formatCurrency, formatDate } from '../../lib/format';
import type { CategoryId, Order, ProductionStage } from '../../data/types';
import { PageHeaderComponent } from '../../components/app/page-header.component';
import { DataTableComponent, DataColumn } from '../../components/ui/data-table.component';
import { FilterBarComponent, FILTER_SELECT_CLS } from '../../components/print/filter-bar.component';
import { StageStatusPillComponent } from '../../components/print/status-pill.component';
import { OrderDrawerComponent } from '../../components/print/order-drawer.component';
import { IconComponent } from '../../components/ui/icon-base.component';
import { usePageTitle } from '../../core/page-title';

@Component({
  selector: 'app-orders-page',
  standalone: true,
  imports: [
    FormsModule,
    TranslocoModule,
    PageHeaderComponent,
    DataTableComponent,
    FilterBarComponent,
    StageStatusPillComponent,
    OrderDrawerComponent,
    IconComponent,
  ],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <ng-container *transloco="let t">
      <app-page-header [title]="t('orders.title')" [subtitle]="t('orders.subtitle')" />

      <app-filter-bar [query]="query()" (queryChange)="query.set($event)">
        <select [ngModel]="stage()" (ngModelChange)="stage.set($event)" [class]="selectCls" [attr.aria-label]="t('orders.filterStage')">
          <option value="">{{ t('orders.filterStage') }}: {{ t('common.all') }}</option>
          @for (s of stages; track s.id) {
            <option [value]="s.id">{{ t('stages.' + s.nameKey) }}</option>
          }
        </select>
        <select [ngModel]="category()" (ngModelChange)="category.set($event)" [class]="selectCls" [attr.aria-label]="t('orders.filterCategory')">
          <option value="">{{ t('orders.filterCategory') }}: {{ t('common.all') }}</option>
          @for (c of categories; track c.id) {
            <option [value]="c.id">{{ t('categories.' + c.nameKey) }}</option>
          }
        </select>
        <select [ngModel]="days()" (ngModelChange)="days.set($event)" [class]="selectCls" [attr.aria-label]="t('orders.filterPeriod')">
          <option value="">{{ t('orders.periodAll') }}</option>
          <option value="30">{{ t('orders.period30') }}</option>
          <option value="90">{{ t('orders.period90') }}</option>
        </select>
      </app-filter-bar>

      <app-data-table [columns]="columns()" [data]="filtered()" [searchable]="false" [pageSize]="10" />

      <app-order-drawer [order]="active()" (closed)="active.set(null)" />

      <ng-template #codeCell let-o>
        <span class="font-medium text-brand-600 dark:text-brand-400">{{ o.code }}</span>
      </ng-template>
      <ng-template #productCell let-o><span class="line-clamp-1 text-body">{{ o.items[0].name }}</span></ng-template>
      <ng-template #stageCell let-o><app-stage-status-pill [stage]="o.stage" size="sm" /></ng-template>
      <ng-template #deadlineCell let-o><span class="text-muted">{{ formatDate(o.deadline, lang()) }}</span></ng-template>
      <ng-template #totalCell let-o><span class="font-semibold text-heading">{{ formatCurrency(o.total, lang()) }}</span></ng-template>
      <ng-template #actionsCell let-o>
        <button
          type="button"
          (click)="active.set(o)"
          class="inline-flex items-center gap-1 rounded-lg border border-themed px-3 py-1.5 text-xs font-medium text-body transition hover:border-brand-300 hover:text-brand-600"
        >
          <app-icon name="eye" [size]="14" /> {{ t('orders.view') }}
        </button>
      </ng-template>
    </ng-container>
  `,
})
export class OrdersPageComponent {
  private print = inject(PrintService);
  private transloco = inject(TranslocoService);

  readonly lang = signal(this.transloco.getActiveLang());
  readonly formatCurrency = formatCurrency;
  readonly formatDate = formatDate;
  readonly stages = PRODUCTION_STAGES;
  readonly categories = CATEGORIES;
  readonly selectCls = FILTER_SELECT_CLS;

  readonly query = signal('');
  readonly stage = signal<ProductionStage | ''>('');
  readonly category = signal<CategoryId | ''>('');
  readonly days = signal('');
  readonly active = signal<Order | null>(null);

  @ViewChild('codeCell', { static: true }) codeCell!: TemplateRef<{ $implicit: Order }>;
  @ViewChild('productCell', { static: true }) productCell!: TemplateRef<{ $implicit: Order }>;
  @ViewChild('stageCell', { static: true }) stageCell!: TemplateRef<{ $implicit: Order }>;
  @ViewChild('deadlineCell', { static: true }) deadlineCell!: TemplateRef<{ $implicit: Order }>;
  @ViewChild('totalCell', { static: true }) totalCell!: TemplateRef<{ $implicit: Order }>;
  @ViewChild('actionsCell', { static: true }) actionsCell!: TemplateRef<{ $implicit: Order }>;

  readonly filtered = computed(() =>
    filterOrders(this.print.orders(), {
      query: this.query(),
      stage: this.stage(),
      category: this.category(),
      days: this.days() ? Number(this.days()) : null,
    })
  );

  readonly columns = computed<DataColumn<Order>[]>(() => {
    this.lang();
    const t = (k: string) => this.transloco.translate(k);
    return [
      { key: 'code', header: t('orders.code'), cell: this.codeCell },
      { key: 'client', header: t('orders.client'), accessor: (o) => clientName(o.clientId) },
      { key: 'product', header: t('orders.product'), accessor: (o) => o.items[0]?.name ?? '', cell: this.productCell },
      { key: 'stage', header: t('orders.stage'), cell: this.stageCell },
      { key: 'deadline', header: t('orders.deadline'), cell: this.deadlineCell },
      { key: 'total', header: t('orders.total'), align: 'right', cell: this.totalCell },
      { key: 'actions', header: '', sortable: false, align: 'right', accessor: () => '', cell: this.actionsCell },
    ];
  });

  constructor() {
    usePageTitle('orders.title');
    this.transloco.langChanges$.subscribe((l) => this.lang.set(l));
  }
}
