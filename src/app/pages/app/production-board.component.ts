import { ChangeDetectionStrategy, Component, computed, inject, signal } from '@angular/core';
import { TranslocoModule, TranslocoService } from '@jsverse/transloco';
import { PrintService } from '../../core/services/print.service';
import { UiService } from '../../core/services/ui.service';
import { PRODUCTION_STAGES, nextStage } from '../../data/stages';
import { ordersByStage } from '../../data/query';
import type { Order } from '../../data/types';
import { PageHeaderComponent } from '../../components/app/page-header.component';
import { ProductionCardComponent } from '../../components/print/production-card.component';
import { OrderDrawerComponent } from '../../components/print/order-drawer.component';
import { IconComponent } from '../../components/ui/icon-base.component';
import { usePageTitle } from '../../core/page-title';

@Component({
  selector: 'app-production-board-page',
  standalone: true,
  imports: [
    TranslocoModule,
    PageHeaderComponent,
    ProductionCardComponent,
    OrderDrawerComponent,
    IconComponent,
  ],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <ng-container *transloco="let t">
      <app-page-header [title]="t('production.title')" [subtitle]="t('production.subtitle')" />

      <div class="flex gap-4 overflow-x-auto pb-4">
        @for (stage of stages; track stage.id) {
          <div class="flex w-72 shrink-0 flex-col rounded-2xl border border-themed surface-card p-3">
            <div class="mb-3 flex items-center justify-between">
              <div class="flex items-center gap-2">
                <span class="flex h-7 w-7 items-center justify-center rounded-lg text-white" [style.backgroundColor]="stage.color">
                  <app-icon [name]="stage.icon" [size]="15" />
                </span>
                <span class="text-sm font-semibold text-heading">{{ t('stages.' + stage.nameKey) }}</span>
              </div>
              <span class="rounded-full bg-gray-100 px-2 py-0.5 text-xs font-medium text-muted dark:bg-gray-800">
                {{ (grouped()[stage.id] || []).length }}
              </span>
            </div>

            <div class="flex flex-1 flex-col gap-2.5 overflow-y-auto no-scrollbar" style="min-height: 100px">
              @for (order of grouped()[stage.id] || []; track order.id) {
                <app-production-card [order]="order" (advance)="handleAdvance($event)" (open)="active.set($event)" />
              }
              @if ((grouped()[stage.id] || []).length === 0) {
                <div class="flex flex-1 items-center justify-center rounded-xl border border-dashed border-themed py-8 text-center text-xs text-muted">
                  {{ t('production.emptyColumn') }}
                </div>
              }
            </div>
          </div>
        }
      </div>

      <app-order-drawer [order]="active()" (closed)="active.set(null)" />
    </ng-container>
  `,
})
export class ProductionBoardPageComponent {
  private print = inject(PrintService);
  private ui = inject(UiService);
  private transloco = inject(TranslocoService);

  readonly stages = PRODUCTION_STAGES;
  readonly active = signal<Order | null>(null);

  readonly grouped = computed(() => ordersByStage(this.print.orders()));

  constructor() {
    usePageTitle('production.title');
  }

  handleAdvance(id: number) {
    const order = this.print.orders().find((o) => o.id === id);
    const next = order ? nextStage(order.stage) : null;
    this.print.advanceProductionStatus(id);
    if (next) {
      this.ui.notifySuccess(
        this.transloco.translate('production.advancedTo', { stage: this.transloco.translate('stages.' + next) })
      );
    }
  }
}
