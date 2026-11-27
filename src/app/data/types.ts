// Domain model for the Print Shop (gráfica) template. Human-readable labels
// render via i18n keys (category labels, production stages, statuses); raw
// values (names, numbers, slugs) live in the mock data and stores directly.

export type CategoryId =
  | 'cartao-visita'
  | 'flyer'
  | 'banner'
  | 'adesivo'
  | 'panfleto'
  | 'cartaz'
  | 'brinde'

export interface Category {
  id: CategoryId
  /** i18n key suffix under `categories.<id>` */
  nameKey: string
  icon: string
  /** accent hex used in cards / chips */
  color: string
}

/** Kinds of configurable option groups offered on a product. */
export type OptionType = 'tamanho' | 'papel' | 'acabamento' | 'quantidade'

export interface ProductOption {
  /** option value identifier, unique within its group */
  value: string
  /** display label (free text, already localized-neutral, e.g. "9x5 cm", "Couché 300g") */
  label: string
  /**
   * Price modifier applied to the base price.
   * - `priceMultiplier` scales the running price (e.g. 1.2 = +20%)
   * - `priceAdd` adds a flat amount
   * For quantidade groups, `qty` carries the unit count and `priceMultiplier`
   * the volume factor (more units => lower per-unit cost baked into the factor).
   */
  priceMultiplier?: number
  priceAdd?: number
  qty?: number
}

export interface OptionGroup {
  type: OptionType
  /** i18n key suffix under `optionTypes.<type>` */
  labelKey: string
  options: ProductOption[]
  /** value selected by default */
  defaultValue: string
}

export interface Product {
  id: number
  slug: string
  name: string
  category: CategoryId
  description: string
  /** seed token for curated Unsplash gallery images */
  imageSeed: string
  /** starting "a partir de" price (BRL) shown on cards */
  basePrice: number
  /** lead time in business days for production */
  leadDays: number
  rating: number
  reviews: number
  popular: boolean
  optionGroups: OptionGroup[]
}

// ---- Orders / production -------------------------------------------------

/** Ordered production stages. Index = pipeline position. */
export type ProductionStage =
  | 'arte'
  | 'aprovacao'
  | 'producao'
  | 'acabamento'
  | 'pronto'
  | 'entregue'

export interface OrderItem {
  productId: number
  name: string
  category: CategoryId
  /** selected option labels keyed by option type, e.g. { tamanho: '9x5 cm' } */
  specs: Partial<Record<OptionType, string>>
  qty: number
  unitPrice: number
}

export interface ArtFile {
  name: string
  /** mock size in KB */
  sizeKb: number
  /** image | pdf */
  kind: 'image' | 'pdf'
  uploadedAt: string
}

export interface Order {
  id: number
  /** human code, e.g. "PED-2048" */
  code: string
  clientId: number
  items: OrderItem[]
  total: number
  stage: ProductionStage
  /** ISO date the order was placed */
  createdAt: string
  /** ISO promised delivery date */
  deadline: string
  art: ArtFile | null
  notes?: string
}

// ---- Quotes --------------------------------------------------------------

export type QuoteStatus = 'novo' | 'enviado' | 'aprovado' | 'recusado'

export interface Quote {
  id: number
  code: string
  clientId: number
  productId: number
  /** selected option labels keyed by option type */
  specs: Partial<Record<OptionType, string>>
  qty: number
  /** calculated estimate (BRL) */
  estimate: number
  status: QuoteStatus
  createdAt: string
  /** set once converted into an order */
  orderId?: number
}

// ---- Clients -------------------------------------------------------------

export type ClientType = 'pessoa' | 'empresa'

export interface Client {
  id: number
  name: string
  email: string
  phone: string
  type: ClientType
  /** company / segment free text */
  company: string
  city: string
  avatar: string
  createdAt: string
}

// ---- Dashboard series ----------------------------------------------------

export interface PeriodSeries {
  categories: string[]
  orders: number[]
  revenue: number[]
}

export interface CategorySlice {
  category: CategoryId
  value: number
}
