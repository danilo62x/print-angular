import { ChangeDetectionStrategy, Component, computed, effect, inject, input, signal } from '@angular/core';
import { RouterLink, Router } from '@angular/router';
import { TranslocoModule, TranslocoService } from '@jsverse/transloco';
import { PrintService } from '../../core/services/print.service';
import { CartService } from '../../core/services/cart.service';
import { UiService } from '../../core/services/ui.service';
import { findProduct, productImages } from '../../data/mock';
import { getCategory } from '../../data/stages';
import { computePrice, defaultSelection, selectedQty } from '../../data/query';
import type { OptionType } from '../../data/types';
import { BreadcrumbComponent } from '../../components/ui/breadcrumb.component';
import { OptionPickerComponent } from '../../components/print/option-picker.component';
import { PriceCalculatorComponent } from '../../components/print/price-calculator.component';
import { ArtUploadMockComponent, MockArt } from '../../components/print/art-upload-mock.component';
import { ProductCardComponent } from '../../components/print/product-card.component';
import { IconComponent } from '../../components/ui/icon-base.component';
import { NotFoundPageComponent } from '../app/not-found.component';
import { usePageTitle } from '../../core/page-title';

@Component({
  selector: 'app-product-detail-page',
  standalone: true,
  imports: [
    RouterLink,
    TranslocoModule,
    BreadcrumbComponent,
    OptionPickerComponent,
    PriceCalculatorComponent,
    ArtUploadMockComponent,
    ProductCardComponent,
    IconComponent,
    NotFoundPageComponent,
  ],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <ng-container *transloco="let t">
      @if (product(); as p) {
        <div class="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
          <app-breadcrumb
            [items]="[
              { label: t('product.breadcrumbHome'), href: '/' },
              { label: t('product.breadcrumbProducts'), href: '/produtos' },
              { label: p.name }
            ]"
          />

          <div class="mt-6 grid gap-10 lg:grid-cols-2">
            <!-- Gallery -->
            <div>
              <div class="overflow-hidden rounded-2xl border border-themed bg-gray-100 dark:bg-gray-800">
                <img [src]="images()[activeImg()]" [alt]="p.name" class="aspect-[4/3] w-full object-cover" />
              </div>
              <div class="mt-3 grid grid-cols-4 gap-3">
                @for (img of images(); track img; let i = $index) {
                  <button
                    type="button"
                    (click)="activeImg.set(i)"
                    [class]="'overflow-hidden rounded-xl border-2 transition ' + (i === activeImg() ? 'border-brand-500' : 'border-transparent')"
                  >
                    <img [src]="img" alt="" class="aspect-square w-full object-cover" />
                  </button>
                }
              </div>
            </div>

            <!-- Config -->
            <div>
              <span
                class="inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-xs font-medium text-white"
                [style.backgroundColor]="cat().color"
              >
                <app-icon [name]="cat().icon" [size]="12" [strokeWidth]="2.2" />
                {{ t('categories.' + cat().nameKey) }}
              </span>
              <h1 class="mt-3 text-2xl font-bold text-heading">{{ p.name }}</h1>
              <div class="mt-2 flex items-center gap-3 text-sm text-muted">
                <span class="inline-flex items-center gap-1">
                  <app-icon name="star" [size]="15" class="text-warning-500" />
                  {{ t('product.ratingReviews', { rating: p.rating.toFixed(1), count: p.reviews }) }}
                </span>
              </div>
              <p class="mt-4 text-sm text-muted">{{ p.description }}</p>

              <div class="mt-6">
                <h2 class="mb-4 text-sm font-semibold uppercase tracking-wide text-muted">{{ t('product.configure') }}</h2>
                <app-option-picker [product]="p" [selected]="selected()" (changed)="onOptionChange($event)" />
              </div>

              <div class="mt-6">
                <h2 class="mb-3 text-sm font-semibold uppercase tracking-wide text-muted">{{ t('product.uploadArt') }}</h2>
                <app-art-upload-mock [value]="art()" (changed)="art.set($event)" />
                <p class="mt-2 text-xs text-muted">{{ t('product.uploadArtHint') }}</p>
              </div>

              <div class="mt-6">
                <app-price-calculator [product]="p" [selected]="selected()" />
              </div>

              <div class="mt-6 flex flex-wrap gap-3">
                <button
                  type="button"
                  (click)="addToOrder()"
                  class="flex h-12 flex-1 items-center justify-center gap-2 rounded-lg bg-brand-500 px-6 text-sm font-medium text-white shadow-theme-sm transition hover:bg-brand-600"
                >
                  <app-icon name="shopping-cart" [size]="18" /> {{ t('product.addToOrder') }}
                </button>
                <a routerLink="/orcamento" class="flex h-12 items-center justify-center gap-2 rounded-lg border border-themed px-6 text-sm font-medium text-body transition hover:bg-gray-50 dark:hover:bg-gray-800">
                  {{ t('product.buyNow') }}
                </a>
              </div>
            </div>
          </div>

          @if (related().length > 0) {
            <section class="mt-16">
              <h2 class="text-xl font-bold text-heading">{{ t('product.relatedTitle') }}</h2>
              <div class="mt-6 grid grid-cols-2 gap-5 md:grid-cols-4">
                @for (r of related(); track r.id) {
                  <app-product-card [product]="r" />
                }
              </div>
            </section>
          }
        </div>
      } @else {
        <app-not-found-page />
      }
    </ng-container>
  `,
})
export class ProductDetailPageComponent {
  private print = inject(PrintService);
  private cart = inject(CartService);
  private ui = inject(UiService);
  private transloco = inject(TranslocoService);
  private router = inject(Router);

  /** Bound from the route param via withComponentInputBinding. */
  readonly slug = input<string>('');

  readonly product = computed(() => findProduct(this.slug()));
  readonly images = computed(() => {
    const p = this.product();
    return p ? productImages(p.imageSeed, 4) : [];
  });
  readonly cat = computed(() => getCategory(this.product()!.category));
  readonly related = computed(() => {
    const p = this.product();
    if (!p) return [];
    return this.print.products().filter((x) => x.category === p.category && x.id !== p.id).slice(0, 4);
  });

  readonly selected = signal<Partial<Record<OptionType, string>>>({});
  readonly activeImg = signal(0);
  readonly art = signal<MockArt | null>(null);

  private lastId: number | undefined;

  constructor() {
    usePageTitle();
    // Reset selection + title when the resolved product changes (route reuse).
    effect(
      () => {
        const p = this.product();
        if (p && p.id !== this.lastId) {
          this.lastId = p.id;
          this.selected.set(defaultSelection(p));
          this.activeImg.set(0);
          this.art.set(null);
          document.title = `${p.name} · Gráfica — Impressão & Pedidos`;
        }
      },
      { allowSignalWrites: true }
    );
  }

  onOptionChange(e: { type: OptionType; value: string }) {
    this.selected.update((s) => ({ ...s, [e.type]: e.value }));
  }

  addToOrder() {
    const p = this.product();
    if (!p) return;
    this.cart.add({
      productId: p.id,
      slug: p.slug,
      name: p.name,
      category: p.category,
      image: this.images()[0],
      specs: this.selected(),
      qty: selectedQty(p, this.selected()),
      price: computePrice(p, this.selected()),
    });
    this.ui.notifySuccess(this.transloco.translate('product.added'));
    this.router.navigate(['/orcamento']);
  }
}
