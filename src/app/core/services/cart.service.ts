import { Injectable, computed, effect, signal } from '@angular/core';
import type { CategoryId, OptionType } from '../../data/types';

/** A configured print item ready to be added to an order draft. */
export interface ConfiguredItem {
  /** unique line id (product + specs hash) */
  id: string;
  productId: number;
  slug: string;
  name: string;
  category: CategoryId;
  image: string;
  /** selected option labels keyed by type, e.g. { tamanho: '9x5 cm' } */
  specs: Partial<Record<OptionType, string>>;
  /** unit count (from the quantidade option) */
  qty: number;
  /** calculated total for this configured line */
  price: number;
}

function lineKey(productId: number, specs: Partial<Record<OptionType, string>>): string {
  return [productId, specs.tamanho ?? '', specs.papel ?? '', specs.acabamento ?? '', specs.quantidade ?? ''].join('|');
}

const STORAGE_KEY = 'pr-cart';

function loadPersisted(): ConfiguredItem[] {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw) as { state?: { items?: ConfiguredItem[] }; items?: ConfiguredItem[] };
      return parsed.state?.items ?? parsed.items ?? [];
    }
  } catch {}
  return [];
}

@Injectable({ providedIn: 'root' })
export class CartService {
  readonly items = signal<ConfiguredItem[]>(loadPersisted());

  readonly count = computed(() => this.items().length);
  readonly total = computed(() => Math.round(this.items().reduce((s, i) => s + i.price, 0) * 100) / 100);

  constructor() {
    effect(() => {
      try {
        localStorage.setItem(STORAGE_KEY, JSON.stringify({ items: this.items() }));
      } catch {}
    });
  }

  add(item: Omit<ConfiguredItem, 'id'>) {
    const id = lineKey(item.productId, item.specs);
    const existing = this.items().find((i) => i.id === id);
    if (existing) {
      // same configuration: keep one line (configured qty already encodes the run)
      this.items.update((arr) => arr.map((i) => (i.id === id ? { ...item, id } : i)));
    } else {
      this.items.update((arr) => [...arr, { ...item, id }]);
    }
  }

  remove(id: string) {
    this.items.update((arr) => arr.filter((i) => i.id !== id));
  }

  clear() {
    this.items.set([]);
  }
}
