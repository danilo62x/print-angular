import { ChangeDetectionStrategy, Component, Input, computed, signal } from '@angular/core';
import { TranslocoModule } from '@jsverse/transloco';
import { getStage, getQuoteStatus } from '../../data/stages';
import type { ProductionStage, QuoteStatus } from '../../data/types';

type Size = 'sm' | 'md';

/** Colored pill for an order's production stage. */
@Component({
  selector: 'app-stage-status-pill',
  standalone: true,
  imports: [TranslocoModule],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <span
      *transloco="let t"
      [class]="'inline-flex items-center gap-1.5 rounded-full font-medium ' + pad()"
      [style.backgroundColor]="def().color + '1f'"
      [style.color]="def().color"
    >
      <span class="h-1.5 w-1.5 rounded-full" [style.backgroundColor]="def().color"></span>
      {{ t('stages.' + def().nameKey) }}
    </span>
  `,
})
export class StageStatusPillComponent {
  @Input({ required: true }) set stage(v: ProductionStage) {
    this._stage.set(v);
  }
  private _stage = signal<ProductionStage>('arte');
  @Input() set size(v: Size) {
    this._size.set(v);
  }
  private _size = signal<Size>('md');

  readonly def = computed(() => getStage(this._stage()));
  readonly pad = computed(() => (this._size() === 'sm' ? 'px-2 py-0.5 text-[11px]' : 'px-2.5 py-1 text-xs'));
}

/** Colored pill for a quote status. */
@Component({
  selector: 'app-quote-status-pill',
  standalone: true,
  imports: [TranslocoModule],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <span
      *transloco="let t"
      [class]="'inline-flex items-center gap-1.5 rounded-full font-medium ' + pad()"
      [style.backgroundColor]="def().color + '1f'"
      [style.color]="def().color"
    >
      <span class="h-1.5 w-1.5 rounded-full" [style.backgroundColor]="def().color"></span>
      {{ t('quoteStatus.' + def().nameKey) }}
    </span>
  `,
})
export class QuoteStatusPillComponent {
  @Input({ required: true }) set status(v: QuoteStatus) {
    this._status.set(v);
  }
  private _status = signal<QuoteStatus>('novo');
  @Input() set size(v: Size) {
    this._size.set(v);
  }
  private _size = signal<Size>('md');

  readonly def = computed(() => getQuoteStatus(this._status()));
  readonly pad = computed(() => (this._size() === 'sm' ? 'px-2 py-0.5 text-[11px]' : 'px-2.5 py-1 text-xs'));
}
