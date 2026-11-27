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
import { UiService } from '../../core/services/ui.service';
import { filterQuotes } from '../../data/query';
import { QUOTE_STATUSES } from '../../data/stages';
import { clientName, productById } from '../../data/mock';
import { formatCurrency, formatDate } from '../../lib/format';
import type { Quote, QuoteStatus } from '../../data/types';
import { PageHeaderComponent } from '../../components/app/page-header.component';
import { DataTableComponent, DataColumn } from '../../components/ui/data-table.component';
import { FilterBarComponent, FILTER_SELECT_CLS } from '../../components/print/filter-bar.component';
import { QuoteStatusPillComponent } from '../../components/print/status-pill.component';
import { IconComponent } from '../../components/ui/icon-base.component';
import { usePageTitle } from '../../core/page-title';

@Component({
  selector: 'app-quotes-page',
  standalone: true,
  imports: [
    FormsModule,
    TranslocoModule,
    PageHeaderComponent,
    DataTableComponent,
    FilterBarComponent,
    QuoteStatusPillComponent,
    IconComponent,
  ],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <ng-container *transloco="let t">
      <app-page-header [title]="t('quotes.title')" [subtitle]="t('quotes.subtitle')" />

      <app-filter-bar [query]="query()" (queryChange)="query.set($event)">
        <select [ngModel]="status()" (ngModelChange)="status.set($event)" [class]="selectCls" [attr.aria-label]="t('quotes.filterStatus')">
          <option value="">{{ t('quotes.filterStatus') }}: {{ t('common.all') }}</option>
          @for (s of statuses; track s.id) {
            <option [value]="s.id">{{ t('quoteStatus.' + s.nameKey) }}</option>
          }
        </select>
      </app-filter-bar>

      <app-data-table [columns]="columns()" [data]="filtered()" [searchable]="false" [pageSize]="10" />

      <ng-template #codeCell let-q><span class="font-medium text-brand-600 dark:text-brand-400">{{ q.code }}</span></ng-template>
      <ng-template #productCell let-q><span class="line-clamp-1 text-body">{{ productName(q.productId) }}</span></ng-template>
      <ng-template #qtyCell let-q><span class="text-muted">{{ q.qty.toLocaleString(lang()) }}</span></ng-template>
      <ng-template #estimateCell let-q><span class="font-semibold text-heading">{{ formatCurrency(q.estimate, lang()) }}</span></ng-template>
      <ng-template #statusCell let-q><app-quote-status-pill [status]="q.status" size="sm" /></ng-template>
      <ng-template #createdCell let-q><span class="text-muted">{{ formatDate(q.createdAt, lang()) }}</span></ng-template>
      <ng-template #actionsCell let-q>
        @if (q.orderId) {
          <span class="text-xs text-muted">{{ t('quotes.alreadyOrder') }}</span>
        } @else {
          <button
            type="button"
            (click)="handleConvert(q.id)"
            class="inline-flex items-center gap-1 rounded-lg bg-brand-500 px-3 py-1.5 text-xs font-medium text-white transition hover:bg-brand-600"
          >
            <app-icon name="arrow-right" [size]="14" /> {{ t('quotes.convert') }}
          </button>
        }
      </ng-template>
    </ng-container>
  `,
})
export class QuotesPageComponent {
  private print = inject(PrintService);
  private ui = inject(UiService);
  private transloco = inject(TranslocoService);

  readonly lang = signal(this.transloco.getActiveLang());
  readonly formatCurrency = formatCurrency;
  readonly formatDate = formatDate;
  readonly statuses = QUOTE_STATUSES;
  readonly selectCls = FILTER_SELECT_CLS;

  readonly query = signal('');
  readonly status = signal<QuoteStatus | ''>('');

  @ViewChild('codeCell', { static: true }) codeCell!: TemplateRef<{ $implicit: Quote }>;
  @ViewChild('productCell', { static: true }) productCell!: TemplateRef<{ $implicit: Quote }>;
  @ViewChild('qtyCell', { static: true }) qtyCell!: TemplateRef<{ $implicit: Quote }>;
  @ViewChild('estimateCell', { static: true }) estimateCell!: TemplateRef<{ $implicit: Quote }>;
  @ViewChild('statusCell', { static: true }) statusCell!: TemplateRef<{ $implicit: Quote }>;
  @ViewChild('createdCell', { static: true }) createdCell!: TemplateRef<{ $implicit: Quote }>;
  @ViewChild('actionsCell', { static: true }) actionsCell!: TemplateRef<{ $implicit: Quote }>;

  readonly filtered = computed(() => filterQuotes(this.print.quotes(), { query: this.query(), status: this.status() }));

  readonly columns = computed<DataColumn<Quote>[]>(() => {
    this.lang();
    const t = (k: string) => this.transloco.translate(k);
    return [
      { key: 'code', header: t('quotes.code'), cell: this.codeCell },
      { key: 'client', header: t('quotes.client'), accessor: (q) => clientName(q.clientId) },
      { key: 'product', header: t('quotes.product'), accessor: (q) => productById(q.productId)?.name ?? '', cell: this.productCell },
      { key: 'qty', header: t('quotes.qty'), cell: this.qtyCell },
      { key: 'estimate', header: t('quotes.estimate'), align: 'right', cell: this.estimateCell },
      { key: 'status', header: t('quotes.status'), cell: this.statusCell },
      { key: 'createdAt', header: t('quotes.created'), cell: this.createdCell },
      { key: 'actions', header: '', sortable: false, align: 'right', accessor: () => '', cell: this.actionsCell },
    ];
  });

  constructor() {
    usePageTitle('quotes.title');
    this.transloco.langChanges$.subscribe((l) => this.lang.set(l));
  }

  productName(id: number) {
    return productById(id)?.name ?? '';
  }

  handleConvert(id: number) {
    const order = this.print.convertQuoteToOrder(id);
    if (order) this.ui.notifySuccess(this.transloco.translate('quotes.converted', { code: order.code }));
  }
}
