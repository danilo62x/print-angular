import { ChangeDetectionStrategy, Component, Input, computed, signal } from '@angular/core';
import { TranslocoModule } from '@jsverse/transloco';
import { PRODUCTION_STAGES, stageIndex } from '../../data/stages';
import type { ProductionStage } from '../../data/types';
import { IconComponent } from '../ui/icon-base.component';

type Orientation = 'horizontal' | 'vertical';

/** Stage progress timeline for an order (arte → ... → entregue). */
@Component({
  selector: 'app-production-timeline',
  standalone: true,
  imports: [TranslocoModule, IconComponent],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <ng-container *transloco="let t">
      @if (orientation === 'vertical') {
        <ol class="relative space-y-5 pl-2">
          @for (stage of stages; track stage.id; let i = $index) {
            <li class="relative flex items-start gap-3">
              @if (i < stages.length - 1) {
                <span
                  class="absolute left-[15px] top-8 h-[calc(100%+4px)] w-0.5"
                  [style.backgroundColor]="i < currentIdx() ? stage.color : 'var(--tx-border)'"
                ></span>
              }
              <span
                class="z-10 flex h-8 w-8 shrink-0 items-center justify-center rounded-full border-2"
                [style.borderColor]="i <= currentIdx() ? stage.color : 'var(--tx-border)'"
                [style.backgroundColor]="i < currentIdx() ? stage.color : 'var(--tx-card-bg)'"
                [style.color]="i < currentIdx() ? '#fff' : i === currentIdx() ? stage.color : 'var(--tx-text-muted)'"
              >
                <app-icon [name]="i < currentIdx() ? 'check' : stage.icon" [size]="15" />
              </span>
              <div class="pt-1">
                <p [class]="'text-sm font-medium ' + (i === currentIdx() ? 'text-heading' : 'text-body')">
                  {{ t('stages.' + stage.nameKey) }}
                </p>
                @if (i === currentIdx()) {
                  <p class="text-xs text-muted">{{ t('production.currentStage') }}</p>
                }
              </div>
            </li>
          }
        </ol>
      } @else {
        <div class="flex items-center">
          @for (stage of stages; track stage.id; let i = $index) {
            <div class="flex flex-1 items-center last:flex-none">
              <div class="flex flex-col items-center gap-1.5">
                <span
                  class="flex h-8 w-8 items-center justify-center rounded-full border-2"
                  [style.borderColor]="i <= currentIdx() ? stage.color : 'var(--tx-border)'"
                  [style.backgroundColor]="i < currentIdx() ? stage.color : 'var(--tx-card-bg)'"
                  [style.color]="i < currentIdx() ? '#fff' : i === currentIdx() ? stage.color : 'var(--tx-text-muted)'"
                >
                  <app-icon [name]="i < currentIdx() ? 'check' : stage.icon" [size]="14" />
                </span>
                <span [class]="'text-[11px] font-medium ' + (i === currentIdx() ? 'text-heading' : 'text-muted')">
                  {{ t('stages.' + stage.nameKey) }}
                </span>
              </div>
              @if (i < stages.length - 1) {
                <span
                  class="mx-1 mb-5 h-0.5 flex-1"
                  [style.backgroundColor]="i < currentIdx() ? stage.color : 'var(--tx-border)'"
                ></span>
              }
            </div>
          }
        </div>
      }
    </ng-container>
  `,
})
export class ProductionTimelineComponent {
  readonly stages = PRODUCTION_STAGES;

  @Input({ required: true }) set current(v: ProductionStage) {
    this._current.set(v);
  }
  private _current = signal<ProductionStage>('arte');
  @Input() orientation: Orientation = 'horizontal';

  readonly currentIdx = computed(() => stageIndex(this._current()));
}
