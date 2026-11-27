import type {
  CategoryId,
  Order,
  OptionType,
  PeriodSeries,
  Product,
  ProductionStage,
  Quote,
  QuoteStatus,
} from './types'
import { ACTIVE_STAGES, PRODUCTION_STAGES } from './stages'
import { PERIOD_SERIES } from './mock'

// ---- Price calculator ----------------------------------------------------

/**
 * Compute the price for a product given a set of selected option values
 * (keyed by option type). Multiplier groups (papel, tamanho, quantidade)
 * scale the running price; `priceAdd` groups (acabamento) add a flat amount
 * scaled by the unit count so finishing cost grows with the run.
 *
 * Returns the *total* for the selected quantity.
 */
export function computePrice(product: Product, selected: Partial<Record<OptionType, string>>): number {
  let price = product.basePrice
  let flatAdds = 0
  let units = 1

  for (const group of product.optionGroups) {
    const value = selected[group.type] ?? group.defaultValue
    const opt = group.options.find((o) => o.value === value) ?? group.options[0]
    if (group.type === 'quantidade') {
      units = opt.qty ?? 1
      if (opt.priceMultiplier != null) price *= opt.priceMultiplier
    } else {
      if (opt.priceMultiplier != null) price *= opt.priceMultiplier
      if (opt.priceAdd != null) flatAdds += opt.priceAdd
    }
  }

  // Finishing adds scale gently with the run (per 100 units, min 1x).
  const finishingScale = Math.max(1, units / 100)
  const total = price + flatAdds * finishingScale
  return Math.round(total * 100) / 100
}

/** Default selection map for a product (each group's defaultValue). */
export function defaultSelection(product: Product): Record<OptionType, string> {
  const sel = {} as Record<OptionType, string>
  for (const g of product.optionGroups) sel[g.type] = g.defaultValue
  return sel
}

/** The selected quantity (unit count) for a selection. */
export function selectedQty(product: Product, selected: Partial<Record<OptionType, string>>): number {
  const group = product.optionGroups.find((g) => g.type === 'quantidade')
  if (!group) return 1
  const opt = group.options.find((o) => o.value === (selected.quantidade ?? group.defaultValue))
  return opt?.qty ?? 1
}

// ---- Product filtering ---------------------------------------------------

export interface ProductFilters {
  query?: string
  category?: CategoryId | ''
  maxLead?: number
  maxPrice?: number
  sort?: 'popular' | 'price-asc' | 'price-desc' | 'rating'
}

export function filterProducts(list: Product[], f: ProductFilters): Product[] {
  let out = [...list]
  if (f.query) {
    const q = f.query.trim().toLowerCase()
    out = out.filter((p) => p.name.toLowerCase().includes(q) || p.description.toLowerCase().includes(q))
  }
  if (f.category) out = out.filter((p) => p.category === f.category)
  if (f.maxLead != null) out = out.filter((p) => p.leadDays <= f.maxLead!)
  if (f.maxPrice != null) out = out.filter((p) => p.basePrice <= f.maxPrice!)
  switch (f.sort) {
    case 'price-asc':
      out.sort((a, b) => a.basePrice - b.basePrice)
      break
    case 'price-desc':
      out.sort((a, b) => b.basePrice - a.basePrice)
      break
    case 'rating':
      out.sort((a, b) => b.rating - a.rating)
      break
    case 'popular':
    default:
      out.sort((a, b) => Number(b.popular) - Number(a.popular) || b.reviews - a.reviews)
  }
  return out
}

export function productsByCategory(list: Product[]): Record<CategoryId, number> {
  const out = {} as Record<CategoryId, number>
  for (const p of list) out[p.category] = (out[p.category] ?? 0) + 1
  return out
}

// ---- Order filtering / grouping ------------------------------------------

export interface OrderFilters {
  query?: string
  stage?: ProductionStage | ''
  category?: CategoryId | ''
  /** within last N days */
  days?: number | null
}

