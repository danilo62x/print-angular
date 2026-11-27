import { ChangeDetectionStrategy, Component, computed, inject, signal } from '@angular/core';
import { RouterLink } from '@angular/router';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { FormsModule } from '@angular/forms';
import { TranslocoModule, TranslocoService } from '@jsverse/transloco';
import { CartService } from '../../core/services/cart.service';
import { PrintService } from '../../core/services/print.service';
import { UiService } from '../../core/services/ui.service';
import { getCategory } from '../../data/stages';
import { computePrice, defaultSelection, selectedQty } from '../../data/query';
import { productImages } from '../../data/mock';
import { formatCurrency } from '../../lib/format';
import type { OptionType } from '../../data/types';
import { OptionPickerComponent } from '../../components/print/option-picker.component';
import { EmptyStateComponent } from '../../components/ui/empty-state.component';
import { FormFieldComponent } from '../../components/ui/form-field.component';
import { IconComponent } from '../../components/ui/icon-base.component';
import { usePageTitle } from '../../core/page-title';

const SPEC_TYPES: OptionType[] = ['tamanho', 'papel', 'acabamento', 'quantidade'];

@Component({
  selector: 'app-quote-page',
  standalone: true,
  imports: [
    RouterLink,
    FormsModule,
    ReactiveFormsModule,
    TranslocoModule,
    OptionPickerComponent,
    EmptyStateComponent,
    FormFieldComponent,
    IconComponent,
  ],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div class="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8" *transloco="let t">
      <div class="mb-6">
        <h1 class="text-2xl font-bold text-heading">{{ t('quote.title') }}</h1>
        <p class="mt-1 text-sm text-muted">{{ t('quote.subtitle') }}</p>
      </div>

      <div class="grid gap-8 lg:grid-cols-3">
        <!-- Left: estimator + items -->
        <div class="space-y-8 lg:col-span-2">
          <!-- Inline estimator -->
          <div class="surface-card rounded-2xl border p-5">
            <h2 class="text-base font-semibold text-heading">{{ t('quote.estimate') }}</h2>
            <div class="mt-4 space-y-4">
              <div>
                <label class="mb-1.5 block text-sm font-medium text-heading">{{ t('quote.product') }}</label>
                <select
                  [ngModel]="productId()"
                  (ngModelChange)="chooseProduct($event)"
                  class="focus-ring w-full rounded-lg border border-themed bg-transparent px-3.5 py-2.5 text-sm text-body"
                >
                  <option [ngValue]="''">{{ t('quote.selectProduct') }}</option>
                  @for (p of print.products(); track p.id) {
                    <option [ngValue]="p.id">{{ p.name }}</option>
                  }
                </select>
              </div>

              @if (estimator(); as est) {
                <app-option-picker [product]="est" [selected]="selected()" (changed)="onOptionChange($event)" />
                <div class="flex items-center justify-between rounded-xl border border-themed bg-brand-50/60 p-4 dark:bg-brand-500/10">
                  <div>
                    <p class="text-xs text-muted">{{ t('product.estimatedTotal') }}</p>
                    <p class="text-2xl font-bold text-brand-600 dark:text-brand-400">{{ formatCurrency(estimate(), lang()) }}</p>
                  </div>
                  <button
                    type="button"
                    (click)="addEstimate()"
                    class="flex h-10 items-center gap-2 rounded-lg bg-brand-500 px-4 text-sm font-medium text-white transition hover:bg-brand-600"
                  >
                    <app-icon name="plus" [size]="16" /> {{ t('quote.addEstimate') }}
                  </button>
                </div>
              }
            </div>
          </div>

          <!-- Items -->
          <div class="surface-card rounded-2xl border p-5">
            <h2 class="text-base font-semibold text-heading">{{ t('quote.cartTitle') }}</h2>
            @if (cart.items().length === 0) {
              <app-empty-state icon="shopping-cart" [title]="t('quote.cartEmpty')" [description]="t('quote.cartEmptyDesc')">
                <a routerLink="/produtos" class="rounded-lg bg-brand-500 px-4 py-2 text-sm font-medium text-white hover:bg-brand-600">
                  {{ t('quote.browseProducts') }}
                </a>
              </app-empty-state>
            } @else {
              <ul class="mt-4 space-y-3">
                @for (it of cart.items(); track it.id) {
                  <li class="flex gap-3 rounded-xl border border-themed p-3">
                    <img [src]="it.image" alt="" class="h-16 w-16 shrink-0 rounded-lg object-cover" />
                    <div class="min-w-0 flex-1">
                      <p class="text-sm font-medium text-heading">{{ it.name }}</p>
                      <div class="mt-1 flex flex-wrap gap-1">
                        @for (type of specTypes; track type) {
                          @if (it.specs[type]) {
                            <span class="rounded bg-gray-100 px-1.5 py-0.5 text-[11px] text-body dark:bg-gray-800">{{ it.specs[type] }}</span>
                          }
                        }
                      </div>
                      <p class="mt-1 text-xs text-muted">
                        {{ t('categories.' + catName(it.category)) }} · {{ it.qty.toLocaleString(lang()) }} un
                      </p>
                    </div>
                    <div class="flex flex-col items-end justify-between">
                      <span class="text-sm font-bold text-heading">{{ formatCurrency(it.price, lang()) }}</span>
                      <button
                        type="button"
                        (click)="cart.remove(it.id)"
                        class="text-gray-400 transition hover:text-error-500"
                        [attr.aria-label]="t('quote.removeItem')"
                      >
                        <app-icon name="trash" [size]="16" />
                      </button>
                    </div>
                  </li>
                }
              </ul>
            }
          </div>
        </div>

        <!-- Right: summary + contact -->
        <div class="space-y-6">
          <div class="surface-card rounded-2xl border p-5">
            <h2 class="text-base font-semibold text-heading">{{ t('quote.summary') }}</h2>
            <div class="mt-4 flex items-center justify-between border-t border-themed pt-4">
              <span class="text-sm text-muted">{{ t('quote.itemsTotal') }}</span>
              <span class="text-xl font-bold text-brand-600 dark:text-brand-400">{{ formatCurrency(cart.total(), lang()) }}</span>
            </div>
          </div>

          <div class="surface-card rounded-2xl border p-5">
            <h2 class="text-base font-semibold text-heading">{{ t('quote.contactData') }}</h2>
            <form class="mt-4 space-y-4" [formGroup]="form" (ngSubmit)="submit()">
              <app-form-field name="name" [label]="t('quote.name')" [control]="$any(form.controls.name)" [errorText]="t('quote.errors.name')" />
              <app-form-field name="email" type="email" [label]="t('quote.email')" [control]="$any(form.controls.email)" [errorText]="t('quote.errors.email')" />
              <app-form-field name="phone" [label]="t('quote.phone')" [control]="$any(form.controls.phone)" />
              <app-form-field name="message" control-type="textarea" [rows]="3" [label]="t('quote.message')" [placeholder]="t('quote.messagePlaceholder')" [control]="$any(form.controls.message)" />
              <button
                type="submit"
                class="flex h-11 w-full items-center justify-center gap-2 rounded-lg bg-brand-500 text-sm font-medium text-white transition hover:bg-brand-600"
              >
                <app-icon name="file-text" [size]="16" /> {{ t('quote.submit') }}
              </button>
            </form>
          </div>
        </div>
      </div>
    </div>
  `,
})
export class QuotePageComponent {
  cart = inject(CartService);
  print = inject(PrintService);
  private ui = inject(UiService);
  private fb = inject(FormBuilder);
  private transloco = inject(TranslocoService);

  readonly lang = signal(this.transloco.getActiveLang());
  readonly formatCurrency = formatCurrency;
  readonly specTypes = SPEC_TYPES;

  readonly productId = signal<number | ''>('');
  readonly selected = signal<Partial<Record<OptionType, string>>>({});

  readonly estimator = computed(() => this.print.products().find((p) => p.id === this.productId()));
  readonly estimate = computed(() => {
    const e = this.estimator();
    return e ? computePrice(e, this.selected()) : 0;
  });

  readonly form = this.fb.nonNullable.group({
    name: ['', Validators.required],
    email: ['', [Validators.required, Validators.email]],
    phone: [''],
    message: [''],
  });

  constructor() {
    usePageTitle('quote.title');
    this.transloco.langChanges$.subscribe((l) => this.lang.set(l));
  }

  catName(id: string) {
    return getCategory(id as any).nameKey;
  }

  chooseProduct(id: number | '') {
    this.productId.set(id);
    const p = this.print.products().find((pr) => pr.id === id);
    this.selected.set(p ? defaultSelection(p) : {});
  }

  onOptionChange(e: { type: OptionType; value: string }) {
    this.selected.update((s) => ({ ...s, [e.type]: e.value }));
  }

  addEstimate() {
    const e = this.estimator();
    if (!e) return;
    this.cart.add({
      productId: e.id,
      slug: e.slug,
      name: e.name,
      category: e.category,
      image: productImages(e.imageSeed, 1)[0],
      specs: this.selected(),
      qty: selectedQty(e, this.selected()),
      price: computePrice(e, this.selected()),
    });
    this.ui.notifySuccess(this.transloco.translate('quote.estimateAdded'));
  }

  submit() {
    if (this.form.invalid) {
      this.form.markAllAsTouched();
      return;
    }
    this.ui.notifySuccess(this.transloco.translate('quote.submitted'));
    this.form.reset();
  }
}
