import { ChangeDetectionStrategy, Component, EventEmitter, Input, Output, computed, inject, signal } from '@angular/core';
import { TranslocoModule, TranslocoService } from '@jsverse/transloco';
import type { Order, OptionType } from '../../data/types';
import { clientById } from '../../data/mock';
import { nextStage } from '../../data/stages';
import { PrintService } from '../../core/services/print.service';
import { UiService } from '../../core/services/ui.service';
import { formatCurrency, formatDate } from '../../lib/format';
import { DrawerComponent } from '../ui/drawer.component';
import { ProductionTimelineComponent } from './production-timeline.component';
import { StageStatusPillComponent } from './status-pill.component';
import { ArtUploadMockComponent, MockArt } from './art-upload-mock.component';
import { IconComponent } from '../ui/icon-base.component';

const SPEC_ORDER: OptionType[] = ['tamanho', 'papel', 'acabamento', 'quantidade'];

@Component({
  selector: 'app-order-drawer',
  standalone: true,
  imports: [
    TranslocoModule,
    DrawerComponent,
    ProductionTimelineComponent,
    StageStatusPillComponent,
    ArtUploadMockComponent,
    IconComponent,
  ],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <ng-container *transloco="let t">
      @if (live(); as o) {
        <app-drawer
          [open]="!!order"
          (closed)="closed.emit()"
          width="lg"
          [title]="o.code"
          [subtitle]="client()?.name"
          [hasFooter]="!!next()"
        >
          <div class="space-y-6">
            <div class="flex items-center justify-between">
              <app-stage-status-pill [stage]="o.stage" />
              <span class="text-sm text-muted">
                {{ t('orders.placedOn', { date: formatDate(o.createdAt, lang()) }) }}
              </span>
            </div>

            <div class="rounded-xl border border-themed p-4">
              <p class="mb-3 text-xs font-semibold uppercase tracking-wide text-muted">{{ t('orders.progress') }}</p>
              <app-production-timeline [current]="o.stage" orientation="vertical" />
            </div>

            <div>
              <p class="mb-2 text-xs font-semibold uppercase tracking-wide text-muted">{{ t('orders.items') }}</p>
              <ul class="space-y-3">
                @for (it of o.items; track $index) {
                  <li class="rounded-xl border border-themed p-4">
                    <div class="flex items-start justify-between gap-3">
                      <p class="text-sm font-medium text-heading">{{ it.name }}</p>
                      <p class="text-sm font-semibold text-heading">{{ formatCurrency(it.unitPrice * it.qty, lang()) }}</p>
                    </div>
                    <div class="mt-2 flex flex-wrap gap-1.5">
                      @for (type of specOrder; track type) {
                        @if (it.specs[type]) {
                          <span class="rounded-md bg-gray-100 px-2 py-0.5 text-xs text-body dark:bg-gray-800">
                            {{ t('optionTypes.' + type) }}: {{ it.specs[type] }}
                          </span>
                        }
                      }
                      <span class="rounded-md bg-gray-100 px-2 py-0.5 text-xs text-body dark:bg-gray-800">
                        {{ t('orders.qty') }}: {{ it.qty.toLocaleString(lang()) }}
                      </span>
                    </div>
                  </li>
                }
              </ul>
            </div>

            <div>
              <p class="mb-2 text-xs font-semibold uppercase tracking-wide text-muted">{{ t('orders.art') }}</p>
              <app-art-upload-mock
                [value]="o.art ? { name: o.art.name, sizeKb: o.art.sizeKb, kind: o.art.kind } : null"
                (changed)="onArtChange(o.id, $event)"
              />
            </div>

            @if (o.notes) {
              <div class="rounded-xl border border-warning-200 bg-warning-50 p-4 text-sm text-warning-700 dark:border-warning-500/30 dark:bg-warning-500/10 dark:text-warning-500">
                <p class="font-medium">{{ t('orders.notes') }}</p>
                <p class="mt-1">{{ o.notes }}</p>
              </div>
            }

            <div class="flex items-center justify-between border-t border-themed pt-4">
              <span class="text-sm text-muted">{{ t('orders.total') }}</span>
              <span class="text-xl font-bold text-brand-600 dark:text-brand-400">{{ formatCurrency(o.total, lang()) }}</span>
            </div>
          </div>

          @if (next(); as nx) {
            <button
              drawerFooter
              type="button"
              (click)="advanceOrder(o.id, nx)"
              class="flex h-11 w-full items-center justify-center gap-2 rounded-lg bg-brand-500 text-sm font-medium text-white transition hover:bg-brand-600"
            >
              <app-icon name="arrow-right" [size]="16" />
              {{ t('production.advanceTo', { stage: t('stages.' + nx) }) }}
            </button>
          }
        </app-drawer>
      } @else {
        <app-drawer [open]="false" (closed)="closed.emit()" />
      }
    </ng-container>
  `,
})
export class OrderDrawerComponent {
  private print = inject(PrintService);
  private ui = inject(UiService);
  private transloco = inject(TranslocoService);

  readonly lang = signal(this.transloco.getActiveLang());
  readonly formatCurrency = formatCurrency;
  readonly formatDate = formatDate;
  readonly specOrder = SPEC_ORDER;

  @Input() set order(v: Order | null) {
    this._order.set(v);
  }
  get order() {
    return this._order();
  }
  private _order = signal<Order | null>(null);

  @Output() closed = new EventEmitter<void>();

  /** Always read the live order from the store so stage advances re-render. */
  readonly live = computed(() => {
    const o = this._order();
    if (!o) return null;
    return this.print.orders().find((x) => x.id === o.id) ?? o;
  });
  readonly client = computed(() => {
    const o = this.live();
    return o ? clientById(o.clientId) : undefined;
  });
  readonly next = computed(() => {
    const o = this.live();
    return o ? nextStage(o.stage) : null;
  });

  constructor() {
    this.transloco.langChanges$.subscribe((l) => this.lang.set(l));
  }

  advanceOrder(id: number, next: string) {
    this.print.advanceProductionStatus(id);
    this.ui.notifySuccess(this.transloco.translate('production.advancedTo', { stage: this.transloco.translate('stages.' + next) }));
  }

  onArtChange(id: number, art: MockArt | null) {
    if (art) {
      this.print.attachArt(id, art.name, art.kind, art.sizeKb);
      this.ui.notifySuccess(this.transloco.translate('art.attached'));
    }
  }
}
