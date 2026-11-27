import { Injectable, effect, signal } from '@angular/core';
import { CLIENTS, ORDERS, PRODUCTS, QUOTES, productById } from '../../data/mock';
import { nextStage } from '../../data/stages';
import { computePrice, selectedQty } from '../../data/query';
import type {
  Client,
  Order,
  OrderItem,
  OptionType,
  Product,
  ProductionStage,
  Quote,
} from '../../data/types';

let seq = 9000;
const nextId = () => ++seq;

const today = () => new Date().toISOString().slice(0, 10);
const addDays = (n: number) => new Date(Date.now() + n * 86400000).toISOString().slice(0, 10);

const STORAGE_KEY = 'pr-print';

interface Persisted {
  products: Product[];
  orders: Order[];
  quotes: Quote[];
  clients: Client[];
}

function load(): Persisted {
  const fallback: Persisted = { products: PRODUCTS, orders: ORDERS, quotes: QUOTES, clients: CLIENTS };
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw) as { state?: Partial<Persisted> } & Partial<Persisted>;
      const s = parsed.state ?? parsed;
      return { ...fallback, ...s };
    }
  } catch {}
  return fallback;
}

@Injectable({ providedIn: 'root' })
export class PrintService {
  private initial = load();

  readonly products = signal<Product[]>(this.initial.products);
  readonly orders = signal<Order[]>(this.initial.orders);
  readonly quotes = signal<Quote[]>(this.initial.quotes);
  readonly clients = signal<Client[]>(this.initial.clients);

  constructor() {
    effect(() => {
      try {
        localStorage.setItem(
          STORAGE_KEY,
          JSON.stringify({
            products: this.products(),
            orders: this.orders(),
            quotes: this.quotes(),
            clients: this.clients(),
          })
        );
      } catch {}
    });
  }

  // ---- Quotes ----
  /** Create a quote from a product + selected specs; estimate is computed. */
  addQuote(input: {
    clientId: number;
    productId: number;
    specs: Partial<Record<OptionType, string>>;
  }): Quote {
    const product = this.products().find((p) => p.id === input.productId);
    const estimate = product ? computePrice(product, input.specs) : 0;
    const qty = product ? selectedQty(product, input.specs) : 1;
    const id = nextId();
    const quote: Quote = {
      id,
      code: `ORC-${id}`,
      clientId: input.clientId,
      productId: input.productId,
      specs: input.specs,
      qty,
      estimate,
      status: 'novo',
      createdAt: today(),
    };
    this.quotes.update((arr) => [quote, ...arr]);
    return quote;
  }

  updateQuoteStatus(id: number, status: Quote['status']) {
    this.quotes.update((arr) => arr.map((q) => (q.id === id ? { ...q, status } : q)));
  }

  /** Turn an approved quote into a production order (starts at 'arte'). */
  convertQuoteToOrder(quoteId: number): Order | null {
    const quote = this.quotes().find((q) => q.id === quoteId);
    if (!quote || quote.orderId) return null;
    const product = this.products().find((p) => p.id === quote.productId);
    if (!product) return null;
    const id = nextId();
    const order: Order = {
      id,
      code: `PED-${id}`,
      clientId: quote.clientId,
      items: [
        {
          productId: product.id,
          name: product.name,
          category: product.category,
          specs: quote.specs,
          qty: quote.qty,
          unitPrice: Math.round((quote.estimate / Math.max(1, quote.qty)) * 100) / 100,
        },
      ],
      total: quote.estimate,
      stage: 'arte',
      createdAt: today(),
      deadline: addDays(product.leadDays),
      art: null,
    };
    this.orders.update((arr) => [order, ...arr]);
    this.quotes.update((arr) =>
      arr.map((q) => (q.id === quoteId ? { ...q, status: 'aprovado', orderId: id } : q))
    );
    return order;
  }

  // ---- Orders ----
  addOrder(input: {
    clientId: number;
    items: OrderItem[];
    deadlineDays?: number;
    notes?: string;
  }): Order {
    const id = nextId();
    const total = input.items.reduce((s, it) => s + it.unitPrice * it.qty, 0);
    const lead =
      input.deadlineDays ?? Math.max(...input.items.map((it) => productById(it.productId)?.leadDays ?? 3));
    const order: Order = {
      id,
      code: `PED-${id}`,
      clientId: input.clientId,
      items: input.items,
      total: Math.round(total * 100) / 100,
      stage: 'arte',
      createdAt: today(),
      deadline: addDays(lead),
      art: null,
      notes: input.notes,
    };
    this.orders.update((arr) => [order, ...arr]);
    return order;
  }

  /** Move an order to the next production stage. */
  advanceProductionStatus(id: number) {
    this.orders.update((arr) =>
      arr.map((o) => {
        if (o.id !== id) return o;
        const next = nextStage(o.stage);
        return next ? { ...o, stage: next } : o;
      })
    );
  }

  setOrderStage(id: number, stage: ProductionStage) {
    this.orders.update((arr) => arr.map((o) => (o.id === id ? { ...o, stage } : o)));
  }

  attachArt(id: number, fileName: string, kind: 'image' | 'pdf', sizeKb: number) {
    this.orders.update((arr) =>
      arr.map((o) =>
        o.id === id ? { ...o, art: { name: fileName, kind, sizeKb, uploadedAt: today() } } : o
      )
    );
  }

  // ---- Products ----
  addProduct(p: Omit<Product, 'id'>): Product {
    const id = nextId();
    const product: Product = { ...p, id };
    this.products.update((arr) => [product, ...arr]);
    return product;
  }

  updateProduct(id: number, patch: Partial<Product>) {
    this.products.update((arr) => arr.map((p) => (p.id === id ? { ...p, ...patch } : p)));
  }

  removeProduct(id: number) {
    this.products.update((arr) => arr.filter((p) => p.id !== id));
  }

  reset() {
    this.products.set(PRODUCTS);
    this.orders.set(ORDERS);
    this.quotes.set(QUOTES);
    this.clients.set(CLIENTS);
  }
}