export function filterOrders(list: Order[], f: OrderFilters): Order[] {
  let out = [...list]
  if (f.query) {
    const q = f.query.trim().toLowerCase()
    out = out.filter(
      (o) => o.code.toLowerCase().includes(q) || o.items.some((it) => it.name.toLowerCase().includes(q))
    )
  }
  if (f.stage) out = out.filter((o) => o.stage === f.stage)
  if (f.category) out = out.filter((o) => o.items.some((it) => it.category === f.category))
  if (f.days != null) {
    const cutoff = Date.now() - f.days * 86400000
    out = out.filter((o) => +new Date(o.createdAt) >= cutoff)
  }
  return out.sort((a, b) => +new Date(b.createdAt) - +new Date(a.createdAt))
}

/** Orders grouped by production stage, preserving stage order. */
export function ordersByStage(list: Order[]): Record<ProductionStage, Order[]> {
  const out = {} as Record<ProductionStage, Order[]>
  for (const s of PRODUCTION_STAGES) out[s.id] = []
  for (const o of list) (out[o.stage] ??= []).push(o)
  return out
}

export function ordersForClient(list: Order[], clientId: number): Order[] {
  return list
    .filter((o) => o.clientId === clientId)
    .sort((a, b) => +new Date(b.createdAt) - +new Date(a.createdAt))
}

// ---- Quote filtering -----------------------------------------------------

export interface QuoteFilters {
  query?: string
  status?: QuoteStatus | ''
}

export function filterQuotes(list: Quote[], f: QuoteFilters): Quote[] {
  let out = [...list]
  if (f.query) {
    const q = f.query.trim().toLowerCase()
    out = out.filter((qt) => qt.code.toLowerCase().includes(q))
  }
  if (f.status) out = out.filter((qt) => qt.status === f.status)
  return out.sort((a, b) => +new Date(b.createdAt) - +new Date(a.createdAt))
}

// ---- Generic pagination --------------------------------------------------

export function paginate<T>(list: T[], page: number, pageSize: number): { items: T[]; totalPages: number } {
  const totalPages = Math.max(1, Math.ceil(list.length / pageSize))
  const safe = Math.min(Math.max(1, page), totalPages)
  const start = (safe - 1) * pageSize
  return { items: list.slice(start, start + pageSize), totalPages }
}

// ---- Derived dashboard metrics -------------------------------------------

export interface PrintMetrics {
  totalOrders: number
  revenue: number
  inProduction: number
  delivered: number
  avgLeadDays: number
}

export function computeMetrics(orders: Order[]): PrintMetrics {
  const inProduction = orders.filter((o) => ACTIVE_STAGES.includes(o.stage)).length
  const delivered = orders.filter((o) => o.stage === 'entregue')
  const revenue = orders.reduce((s, o) => s + o.total, 0)
  // average lead time = deadline - created, in days, across delivered orders
  const leads = delivered.map((o) => {
    const d = (+new Date(o.deadline) - +new Date(o.createdAt)) / 86400000
    return Math.max(0, Math.round(d))
  })
  const avgLeadDays = leads.length ? Math.round(leads.reduce((s, n) => s + n, 0) / leads.length) : 0
  return {
    totalOrders: orders.length,
    revenue: Math.round(revenue),
    inProduction,
    delivered: delivered.length,
    avgLeadDays,
  }
}

/** Count orders per category (for the donut), derived from live orders. */
export function ordersByCategory(orders: Order[]): Record<CategoryId, number> {
  const out = {} as Record<CategoryId, number>
  for (const o of orders) {
    for (const it of o.items) out[it.category] = (out[it.category] ?? 0) + 1
  }
  return out
}

/** Orders/revenue time series for the dashboard area chart. */
export function ordersSeries(): PeriodSeries {
  return PERIOD_SERIES
}

export function isOverdue(order: Order): boolean {
  return order.stage !== 'entregue' && +new Date(order.deadline) < Date.now()
}
