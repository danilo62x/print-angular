import { ChangeDetectionStrategy, Component, EventEmitter, Input, Output } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { TranslocoModule } from '@jsverse/transloco';
import { IconComponent } from '../ui/icon-base.component';

/** Shared class for themed selects placed inside the FilterBar. */
export const FILTER_SELECT_CLS = 'focus-ring h-10 rounded-lg border border-themed bg-transparent px-3 text-sm text-body';

/** Search input + slot for filter selects, used above grids and tables. */
@Component({
  selector: 'app-filter-bar',
  standalone: true,
  imports: [FormsModule, TranslocoModule, IconComponent],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div class="surface-card mb-5 flex flex-col gap-3 rounded-xl border p-3 sm:flex-row sm:items-center" *transloco="let t">
      <div class="relative flex-1">
        <span class="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-muted">
          <app-icon name="search" [size]="16" />
        </span>
        <input
          [ngModel]="query"
          (ngModelChange)="queryChange.emit($event)"
          [placeholder]="placeholder || t('common.search')"
          class="focus-ring w-full rounded-lg border border-themed bg-transparent py-2 pl-9 pr-3 text-sm text-body"
        />
      </div>
      <div class="flex flex-wrap items-center gap-2">
        <ng-content />
      </div>
    </div>
  `,
})
export class FilterBarComponent {
  @Input() query = '';
  @Input() placeholder = '';
  @Output() queryChange = new EventEmitter<string>();
}
