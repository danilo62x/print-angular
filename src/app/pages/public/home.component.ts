import { ChangeDetectionStrategy, Component, inject } from '@angular/core';
import { RouterLink } from '@angular/router';
import { TranslocoModule } from '@jsverse/transloco';
import { PrintService } from '../../core/services/print.service';
import { CATEGORIES } from '../../data/stages';
import { ProductCardComponent } from '../../components/print/product-card.component';
import { IconComponent } from '../../components/ui/icon-base.component';
import { usePageTitle } from '../../core/page-title';

@Component({
  selector: 'app-home-page',
  standalone: true,
  imports: [RouterLink, TranslocoModule, ProductCardComponent, IconComponent],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div *transloco="let t">
      <!-- Hero -->
      <section class="relative overflow-hidden">
        <div class="absolute inset-0 -z-10 bg-gradient-to-br from-brand-50 via-white to-brand-100 dark:from-gray-900 dark:via-gray-dark dark:to-gray-900"></div>
        <div class="mx-auto max-w-7xl px-4 py-20 sm:px-6 lg:px-8 lg:py-28">
          <div class="grid items-center gap-12 lg:grid-cols-2">
            <div>
              <span class="inline-flex items-center gap-2 rounded-full bg-brand-100 px-3 py-1 text-xs font-medium text-brand-700 dark:bg-brand-500/15 dark:text-brand-400">
                <app-icon name="printer" [size]="14" /> {{ t('home.heroBadge') }}
              </span>
              <h1 class="mt-5 text-4xl font-bold leading-tight text-heading sm:text-5xl">{{ t('home.heroTitle') }}</h1>
              <p class="mt-5 max-w-lg text-base text-muted">{{ t('home.heroSubtitle') }}</p>
              <div class="mt-8 flex flex-wrap gap-3">
                <a routerLink="/produtos" class="flex h-12 items-center gap-2 rounded-lg bg-brand-500 px-6 text-sm font-medium text-white shadow-theme-md transition hover:bg-brand-600">
                  <app-icon name="shopping-cart" [size]="18" /> {{ t('home.heroCtaPrimary') }}
                </a>
                <a routerLink="/orcamento" class="flex h-12 items-center gap-2 rounded-lg border border-themed px-6 text-sm font-medium text-body transition hover:bg-white dark:hover:bg-gray-800">
                  <app-icon name="file-text" [size]="18" /> {{ t('home.heroCtaSecondary') }}
                </a>
              </div>
              <div class="mt-10 flex gap-8">
                @for (s of stats; track s.key) {
                  <div>
                    <p class="text-2xl font-bold text-heading">{{ s.value }}</p>
                    <p class="text-xs text-muted">{{ t(s.key) }}</p>
                  </div>
                }
              </div>
            </div>
            <div class="relative">
              <img src="https://images.unsplash.com/photo-1558618666-fcd25c85cd64?w=720&h=560&fit=crop&q=70&auto=format" alt="" class="w-full rounded-3xl border border-themed object-cover shadow-theme-xl" />
              <div class="absolute -bottom-5 -left-5 hidden rounded-2xl border border-themed p-4 shadow-theme-lg surface-card sm:block">
                <div class="flex items-center gap-3">
                  <span class="flex h-10 w-10 items-center justify-center rounded-xl bg-success-50 text-success-600 dark:bg-success-500/15">
                    <app-icon name="check-circle" [size]="20" />
                  </span>
                  <div>
                    <p class="text-sm font-semibold text-heading">{{ t('stages.pronto') }}</p>
                    <p class="text-xs text-muted">PED-2042</p>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      <!-- Categories -->
      <section class="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8">
        <div class="text-center">
          <h2 class="text-2xl font-bold text-heading sm:text-3xl">{{ t('home.categoriesTitle') }}</h2>
          <p class="mt-2 text-muted">{{ t('home.categoriesSubtitle') }}</p>
        </div>
        <div class="mt-10 grid grid-cols-2 gap-4 sm:grid-cols-4 lg:grid-cols-7">
          @for (cat of categories; track cat.id) {
            <a
              [routerLink]="['/produtos']"
              [queryParams]="{ cat: cat.id }"
              class="surface-card group flex flex-col items-center gap-3 rounded-2xl border p-5 text-center transition hover:shadow-theme-md"
            >
              <span class="flex h-12 w-12 items-center justify-center rounded-xl text-white transition group-hover:scale-110" [style.backgroundColor]="cat.color">
                <app-icon [name]="cat.icon" [size]="22" />
              </span>
              <span class="text-sm font-medium text-heading">{{ t('categories.' + cat.nameKey) }}</span>
            </a>
          }
        </div>
      </section>

      <!-- Popular products -->
      <section class="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
        <div class="flex items-end justify-between">
          <div>
            <h2 class="text-2xl font-bold text-heading sm:text-3xl">{{ t('home.popularTitle') }}</h2>
            <p class="mt-2 text-muted">{{ t('home.popularSubtitle') }}</p>
          </div>
          <a routerLink="/produtos" class="hidden text-sm font-medium text-brand-600 hover:text-brand-700 sm:block">{{ t('common.viewAll') }}</a>
        </div>
        <div class="mt-8 grid grid-cols-2 gap-5 md:grid-cols-3 lg:grid-cols-4">
          @for (p of popular(); track p.id) {
            <app-product-card [product]="p" />
          }
        </div>
      </section>

      <!-- How it works -->
      <section class="surface-card">
        <div class="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8">
          <div class="text-center">
            <h2 class="text-2xl font-bold text-heading sm:text-3xl">{{ t('home.howTitle') }}</h2>
            <p class="mt-2 text-muted">{{ t('home.howSubtitle') }}</p>
          </div>
          <div class="mt-12 grid gap-8 sm:grid-cols-2 lg:grid-cols-4">
            @for (s of steps; track s.titleKey; let i = $index) {
              <div class="relative text-center">
                <span class="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-brand-50 text-brand-500 dark:bg-brand-500/15">
                  <app-icon [name]="s.icon" [size]="26" />
                </span>
                <span class="absolute right-1/2 top-0 -translate-y-2 translate-x-10 text-xs font-bold text-brand-300">0{{ i + 1 }}</span>
                <h3 class="mt-4 text-base font-semibold text-heading">{{ t(s.titleKey) }}</h3>
                <p class="mt-2 text-sm text-muted">{{ t(s.descKey) }}</p>
              </div>
            }
          </div>
        </div>
      </section>

      <!-- CTA -->
      <section class="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8">
        <div class="overflow-hidden rounded-3xl bg-brand-500 px-8 py-12 text-center text-white sm:px-16">
          <h2 class="text-2xl font-bold sm:text-3xl">{{ t('home.ctaTitle') }}</h2>
          <p class="mx-auto mt-3 max-w-xl text-brand-100">{{ t('home.ctaSubtitle') }}</p>
          <a routerLink="/produtos" class="mt-8 inline-flex h-12 items-center gap-2 rounded-lg bg-white px-8 text-sm font-semibold text-brand-600 transition hover:bg-brand-50">
            {{ t('home.ctaButton') }} <app-icon name="arrow-right" [size]="18" />
          </a>
        </div>
      </section>
    </div>
  `,
})
export class HomePageComponent {
  private print = inject(PrintService);
  readonly categories = CATEGORIES;
  readonly popular = () => this.print.products().filter((p) => p.popular).slice(0, 8);

  readonly stats = [
    { value: '16+', key: 'home.statsProducts' },
    { value: '48k', key: 'home.statsOrders' },
    { value: '3 dias', key: 'home.statsLead' },
  ];

  readonly steps = [
    { icon: 'palette', titleKey: 'home.step1Title', descKey: 'home.step1Desc' },
    { icon: 'upload-cloud', titleKey: 'home.step2Title', descKey: 'home.step2Desc' },
    { icon: 'printer', titleKey: 'home.step3Title', descKey: 'home.step3Desc' },
    { icon: 'truck', titleKey: 'home.step4Title', descKey: 'home.step4Desc' },
  ];

  constructor() {
    usePageTitle();
  }
}
