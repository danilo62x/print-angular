import { ChangeDetectionStrategy, Component, EventEmitter, Input, Output, computed, inject, signal } from '@angular/core';
import { TranslocoModule, TranslocoService } from '@jsverse/transloco';
import type { Order } from '../../data/types';
import { clientName } from '../../data/mock';
import { nextStage } from '../../data/stages';
import { formatCurrency, formatDate, daysUntil } from '../../lib/format';
import { isOverdue } from '../../data/query';
import { IconComponent } from '../ui/icon-base.component';

/** A single order card inside a production board column. */
@Component({
  selector: 'app-production-card',
  standalone: true,
  imports: [TranslocoModule, IconComponent],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div class="surface-card rounded-xl border p-3 shadow-theme-xs transition hover:shadow-theme-md" *transloco="let t">
      <button type="button" (click)="open.emit(order)" class="block w-full text-left">
        <div class="flex items-start justify-between gap-2">
          <span class="text-xs font-semibold text-brand-600 dark:text-brand-400">{{ order.code }}</span>
          @if (order.art) {
            <app-icon name="file-image" [size]="14" class="text-success-500" />
          } @else {
            <app-icon name="image" [size]="14" class="text-gray-400" />
          }
        </div>
        <p class="mt-1 line-clamp-1 text-sm font-medium text-heading">{{ item().name }}</p>
        <p class="mt-0.5 text-xs text-muted">{{ clientNameFor(order.clientId) }}</p>

        <div class="mt-2.5 flex items-center justify-between text-xs">
          <span class="font-semibold text-heading">{{ formatCurrency(order.total, lang()) }}</span>
          <span [class]="'inline-flex items-center gap-1 ' + (overdue() ? 'text-error-500' : 'text-muted')">
            <app-icon name="calendar" [size]="12" />
            {{ overdue() ? t('orders.overdue') : t('orders.dueIn', { count: max(0, remaining()) }) }}
          </span>
        </div>
        <p class="mt-1 text-[11px] text-muted">{{ formatDate(order.deadline, lang()) }}</p>
      </button>

      @if (next()) {
        <button
          type="button"
          (click)="advance.emit(order.id)"
          class="mt-3 flex h-8 w-full items-center justify-center gap-1.5 rounded-lg border border-themed text-xs font-medium text-body transition hover:border-brand-300 hover:text-brand-600"
        >
          {{ t('production.advanceTo', { stage: t('stages.' + next()) }) }}
          <app-icon name="arrow-right" [size]="13" />
        </button>
      }
    </div>
  `,
})
export class ProductionCardComponent {
  private transloco = inject(TranslocoService);
  readonly lang = signal(this.transloco.getActiveLang());
  readonly formatCurrency = formatCurrency;
  readonly formatDate = formatDate;
  readonly clientNameFor = clientName;
  readonly max = Math.max;

  @Input({ required: true }) set order(v: Order) {
    this._order.set(v);
  }
  get order() {
    return this._order();
  }
  private _order = signal<Order>(null as unknown as Order);

  @Output() advance = new EventEmitter<number>();
  @Output() open = new EventEmitter<Order>();

  readonly item = computed(() => this._order().items[0]);
  readonly overdue = computed(() => isOverdue(this._order()));
  readonly next = computed(() => nextStage(this._order().stage));
  readonly remaining = computed(() => daysUntil(this._order().deadline));

  constructor() {
    this.transloco.langChanges$.subscribe((l) => this.lang.set(l));
  }
}
