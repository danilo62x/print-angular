import {
  ChangeDetectionStrategy,
  Component,
  ElementRef,
  EventEmitter,
  Input,
  Output,
  ViewChild,
  signal,
} from '@angular/core';
import { TranslocoModule } from '@jsverse/transloco';
import { IconComponent } from '../ui/icon-base.component';

export interface MockArt {
  name: string;
  sizeKb: number;
  kind: 'image' | 'pdf';
}

/**
 * Fake drag-and-drop dropzone. Reads the dropped/selected file name & size but
 * never uploads — it just surfaces a realistic "art received" state.
 */
@Component({
  selector: 'app-art-upload-mock',
  standalone: true,
  imports: [TranslocoModule, IconComponent],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <ng-container *transloco="let t">
      @if (value) {
        <div class="flex items-center gap-3 rounded-xl border border-themed surface-card p-4">
          <span class="flex h-11 w-11 shrink-0 items-center justify-center rounded-lg bg-success-50 text-success-600 dark:bg-success-500/15">
            <app-icon [name]="value.kind === 'pdf' ? 'file-text' : 'file-image'" [size]="20" />
          </span>
          <div class="min-w-0 flex-1">
            <p class="truncate text-sm font-medium text-heading">{{ value.name }}</p>
            <p class="text-xs text-muted">{{ value.sizeKb.toLocaleString() }} KB · {{ t('art.received') }}</p>
          </div>
          <button
            type="button"
            (click)="changed.emit(null)"
            class="text-gray-400 transition hover:text-error-500"
            [attr.aria-label]="t('art.remove')"
          >
            <app-icon name="trash" [size]="18" />
          </button>
        </div>
      } @else {
        <div
          (dragover)="onDragOver($event)"
          (dragleave)="dragging.set(false)"
          (drop)="onDrop($event)"
          (click)="input.click()"
          role="button"
          tabindex="0"
          (keydown.enter)="input.click()"
          (keydown.space)="input.click()"
          [class]="
            'flex cursor-pointer flex-col items-center justify-center rounded-xl border-2 border-dashed px-6 py-10 text-center transition ' +
            (dragging() ? 'border-brand-400 bg-brand-50/60 dark:bg-brand-500/10' : 'border-themed hover:border-brand-300')
          "
        >
          <span class="flex h-12 w-12 items-center justify-center rounded-full bg-brand-50 text-brand-500 dark:bg-brand-500/15">
            <app-icon name="upload-cloud" [size]="24" />
          </span>
          <p class="mt-4 text-sm font-medium text-heading">{{ t('art.dropTitle') }}</p>
          <p class="mt-1 text-xs text-muted">{{ t('art.dropHint') }}</p>
          <input
            #input
            type="file"
            accept="image/*,application/pdf"
            class="hidden"
            (change)="onSelect($event)"
          />
        </div>
      }
    </ng-container>
  `,
})
export class ArtUploadMockComponent {
  @Input() value: MockArt | null = null;
  @Output() changed = new EventEmitter<MockArt | null>();

  readonly dragging = signal(false);

  private accept(file: File) {
    const kind: MockArt['kind'] =
      file.type.includes('pdf') || file.name.toLowerCase().endsWith('.pdf') ? 'pdf' : 'image';
    this.changed.emit({ name: file.name, sizeKb: Math.max(1, Math.round(file.size / 1024)), kind });
  }

  onDragOver(e: DragEvent) {
    e.preventDefault();
    this.dragging.set(true);
  }

  onDrop(e: DragEvent) {
    e.preventDefault();
    this.dragging.set(false);
    const file = e.dataTransfer?.files?.[0];
    if (file) this.accept(file);
  }

  onSelect(e: Event) {
    const file = (e.target as HTMLInputElement).files?.[0];
    if (file) this.accept(file);
  }
}
