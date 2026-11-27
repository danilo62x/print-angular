import { ChangeDetectionStrategy, Component, Input, computed, inject, signal } from '@angular/core';
import { RouterLink } from '@angular/router';
import { TranslocoModule, TranslocoService } from '@jsverse/transloco';
import type { Product } from '../../data/types';
import { productImages } from '../../data/mock';
import { getCategory } from '../../data/stages';
import { formatCurrency } from '../../lib/format';
import { IconComponent } from '../ui/icon-base.component';

@Component({
  selector: 'app-product-card',
  standalone: true,
  imports: [RouterLink, TranslocoModule, IconComponent],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <a
      *transloco="let t"
      [routerLink]="['/produtos', product.slug]"
      class="surface-card group flex flex-col overflow-hidden rounded-2xl border transition hover:shadow-theme-md"
    >
      <div class="relative aspect-[4/3] overflow-hidden bg-gray-100 dark:bg-gray-800">
        <img
          [src]="image()"
          [alt]="product.name"
          loading="lazy"
          class="h-full w-full object-cover transition duration-500 group-hover:scale-105"
        />
        <span
          class="absolute left-3 top-3 inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-xs font-medium text-white"
          [style.backgroundColor]="cat().color"
        >
          <app-icon [name]="cat().icon" [size]="12" [strokeWidth]="2.2" />
          {{ t('categories.' + cat().nameKey) }}
        </span>
        @if (product.popular) {
          <span class="absolute right-3 top-3 rounded-full bg-brand-500 px-2.5 py-1 text-xs font-semibold text-white">
            {{ t('product.popular') }}
          </span>
        }
      </div>
      <div class="flex flex-1 flex-col p-4">
        <h3 class="line-clamp-1 text-sm font-semibold text-heading group-hover:text-brand-600">{{ product.name }}</h3>
        <p class="mt-1 line-clamp-2 text-xs text-muted">{{ product.description }}</p>

        <div class="mt-3 flex items-center gap-3 text-xs text-muted">
          <span class="inline-flex items-center gap-1">
            <app-icon name="star" [size]="13" class="text-warning-500" />
            {{ product.rating.toFixed(1) }}
          </span>
          <span class="inline-flex items-center gap-1">
            <app-icon name="clock" [size]="13" />
            {{ t('product.leadDays', { count: product.leadDays }) }}
          </span>
        </div>

        <div class="mt-4 flex items-end justify-between border-t border-themed pt-3">
          <div>
            <span class="block text-[11px] text-muted">{{ t('product.from') }}</span>
            <span class="text-base font-bold text-brand-600 dark:text-brand-400">
              {{ formatCurrency(product.basePrice, lang()) }}
            </span>
          </div>
          <span class="flex h-9 w-9 items-center justify-center rounded-lg bg-brand-50 text-brand-500 transition group-hover:bg-brand-500 group-hover:text-white dark:bg-brand-500/15">
            <app-icon name="arrow-right" [size]="16" />
          </span>
        </div>
      </div>
    </a>
  `,
})
export class ProductCardComponent {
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

  readonly image = computed(() => productImages(this._product().imageSeed, 1)[0]);
  readonly cat = computed(() => getCategory(this._product().category));

  constructor() {
    this.transloco.langChanges$.subscribe((l) => this.lang.set(l));
  }
}
