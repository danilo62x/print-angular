import { ChangeDetectionStrategy, Component, computed, inject, signal } from '@angular/core';
import { RouterLink } from '@angular/router';
import { FormsModule } from '@angular/forms';
import { TranslocoModule, TranslocoService } from '@jsverse/transloco';
import { PrintService } from '../../core/services/print.service';
import { ordersForClient } from '../../data/query';
import { formatCurrency, formatDate } from '../../lib/format';
import { getCategory } from '../../data/stages';
import { ProductionTimelineComponent } from '../../components/print/production-timeline.component';
import { StageStatusPillComponent } from '../../components/print/status-pill.component';
import { EmptyStateComponent } from '../../components/ui/empty-state.component';
import { IconComponent } from '../../components/ui/icon-base.component';
import { usePageTitle } from '../../core/page-title';

@Component({
  selector: 'app-my-orders-page',
  standalone: true,
  imports: [
    RouterLink,
    FormsModule,
    TranslocoModule,
    ProductionTimelineComponent,
    StageStatusPillComponent,
    EmptyStateComponent,
    IconComponent,
  ],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div class="mx-auto max-w-5xl px-4 py-10 sm:px-6 lg:px-8" *transloco="let t">
      <div class="mb-6 flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <h1 class="text-2xl font-bold text-heading">{{ t('myOrders.title') }}</h1>
          <p class="mt-1 text-sm text-muted">{{ t('myOrders.subtitle') }}</p>
        </div>
        <div>
          <label class="mb-1 block text-xs text-muted">{{ t('myOrders.selectClient') }}</label>
          <select
            [ngModel]="clientId()"
            (ngModelChange)="clientId.set(+$event)"
            class="focus-ring h-10 rounded-lg border border-themed bg-transparent px-3 text-sm text-body"
          >
            @for (c of print.clients(); track c.id) {
              <option [ngValue]="c.id">{{ c.name }}</option>
            }
          </select>
        </div>
      </div>

      @if (myOrders().length === 0) {
        <app-empty-state icon="package" [title]="t('myOrders.empty')" [description]="t('myOrders.emptyDesc')">
          <a routerLink="/produtos" class="rounded-lg bg-brand-500 px-4 py-2 text-sm font-medium text-white hover:bg-brand-600">
            {{ t('quote.browseProducts') }}
          </a>
        </app-empty-state>
      } @else {
        <div class="space-y-5">
          @for (order of myOrders(); track order.id) {
            <div class="surface-card rounded-2xl border p-5">
              <div class="flex flex-wrap items-start justify-between gap-3">
                <div class="flex items-center gap-3">
                  <span class="flex h-11 w-11 items-center justify-center rounded-xl text-white" [style.backgroundColor]="getCategory(order.items[0].category).color">
                    <app-icon [name]="getCategory(order.items[0].category).icon" [size]="20" />
                  </span>
                  <div>
                    <p class="text-sm font-semibold text-heading">{{ t('myOrders.orderCode', { code: order.code }) }}</p>
                    <p class="text-xs text-muted">{{ order.items[0].name }}</p>
                  </div>
                </div>
                <div class="text-right">
                  <app-stage-status-pill [stage]="order.stage" />
                  <p class="mt-1 text-sm font-bold text-heading">{{ formatCurrency(order.total, lang()) }}</p>
                </div>
              </div>

              <div class="mt-4 flex flex-wrap gap-x-6 gap-y-1 text-xs text-muted">
                <span>{{ t('myOrders.placedOn', { date: formatDate(order.createdAt, lang()) }) }}</span>
                <span>{{ t('myOrders.deliveryBy', { date: formatDate(order.deadline, lang()) }) }}</span>
              </div>

              <div class="mt-5 border-t border-themed pt-5">
                <p class="mb-4 text-xs font-semibold uppercase tracking-wide text-muted">{{ t('myOrders.trackTitle') }}</p>
                <app-production-timeline [current]="order.stage" />
              </div>
            </div>
          }
        </div>
      }
    </div>
  `,
})
export class MyOrdersPageComponent {
  print = inject(PrintService);
  private transloco = inject(TranslocoService);

  readonly lang = signal(this.transloco.getActiveLang());
  readonly formatCurrency = formatCurrency;
  readonly formatDate = formatDate;
  readonly getCategory = getCategory;

  readonly clientId = signal(this.print.clients()[0]?.id ?? 1);
  readonly myOrders = computed(() => ordersForClient(this.print.orders(), this.clientId()));

  constructor() {
    usePageTitle('myOrders.title');
    this.transloco.langChanges$.subscribe((l) => this.lang.set(l));
  }
}
