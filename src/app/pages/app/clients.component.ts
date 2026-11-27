import {
  ChangeDetectionStrategy,
  Component,
  TemplateRef,
  ViewChild,
  computed,
  inject,
  signal,
} from '@angular/core';
import { TranslocoModule, TranslocoService } from '@jsverse/transloco';
import { PrintService } from '../../core/services/print.service';
import { ordersForClient } from '../../data/query';
import { formatCurrency, formatDate } from '../../lib/format';
import type { Client } from '../../data/types';
import { PageHeaderComponent } from '../../components/app/page-header.component';
import { DataTableComponent, DataColumn } from '../../components/ui/data-table.component';
import { ModalComponent } from '../../components/ui/modal.component';
import { AvatarComponent } from '../../components/ui/avatar.component';
import { BadgeComponent } from '../../components/ui/badge.component';
import { StageStatusPillComponent } from '../../components/print/status-pill.component';
import { IconComponent } from '../../components/ui/icon-base.component';
import { usePageTitle } from '../../core/page-title';

@Component({
  selector: 'app-clients-page',
  standalone: true,
  imports: [
    TranslocoModule,
    PageHeaderComponent,
    DataTableComponent,
    ModalComponent,
    AvatarComponent,
    BadgeComponent,
    StageStatusPillComponent,
    IconComponent,
  ],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <ng-container *transloco="let t">
      <app-page-header [title]="t('clients.title')" [subtitle]="t('clients.subtitle')" />

      <app-data-table [columns]="columns()" [data]="print.clients()" [pageSize]="10" />

      <app-modal [open]="!!active()" (closed)="active.set(null)" [title]="active()?.name" [subtitle]="active()?.email" size="lg">
        @if (active(); as c) {
          <div class="space-y-5">
            <div class="flex flex-wrap items-center gap-4">
              <app-avatar [src]="c.avatar" [name]="c.name" size="lg" />
              <div class="flex-1">
                <div class="flex flex-wrap gap-2">
                  <app-badge [color]="c.type === 'empresa' ? 'brand' : 'gray'">
                    {{ c.type === 'empresa' ? t('clients.typeCompany') : t('clients.typePerson') }}
                  </app-badge>
                  <app-badge color="gray" icon="map-pin">{{ c.city }}</app-badge>
                </div>
                <p class="mt-2 text-sm text-muted">{{ c.phone }} · {{ c.company }}</p>
              </div>
              <div class="rounded-xl border border-themed px-4 py-2 text-right">
                <p class="text-xs text-muted">{{ t('clients.totalSpent') }}</p>
                <p class="text-lg font-bold text-brand-600 dark:text-brand-400">{{ formatCurrency(totalSpent(), lang()) }}</p>
              </div>
            </div>

            <div>
              <p class="mb-3 text-xs font-semibold uppercase tracking-wide text-muted">{{ t('clients.clientOrders') }}</p>
              @if (clientOrders().length === 0) {
                <p class="rounded-xl border border-dashed border-themed py-6 text-center text-sm text-muted">{{ t('clients.noOrders') }}</p>
              } @else {
                <ul class="space-y-2">
                  @for (o of clientOrders(); track o.id) {
                    <li class="flex items-center justify-between rounded-xl border border-themed p-3">
                      <div>
                        <p class="text-sm font-medium text-heading">{{ o.code }}</p>
                        <p class="text-xs text-muted">{{ o.items[0].name }} · {{ formatDate(o.createdAt, lang()) }}</p>
                      </div>
                      <div class="flex items-center gap-3">
                        <app-stage-status-pill [stage]="o.stage" size="sm" />
                        <span class="text-sm font-semibold text-heading">{{ formatCurrency(o.total, lang()) }}</span>
                      </div>
                    </li>
                  }
                </ul>
              }
            </div>
          </div>
        }
      </app-modal>

      <ng-template #nameCell let-c>
        <div class="flex items-center gap-3">
          <app-avatar [src]="c.avatar" [name]="c.name" size="sm" />
          <span class="font-medium text-heading">{{ c.name }}</span>
        </div>
      </ng-template>
      <ng-template #contactCell let-c>
        <div>
          <p class="text-body">{{ c.email }}</p>
          <p class="text-xs text-muted">{{ c.phone }}</p>
        </div>
      </ng-template>
      <ng-template #typeCell let-c>
        <app-badge [color]="c.type === 'empresa' ? 'brand' : 'gray'">
          {{ c.type === 'empresa' ? t('clients.typeCompany') : t('clients.typePerson') }}
        </app-badge>
      </ng-template>
      <ng-template #cityCell let-c><span class="text-muted">{{ c.city }}</span></ng-template>
      <ng-template #ordersCell let-c><span class="text-muted">{{ orderCount()[c.id] || 0 }}</span></ng-template>
      <ng-template #actionsCell let-c>
        <button
          type="button"
          (click)="active.set(c)"
          class="inline-flex items-center gap-1 rounded-lg border border-themed px-3 py-1.5 text-xs font-medium text-body transition hover:border-brand-300 hover:text-brand-600"
        >
          <app-icon name="eye" [size]="14" /> {{ t('clients.view') }}
        </button>
      </ng-template>
    </ng-container>
  `,
})
export class ClientsPageComponent {
  print = inject(PrintService);
  private transloco = inject(TranslocoService);

  readonly lang = signal(this.transloco.getActiveLang());
  readonly formatCurrency = formatCurrency;
  readonly formatDate = formatDate;

  readonly active = signal<Client | null>(null);

  readonly clientOrders = computed(() => {
    const c = this.active();
    return c ? ordersForClient(this.print.orders(), c.id) : [];
  });
  readonly totalSpent = computed(() => this.clientOrders().reduce((s, o) => s + o.total, 0));

  readonly orderCount = computed(() => {
    const map: Record<number, number> = {};
    for (const o of this.print.orders()) map[o.clientId] = (map[o.clientId] ?? 0) + 1;
    return map;
  });

  @ViewChild('nameCell', { static: true }) nameCell!: TemplateRef<{ $implicit: Client }>;
  @ViewChild('contactCell', { static: true }) contactCell!: TemplateRef<{ $implicit: Client }>;
  @ViewChild('typeCell', { static: true }) typeCell!: TemplateRef<{ $implicit: Client }>;
  @ViewChild('cityCell', { static: true }) cityCell!: TemplateRef<{ $implicit: Client }>;
  @ViewChild('ordersCell', { static: true }) ordersCell!: TemplateRef<{ $implicit: Client }>;
  @ViewChild('actionsCell', { static: true }) actionsCell!: TemplateRef<{ $implicit: Client }>;

  readonly columns = computed<DataColumn<Client>[]>(() => {
    this.lang();
    const t = (k: string) => this.transloco.translate(k);
    return [
      { key: 'name', header: t('clients.name'), cell: this.nameCell },
      { key: 'contact', header: t('clients.contact'), accessor: (c) => c.email, cell: this.contactCell },
      { key: 'type', header: t('clients.type'), cell: this.typeCell },
      { key: 'city', header: t('clients.city'), cell: this.cityCell },
      { key: 'orders', header: t('clients.orders'), accessor: (c) => this.orderCount()[c.id] ?? 0, cell: this.ordersCell },
      { key: 'actions', header: '', sortable: false, align: 'right', accessor: () => '', cell: this.actionsCell },
    ];
  });

  constructor() {
    usePageTitle('clients.title');
    this.transloco.langChanges$.subscribe((l) => this.lang.set(l));
  }
}
