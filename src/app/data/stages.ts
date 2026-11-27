import type { Category, CategoryId, ProductionStage, QuoteStatus } from './types'

// ---- Production stages (the production board columns) --------------------

export interface StageDef {
  id: ProductionStage
  /** i18n key suffix under `stages.<id>` */
  nameKey: string
  /** hex used for the column accent / status pill */
  color: string
  icon: string
}

/** Production pipeline, in order. `entregue` is terminal. */
export const PRODUCTION_STAGES: StageDef[] = [
  { id: 'arte', nameKey: 'arte', color: '#7592ff', icon: 'palette' },
  { id: 'aprovacao', nameKey: 'aprovacao', color: '#0ba5ec', icon: 'thumbs-up' },
  { id: 'producao', nameKey: 'producao', color: '#f79009', icon: 'printer' },
  { id: 'acabamento', nameKey: 'acabamento', color: '#9333ea', icon: 'scissors' },
  { id: 'pronto', nameKey: 'pronto', color: '#12b76a', icon: 'package' },
  { id: 'entregue', nameKey: 'entregue', color: '#475467', icon: 'truck' },
]

export function getStage(id: ProductionStage): StageDef {
  return PRODUCTION_STAGES.find((s) => s.id === id) ?? PRODUCTION_STAGES[0]
}

export function stageIndex(id: ProductionStage): number {
  return PRODUCTION_STAGES.findIndex((s) => s.id === id)
}

/** Next stage in the pipeline, or null if already terminal. */
export function nextStage(id: ProductionStage): ProductionStage | null {
  const i = stageIndex(id)
  return i >= 0 && i < PRODUCTION_STAGES.length - 1 ? PRODUCTION_STAGES[i + 1].id : null
}

/** Stages still considered "in production" (everything before delivered). */
export const ACTIVE_STAGES: ProductionStage[] = ['arte', 'aprovacao', 'producao', 'acabamento', 'pronto']

// ---- Quote statuses ------------------------------------------------------

export const QUOTE_STATUSES: { id: QuoteStatus; nameKey: string; color: string }[] = [
  { id: 'novo', nameKey: 'novo', color: '#7592ff' },
  { id: 'enviado', nameKey: 'enviado', color: '#0ba5ec' },
  { id: 'aprovado', nameKey: 'aprovado', color: '#12b76a' },
  { id: 'recusado', nameKey: 'recusado', color: '#f04438' },
]

export function getQuoteStatus(id: QuoteStatus) {
  return QUOTE_STATUSES.find((s) => s.id === id) ?? QUOTE_STATUSES[0]
}

// ---- Product categories --------------------------------------------------

export const CATEGORIES: Category[] = [
  { id: 'cartao-visita', nameKey: 'cartao-visita', icon: 'credit-card', color: '#465fff' },
  { id: 'flyer', nameKey: 'flyer', icon: 'file-image', color: '#0ba5ec' },
  { id: 'banner', nameKey: 'banner', icon: 'image', color: '#f79009' },
  { id: 'adesivo', nameKey: 'adesivo', icon: 'tag', color: '#12b76a' },
  { id: 'panfleto', nameKey: 'panfleto', icon: 'file-text', color: '#9333ea' },
  { id: 'cartaz', nameKey: 'cartaz', icon: 'layers', color: '#f04438' },
  { id: 'brinde', nameKey: 'brinde', icon: 'package', color: '#7592ff' },
]

export function getCategory(id: CategoryId): Category {
  return CATEGORIES.find((c) => c.id === id) ?? CATEGORIES[0]
}
