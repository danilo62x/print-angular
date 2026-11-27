import {
  ChangeDetectionStrategy,
  Component,
  TemplateRef,
  ViewChild,
  computed,
  inject,
  signal,
} from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { TranslocoModule, TranslocoService } from '@jsverse/transloco';
import { PrintService } from '../../core/services/print.service';
import { UiService } from '../../core/services/ui.service';
import { CATEGORIES, getCategory } from '../../data/stages';
import { formatCurrency } from '../../lib/format';
import type { CategoryId, Product } from '../../data/types';
import { PageHeaderComponent } from '../../components/app/page-header.component';
import { DataTableComponent, DataColumn } from '../../components/ui/data-table.component';
import { ModalComponent } from '../../components/ui/modal.component';
import { FormFieldComponent } from '../../components/ui/form-field.component';
import { BadgeComponent } from '../../components/ui/badge.component';
import { IconComponent } from '../../components/ui/icon-base.component';
import { usePageTitle } from '../../core/page-title';

@Component({
  selector: 'app-products-admin-page',
  standalone: true,
  imports: [
    ReactiveFormsModule,
    TranslocoModule,
    PageHeaderComponent,
    DataTableComponent,
    ModalComponent,
    FormFieldComponent,
    BadgeComponent,
    IconComponent,
  ],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <ng-container *transloco="let t">
      <app-page-header [title]="t('productsAdmin.title')" [subtitle]="t('productsAdmin.subtitle')" [hasAction]="true">
        <button
          type="button"
          (click)="openNew()"
          class="flex h-10 items-center gap-2 rounded-lg bg-brand-500 px-4 text-sm font-medium text-white transition hover:bg-brand-600"
        >
          <app-icon name="plus" [size]="16" /> {{ t('productsAdmin.new') }}
        </button>
      </app-page-header>

      <app-data-table [columns]="columns()" [data]="print.products()" [pageSize]="10" />

      <app-modal
        [open]="modalOpen()"
        (closed)="modalOpen.set(false)"
        [title]="editing() ? t('productsAdmin.editModalTitle') : t('productsAdmin.newModalTitle')"
        size="md"
      >
        <form class="space-y-4" [formGroup]="form" (ngSubmit)="submit()">
          <app-form-field name="name" [label]="t('productsAdmin.name')" [control]="$any(form.controls.name)" [errorText]="t('productsAdmin.errors.name')" />
          <div class="grid grid-cols-2 gap-4">
            <app-form-field name="category" control-type="select" [label]="t('productsAdmin.category')" [control]="$any(form.controls.category)">
              @for (c of categories; track c.id) {
                <option [value]="c.id">{{ t('categories.' + c.nameKey) }}</option>
              }
            </app-form-field>
            <app-form-field name="leadDays" type="number" [min]="1" [label]="t('productsAdmin.leadDays')" [control]="$any(form.controls.leadDays)" />
          </div>
          <app-form-field name="basePrice" type="number" [min]="0" [label]="t('productsAdmin.basePrice')" [control]="$any(form.controls.basePrice)" [errorText]="t('productsAdmin.errors.price')" />
          <app-form-field name="description" control-type="textarea" [rows]="3" [label]="t('quote.message')" [control]="$any(form.controls.description)" />
          <div class="flex justify-end gap-2 pt-2">
            <button type="button" (click)="modalOpen.set(false)" class="rounded-lg border border-themed px-4 py-2 text-sm font-medium text-body hover:bg-gray-50 dark:hover:bg-gray-800">
              {{ t('common.cancel') }}
            </button>
            <button type="submit" class="rounded-lg bg-brand-500 px-4 py-2 text-sm font-medium text-white hover:bg-brand-600">
              {{ t('common.save') }}
            </button>
          </div>
        </form>
      </app-modal>

      <ng-template #nameCell let-p><span class="font-medium text-heading">{{ p.name }}</span></ng-template>
      <ng-template #categoryCell let-p>
        <app-badge color="gray" [icon]="getCategory(p.category).icon">{{ t('categories.' + getCategory(p.category).nameKey) }}</app-badge>
      </ng-template>
      <ng-template #priceCell let-p><span class="font-semibold text-heading">{{ formatCurrency(p.basePrice, lang()) }}</span></ng-template>
      <ng-template #leadCell let-p><span class="text-muted">{{ p.leadDays }}</span></ng-template>
      <ng-template #optionsCell let-p><span class="text-muted">{{ p.optionGroups.length }}</span></ng-template>
      <ng-template #actionsCell let-p>
        <div class="flex items-center gap-1">
          <button type="button" (click)="openEdit(p)" class="flex h-8 w-8 items-center justify-center rounded-lg border border-themed text-muted transition hover:text-brand-600" [attr.aria-label]="t('common.edit')">
            <app-icon name="edit" [size]="15" />
          </button>
          <button type="button" (click)="remove(p)" class="flex h-8 w-8 items-center justify-center rounded-lg border border-themed text-muted transition hover:text-error-500" [attr.aria-label]="t('common.delete')">
            <app-icon name="trash" [size]="15" />
          </button>
        </div>
      </ng-template>
    </ng-container>
  `,
})
export class ProductsAdminPageComponent {
  print = inject(PrintService);
  private ui = inject(UiService);
  private fb = inject(FormBuilder);
  private transloco = inject(TranslocoService);

  readonly lang = signal(this.transloco.getActiveLang());
  readonly formatCurrency = formatCurrency;
  readonly getCategory = getCategory;
  readonly categories = CATEGORIES;

  readonly modalOpen = signal(false);
  readonly editing = signal<Product | null>(null);

  readonly form = this.fb.nonNullable.group({
    name: ['', Validators.required],
    category: ['cartao-visita' as CategoryId],
    basePrice: [0, [Validators.required, Validators.min(0)]],
    leadDays: [3],
    description: [''],
  });

  @ViewChild('nameCell', { static: true }) nameCell!: TemplateRef<{ $implicit: Product }>;
  @ViewChild('categoryCell', { static: true }) categoryCell!: TemplateRef<{ $implicit: Product }>;
  @ViewChild('priceCell', { static: true }) priceCell!: TemplateRef<{ $implicit: Product }>;
  @ViewChild('leadCell', { static: true }) leadCell!: TemplateRef<{ $implicit: Product }>;
  @ViewChild('optionsCell', { static: true }) optionsCell!: TemplateRef<{ $implicit: Product }>;
  @ViewChild('actionsCell', { static: true }) actionsCell!: TemplateRef<{ $implicit: Product }>;

  readonly columns = computed<DataColumn<Product>[]>(() => {
    this.lang();
    const t = (k: string) => this.transloco.translate(k);
    return [
      { key: 'name', header: t('productsAdmin.name'), cell: this.nameCell },
      { key: 'category', header: t('productsAdmin.category'), cell: this.categoryCell },
      { key: 'basePrice', header: t('productsAdmin.basePrice'), cell: this.priceCell },
      { key: 'leadDays', header: t('productsAdmin.leadDays'), cell: this.leadCell },
      { key: 'options', header: t('productsAdmin.options'), sortable: false, accessor: (p) => p.optionGroups.length, cell: this.optionsCell },
      { key: 'actions', header: '', sortable: false, align: 'right', accessor: () => '', cell: this.actionsCell },
    ];
  });

  constructor() {
    usePageTitle('productsAdmin.title');
    this.transloco.langChanges$.subscribe((l) => this.lang.set(l));
  }

  openNew() {
    this.editing.set(null);
    this.form.reset({ name: '', category: 'cartao-visita', basePrice: 0, leadDays: 3, description: '' });
    this.modalOpen.set(true);
  }

  openEdit(p: Product) {
    this.editing.set(p);
    this.form.reset({
      name: p.name,
      category: p.category,
      basePrice: p.basePrice,
      leadDays: p.leadDays,
      description: p.description,
    });
    this.modalOpen.set(true);
  }

  remove(p: Product) {
    this.print.removeProduct(p.id);
    this.ui.notifySuccess(this.transloco.translate('productsAdmin.deleted'));
  }

  submit() {
    if (this.form.invalid) {
      this.form.markAllAsTouched();
      return;
    }
    const v = this.form.getRawValue();
    const editing = this.editing();
    if (editing) {
      this.print.updateProduct(editing.id, {
        name: v.name,
        category: v.category,
        basePrice: Number(v.basePrice),
        leadDays: Number(v.leadDays),
        description: v.description,
      });
      this.ui.notifySuccess(this.transloco.translate('productsAdmin.updated'));
    } else {
      this.print.addProduct({
        slug: v.name.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, ''),
        name: v.name,
        category: v.category,
        description: v.description,
        imageSeed: `new-${Date.now()}`,
        basePrice: Number(v.basePrice),
        leadDays: Number(v.leadDays),
        rating: 5,
        reviews: 0,
        popular: false,
        optionGroups: [],
      });
      this.ui.notifySuccess(this.transloco.translate('productsAdmin.created'));
    }
    this.modalOpen.set(false);
  }
}
