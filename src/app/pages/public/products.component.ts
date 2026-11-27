import { ChangeDetectionStrategy, Component, computed, inject, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { Router, ActivatedRoute } from '@angular/router';
import { TranslocoModule } from '@jsverse/transloco';
import { PrintService } from '../../core/services/print.service';
import { CATEGORIES } from '../../data/stages';
import { filterProducts, paginate, type ProductFilters } from '../../data/query';
import type { CategoryId } from '../../data/types';
import { ProductCardComponent } from '../../components/print/product-card.component';
import { FilterBarComponent, FILTER_SELECT_CLS } from '../../components/print/filter-bar.component';
import { EmptyStateComponent } from '../../components/ui/empty-state.component';
import { PaginationComponent } from '../../components/ui/pagination.component';
import { usePageTitle } from '../../core/page-title';

const PAGE_SIZE = 8;

@Component({
  selector: 'app-products-page',
  standalone: true,
  imports: [
    FormsModule,
    TranslocoModule,
    ProductCardComponent,
    FilterBarComponent,
    EmptyStateComponent,
    PaginationComponent,
  ],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div class="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8" *transloco="let t">
      <div class="mb-6">
        <h1 class="text-2xl font-bold text-heading">{{ t('products.title') }}</h1>
        <p class="mt-1 text-sm text-muted">{{ t('products.subtitle') }}</p>
      </div>

      <app-filter-bar [query]="query()" (queryChange)="onQuery($event)">
        <select [ngModel]="category()" (ngModelChange)="onCategory($event)" [class]="selectCls" [attr.aria-label]="t('products.filtersCategory')">
          <option value="">{{ t('products.filtersCategory') }}: {{ t('common.all') }}</option>
          @for (c of categories; track c.id) {
            <option [value]="c.id">{{ t('categories.' + c.nameKey) }}</option>
          }
        </select>
        <select [ngModel]="lead()" (ngModelChange)="onLead($event)" [class]="selectCls" [attr.aria-label]="t('products.filtersLead')">
          <option value="">{{ t('products.leadAny') }}</option>
          <option value="2">{{ t('products.leadFast') }}</option>
          <option value="4">{{ t('products.leadMedium') }}</option>
        </select>
        <select [ngModel]="sort()" (ngModelChange)="onSort($event)" [class]="selectCls" [attr.aria-label]="t('products.filtersSort')">
          <option value="popular">{{ t('products.sortPopular') }}</option>
          <option value="price-asc">{{ t('products.sortPriceAsc') }}</option>
          <option value="price-desc">{{ t('products.sortPriceDesc') }}</option>
          <option value="rating">{{ t('products.sortRating') }}</option>
        </select>
      </app-filter-bar>

      <p class="mb-4 text-sm text-muted">{{ t('products.resultsCount', { count: filtered().length }) }}</p>

      @if (paged().items.length === 0) {
        <app-empty-state icon="printer" [title]="t('products.empty')" [description]="t('products.emptyDesc')" />
      } @else {
        <div class="grid grid-cols-2 gap-5 md:grid-cols-3 lg:grid-cols-4">
          @for (p of paged().items; track p.id) {
            <app-product-card [product]="p" />
          }
        </div>
        <div class="mt-10">
          <app-pagination [page]="page()" [totalPages]="paged().totalPages" (pageChange)="page.set($event)" />
        </div>
      }
    </div>
  `,
})
export class ProductsPageComponent {
  private print = inject(PrintService);
  private router = inject(Router);
  private route = inject(ActivatedRoute);

  readonly categories = CATEGORIES;
  readonly selectCls = FILTER_SELECT_CLS;

  readonly query = signal('');
  readonly category = signal<CategoryId | ''>('');
  readonly lead = signal('');
  readonly sort = signal<ProductFilters['sort']>('popular');
  readonly page = signal(1);

  readonly filtered = computed(() =>
    filterProducts(this.print.products(), {
      query: this.query(),
      category: this.category(),
      maxLead: this.lead() ? Number(this.lead()) : undefined,
      sort: this.sort(),
    })
  );

  readonly paged = computed(() => paginate(this.filtered(), this.page(), PAGE_SIZE));

  constructor() {
    usePageTitle('products.title');
    this.route.queryParamMap.subscribe((params) => {
      this.category.set((params.get('cat') as CategoryId) || '');
      this.page.set(1);
    });
  }

  onQuery(v: string) {
    this.query.set(v);
    this.page.set(1);
  }

  onCategory(v: string) {
    this.router.navigate([], {
      relativeTo: this.route,
      queryParams: { cat: v || null },
      queryParamsHandling: 'merge',
      replaceUrl: true,
    });
    this.page.set(1);
  }

  onLead(v: string) {
    this.lead.set(v);
    this.page.set(1);
  }

  onSort(v: string) {
    this.sort.set(v as ProductFilters['sort']);
  }
}
