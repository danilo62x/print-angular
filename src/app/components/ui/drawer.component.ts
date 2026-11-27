import {
  ChangeDetectionStrategy,
  Component,
  EventEmitter,
  HostListener,
  Input,
  Output,
  computed,
  signal,
} from '@angular/core';
import { IconComponent } from './icon-base.component';

type Width = 'sm' | 'md' | 'lg';
const WIDTH_MAP: Record<Width, string> = { sm: 'max-w-md', md: 'max-w-lg', lg: 'max-w-xl' };

/** Right-side slide-over panel (order detail, filters, etc.). */
@Component({
  selector: 'app-drawer',
  standalone: true,
  imports: [IconComponent],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    @if (open) {
      <div class="fixed inset-0 z-[80] flex justify-end">
        <div class="absolute inset-0 bg-gray-900/60 backdrop-blur-sm" (click)="closed.emit()"></div>
        <div [class]="'surface-card relative flex h-full w-full ' + widthClass() + ' flex-col border-l shadow-theme-xl'">
          <header class="flex items-start justify-between gap-3 border-b border-themed px-5 py-4">
            <div>
              @if (title) { <h3 class="text-base font-semibold text-heading">{{ title }}</h3> }
              @if (subtitle) { <p class="mt-0.5 text-xs text-muted">{{ subtitle }}</p> }
            </div>
            <button
              type="button"
              aria-label="Fechar"
              (click)="closed.emit()"
              class="text-gray-400 transition hover:text-gray-600 dark:hover:text-gray-200"
            >
              <app-icon name="x" [size]="20" />
            </button>
          </header>
          <div class="flex-1 overflow-y-auto px-5 py-5"><ng-content /></div>
          @if (hasFooter) {
            <footer class="border-t border-themed px-5 py-4">
              <ng-content select="[drawerFooter]" />
            </footer>
          }
        </div>
      </div>
    }
  `,
})
export class DrawerComponent {
  @Input() open = false;
  @Input() title?: string;
  @Input() subtitle?: string;
  @Input() set width(v: Width) {
    this._width.set(v);
  }
  private _width = signal<Width>('md');
  @Input() hasFooter = false;
  @Output() closed = new EventEmitter<void>();

  readonly widthClass = computed(() => WIDTH_MAP[this._width()]);

  @HostListener('document:keydown.escape')
  onEsc() {
    if (this.open) this.closed.emit();
  }
}
