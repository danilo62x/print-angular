import { ChangeDetectionStrategy, Component, Input, computed, inject, signal } from '@angular/core';
import { TranslocoModule, TranslocoService } from '@jsverse/transloco';
import type { OptionType, Product } from '../../data/types';
import { computePrice, selectedQty } from '../../data/query';
import { formatCurrency } from '../../lib/format';
import { IconComponent } from '../ui/icon-base.component';

/** Live price summary derived from the current option selection. */
@Component({
  selector: 'app-price-calculator',
  standalone: true,
  imports: [TranslocoModule, IconComponent],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div class="rounded-2xl border border-themed bg-brand-50/60 p-5 dark:bg-brand-500/10" *transloco="let t">
      <div class="flex items-center justify-between">
        <span class="text-sm text-muted">{{ t('product.estimatedTotal') }}</span>
        <span class="inline-flex items-center gap-1 text-xs text-muted">
          <app-icon name="clock" [size]="13" />
          {{ t('product.leadDays', { count: product.leadDays }) }}
        </span>
      </div>
      <p class="mt-1 text-3xl font-bold text-brand-600 dark:text-brand-400">
        {{ formatCurrency(total(), lang()) }}
      </p>
      <p class="mt-1 text-xs text-muted">
        {{ t('product.unitPrice', { qty: qty().toLocaleString(lang()), price: formatCurrency(unit(), lang()) }) }}
      </p>
    </div>
  `,
})
export class PriceCalculatorComponent {
  private transloco = inject(TranslocoService);
  readonly lang = signal(this.transloco.getActiveLang());
  readonly formatCurrency = formatCurrency;

  @Input({ required: true }) set product(p: Product) {
    this._product.set(p);
  }
  get product() {
    return this._product();
  }
  private _product = signal<Product>(null as unknown as Product);

  @Input() set selected(v: Partial<Record<OptionType, string>>) {
    this._selected.set(v);
  }
  private _selected = signal<Partial<Record<OptionType, string>>>({});

  readonly total = computed(() => computePrice(this._product(), this._selected()));
  readonly qty = computed(() => selectedQty(this._product(), this._selected()));
  readonly unit = computed(() => (this.qty() > 0 ? this.total() / this.qty() : this.total()));

  constructor() {
    this.transloco.langChanges$.subscribe((l) => this.lang.set(l));
  }
}
