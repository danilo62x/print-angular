import { ChangeDetectionStrategy, Component, EventEmitter, Input, Output } from '@angular/core';
import { TranslocoModule } from '@jsverse/transloco';
import type { OptionType, Product } from '../../data/types';
import { IconComponent } from '../ui/icon-base.component';

const TYPE_ICON: Record<OptionType, string> = {
  tamanho: 'ruler',
  papel: 'layers',
  acabamento: 'scissors',
  quantidade: 'package',
};

/**
 * Renders one button group per option group (tamanho / papel / acabamento /
 * quantidade). Controlled — the parent owns the `selected` map and recomputes
 * price via computePrice on every change.
 */
@Component({
  selector: 'app-option-picker',
  standalone: true,
  imports: [TranslocoModule, IconComponent],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div class="space-y-5" *transloco="let t">
      @for (group of product.optionGroups; track group.type) {
        <div>
          <div class="mb-2 flex items-center gap-2">
            <app-icon [name]="typeIcon(group.type)" [size]="15" class="text-muted" />
            <span class="text-sm font-medium text-heading">{{ t('optionTypes.' + group.labelKey) }}</span>
          </div>
          <div class="flex flex-wrap gap-2">
            @for (opt of group.options; track opt.value) {
              <button
                type="button"
                (click)="changed.emit({ type: group.type, value: opt.value })"
                [class]="
                  'focus-ring rounded-lg border px-3.5 py-2 text-sm font-medium transition ' +
                  (opt.value === (selected[group.type] ?? group.defaultValue)
                    ? 'border-brand-500 bg-brand-50 text-brand-600 dark:bg-brand-500/15 dark:text-brand-400'
                    : 'border-themed text-body hover:border-brand-300')
                "
              >
                {{ opt.label }}
              </button>
            }
          </div>
        </div>
      }
    </div>
  `,
})
export class OptionPickerComponent {
  @Input({ required: true }) product!: Product;
  @Input() selected: Partial<Record<OptionType, string>> = {};
  @Output() changed = new EventEmitter<{ type: OptionType; value: string }>();

  typeIcon(type: OptionType) {
    return TYPE_ICON[type];
  }
}
