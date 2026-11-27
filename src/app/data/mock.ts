import type {
  ArtFile,
  CategoryId,
  CategorySlice,
  Client,
  Order,
  OptionGroup,
  PeriodSeries,
  Product,
  ProductionStage,
  Quote,
  QuoteStatus,
} from './types'

// ---- Reusable option groups ---------------------------------------------
// Quantidade groups bake a volume discount into priceMultiplier so that the
// per-unit price falls as the run grows (computePrice multiplies through it).

function qtyGroup(units: { qty: number; mult: number }[], def: number): OptionGroup {
  return {
    type: 'quantidade',
    labelKey: 'quantidade',
    defaultValue: String(def),
    options: units.map((u) => ({ value: String(u.qty), label: u.qty.toLocaleString('pt-BR'), qty: u.qty, priceMultiplier: u.mult })),
  }
}

const PAPER_STANDARD: OptionGroup = {
  type: 'papel',
  labelKey: 'papel',
  defaultValue: 'couche-300',
  options: [
    { value: 'couche-250', label: 'Couché 250g', priceMultiplier: 1 },
    { value: 'couche-300', label: 'Couché 300g', priceMultiplier: 1.08 },
    { value: 'reciclato', label: 'Reciclato 240g', priceMultiplier: 1.15 },
    { value: 'supremo-350', label: 'Supremo 350g', priceMultiplier: 1.25 },
  ],
}

const PAPER_FLYER: OptionGroup = {
  type: 'papel',
  labelKey: 'papel',
  defaultValue: 'couche-115',
  options: [
    { value: 'couche-90', label: 'Couché 90g', priceMultiplier: 1 },
    { value: 'couche-115', label: 'Couché 115g', priceMultiplier: 1.1 },
    { value: 'couche-150', label: 'Couché 150g', priceMultiplier: 1.22 },
  ],
}

function finishGroup(extra: { value: string; labelKey: string; add: number }[] = []): OptionGroup {
  return {
    type: 'acabamento',
    labelKey: 'acabamento',
    defaultValue: 'fosco',
    options: [
      { value: 'sem', label: 'Sem laminação', priceAdd: 0 },
      { value: 'fosco', label: 'Laminação fosca', priceAdd: 18 },
      { value: 'brilho', label: 'Laminação brilho', priceAdd: 16 },
      { value: 'verniz', label: 'Verniz localizado', priceAdd: 45 },
      ...extra.map((e) => ({ value: e.value, label: e.labelKey, priceAdd: e.add })),
    ],
  }
}

function sizeGroup(sizes: { value: string; label: string; mult: number }[], def: string): OptionGroup {
  return {
    type: 'tamanho',
    labelKey: 'tamanho',
    defaultValue: def,
    options: sizes.map((s) => ({ value: s.value, label: s.label, priceMultiplier: s.mult })),
  }
}

// ---- Products (~16 across categories) ------------------------------------

export const PRODUCTS: Product[] = [
  {
    id: 1,
    slug: 'cartao-de-visita-standard',
    name: 'Cartão de Visita Standard',
    category: 'cartao-visita',
    description:
      'Cartões de visita 4x4 cores em papel couché de alta gramatura. Acabamento profissional para causar a melhor primeira impressão.',
    imageSeed: 'card-std',
    basePrice: 39.9,
    leadDays: 3,
    rating: 4.8,
    reviews: 214,
    popular: true,
    optionGroups: [
      sizeGroup([{ value: '9x5', label: '9 x 5 cm', mult: 1 }, { value: '8.5x4.8', label: '8,5 x 4,8 cm', mult: 0.95 }], '9x5'),
      PAPER_STANDARD,
      finishGroup(),
      qtyGroup([{ qty: 100, mult: 1 }, { qty: 250, mult: 2.1 }, { qty: 500, mult: 3.6 }, { qty: 1000, mult: 6 }], 500),
    ],
  },
  {
    id: 2,
    slug: 'cartao-de-visita-premium',
    name: 'Cartão de Visita Premium Laminado',
    category: 'cartao-visita',
    description:
      'Cartões premium com laminação soft touch e verniz localizado. Toque aveludado e sofisticação em cada detalhe.',
    imageSeed: 'card-prem',
    basePrice: 79.9,
    leadDays: 5,
    rating: 4.9,
    reviews: 98,
    popular: true,
    optionGroups: [
      sizeGroup([{ value: '9x5', label: '9 x 5 cm', mult: 1 }, { value: '5x5', label: '5 x 5 cm (quadrado)', mult: 0.9 }], '9x5'),
      PAPER_STANDARD,
      finishGroup([{ value: 'soft', labelKey: 'Soft touch', add: 60 }]),
      qtyGroup([{ qty: 100, mult: 1 }, { qty: 250, mult: 2 }, { qty: 500, mult: 3.4 }, { qty: 1000, mult: 5.5 }], 250),
    ],
  },
  {
    id: 3,
    slug: 'flyer-a5-divulgacao',
    name: 'Flyer A5 Divulgação',
    category: 'flyer',
    description: 'Flyers A5 frente e verso para campanhas e divulgação. Cores vibrantes e entrega rápida.',
    imageSeed: 'flyer-a5',
    basePrice: 89.9,
    leadDays: 2,
    rating: 4.7,
    reviews: 156,
    popular: true,
    optionGroups: [
      sizeGroup([{ value: 'a6', label: 'A6 (10x15)', mult: 0.7 }, { value: 'a5', label: 'A5 (15x21)', mult: 1 }, { value: 'a4', label: 'A4 (21x30)', mult: 1.6 }], 'a5'),
      PAPER_FLYER,
      finishGroup(),
      qtyGroup([{ qty: 250, mult: 1 }, { qty: 500, mult: 1.7 }, { qty: 1000, mult: 2.8 }, { qty: 2500, mult: 6 }], 500),
    ],
  },
  {
    id: 4,
    slug: 'flyer-a4-cardapio',
    name: 'Flyer A4 Cardápio',
    category: 'flyer',
    description: 'Cardápios e folhetos A4 em papel couché. Ideal para restaurantes, eventos e promoções.',
    imageSeed: 'flyer-a4',
    basePrice: 119.9,
    leadDays: 3,
    rating: 4.6,
    reviews: 73,
    popular: false,
    optionGroups: [
      sizeGroup([{ value: 'a4', label: 'A4 (21x30)', mult: 1 }, { value: 'a3', label: 'A3 (30x42)', mult: 1.8 }], 'a4'),
      PAPER_FLYER,
      finishGroup(),
      qtyGroup([{ qty: 250, mult: 1 }, { qty: 500, mult: 1.7 }, { qty: 1000, mult: 2.9 }], 250),
    ],
  },
  {
    id: 5,
    slug: 'banner-lona-promocional',
    name: 'Banner Lona Promocional',
    category: 'banner',
    description: 'Banners em lona 440g com acabamento em ilhós. Resistente a sol e chuva, perfeito para fachadas.',
    imageSeed: 'banner-lona',
    basePrice: 64.9,
    leadDays: 2,
    rating: 4.8,
    reviews: 189,
    popular: true,
    optionGroups: [
      sizeGroup([{ value: '80x120', label: '80 x 120 cm', mult: 1 }, { value: '100x150', label: '100 x 150 cm', mult: 1.6 }, { value: '200x100', label: '200 x 100 cm', mult: 2.2 }], '80x120'),
      {
        type: 'papel',
        labelKey: 'papel',
        defaultValue: 'lona-440',
        options: [
          { value: 'lona-340', label: 'Lona 340g', priceMultiplier: 1 },
          { value: 'lona-440', label: 'Lona 440g', priceMultiplier: 1.2 },
        ],
      },
      {
        type: 'acabamento',
        labelKey: 'acabamento',
        defaultValue: 'ilhos',
        options: [
          { value: 'sem', label: 'Sem acabamento', priceAdd: 0 },
          { value: 'ilhos', label: 'Ilhós nos cantos', priceAdd: 12 },
          { value: 'bastao', label: 'Bastão + corda', priceAdd: 35 },
        ],
      },
      qtyGroup([{ qty: 1, mult: 1 }, { qty: 2, mult: 1.9 }, { qty: 5, mult: 4.4 }], 1),
    ],
  },
  {
    id: 6,
    slug: 'banner-roll-up',
    name: 'Banner Roll-up com Estrutura',
    category: 'banner',
    description: 'Roll-up 80x200 com estrutura retrátil e bolsa de transporte. Montagem em segundos para eventos.',
    imageSeed: 'banner-rollup',
    basePrice: 189.9,
    leadDays: 4,
    rating: 4.9,
    reviews: 64,
    popular: false,
    optionGroups: [
      sizeGroup([{ value: '80x200', label: '80 x 200 cm', mult: 1 }, { value: '120x200', label: '120 x 200 cm', mult: 1.4 }], '80x200'),
      {
        type: 'acabamento',
        labelKey: 'acabamento',
        defaultValue: 'aluminio',
        options: [
          { value: 'aco', label: 'Estrutura aço', priceAdd: 0 },
          { value: 'aluminio', label: 'Estrutura alumínio', priceAdd: 40 },
        ],
      },
      qtyGroup([{ qty: 1, mult: 1 }, { qty: 2, mult: 1.9 }, { qty: 4, mult: 3.6 }], 1),
    ],
  },
  {
    id: 7,
    slug: 'adesivo-vinil-recorte',
    name: 'Adesivo Vinil com Recorte',
    category: 'adesivo',
    description: 'Adesivos em vinil branco ou transparente com recorte especial. Cole onde quiser, dura anos.',
    imageSeed: 'adesivo-vinil',
    basePrice: 49.9,
    leadDays: 3,
    rating: 4.7,
    reviews: 142,
    popular: true,
    optionGroups: [
      sizeGroup([{ value: '5x5', label: '5 x 5 cm', mult: 1 }, { value: '7x7', label: '7 x 7 cm', mult: 1.3 }, { value: '10x10', label: '10 x 10 cm', mult: 1.8 }], '7x7'),
      {
        type: 'papel',
        labelKey: 'papel',
        defaultValue: 'vinil-branco',
        options: [
          { value: 'vinil-branco', label: 'Vinil branco', priceMultiplier: 1 },
          { value: 'vinil-transp', label: 'Vinil transparente', priceMultiplier: 1.15 },
          { value: 'vinil-fosco', label: 'Vinil fosco', priceMultiplier: 1.2 },
        ],
      },
      {
        type: 'acabamento',
        labelKey: 'acabamento',
        defaultValue: 'reto',
        options: [
          { value: 'reto', label: 'Corte reto', priceAdd: 0 },
          { value: 'contorno', label: 'Corte de contorno', priceAdd: 28 },
        ],
      },
      qtyGroup([{ qty: 50, mult: 1 }, { qty: 100, mult: 1.7 }, { qty: 250, mult: 3.5 }, { qty: 500, mult: 6 }], 100),
    ],
  },
  {
    id: 8,
    slug: 'adesivo-rotulo-produto',
    name: 'Rótulo Adesivo para Produto',
    category: 'adesivo',
    description: 'Rótulos adesivos resistentes à água para embalagens, potes e garrafas. Acabamento profissional.',
    imageSeed: 'adesivo-rotulo',
    basePrice: 59.9,
    leadDays: 4,
    rating: 4.6,
    reviews: 87,
    popular: false,
    optionGroups: [
      sizeGroup([{ value: '4x6', label: '4 x 6 cm', mult: 1 }, { value: '6x9', label: '6 x 9 cm', mult: 1.4 }], '6x9'),
      {
        type: 'papel',
        labelKey: 'papel',
        defaultValue: 'couche-adesivo',
        options: [
          { value: 'couche-adesivo', label: 'Couché adesivo', priceMultiplier: 1 },
          { value: 'bopp', label: 'BOPP à prova d’água', priceMultiplier: 1.3 },
        ],
      },
      finishGroup(),
      qtyGroup([{ qty: 100, mult: 1 }, { qty: 250, mult: 2 }, { qty: 500, mult: 3.4 }, { qty: 1000, mult: 5.6 }], 250),
    ],
  },
  {
    id: 9,
    slug: 'panfleto-a6-promocional',
    name: 'Panfleto A6 Promocional',
    category: 'panfleto',
    description: 'Panfletos econômicos A6 para panfletagem e distribuição em massa. Melhor custo por peça.',
    imageSeed: 'panfleto-a6',
    basePrice: 69.9,
    leadDays: 2,
    rating: 4.5,
    reviews: 203,
    popular: true,
    optionGroups: [
      sizeGroup([{ value: '10x14', label: '10 x 14 cm', mult: 1 }, { value: '14x20', label: '14 x 20 cm', mult: 1.5 }], '10x14'),
      PAPER_FLYER,
      {
        type: 'acabamento',
        labelKey: 'acabamento',
        defaultValue: 'sem',
        options: [
          { value: 'sem', label: 'Sem laminação', priceAdd: 0 },
          { value: 'fosco', label: 'Laminação fosca', priceAdd: 20 },
        ],
      },
      qtyGroup([{ qty: 500, mult: 1 }, { qty: 1000, mult: 1.7 }, { qty: 2500, mult: 3.6 }, { qty: 5000, mult: 6.4 }], 1000),
    ],
  },
  {
    id: 10,
    slug: 'panfleto-dobravel',
    name: 'Folder Dobrável 3 Lâminas',
    category: 'panfleto',
    description: 'Folder com duas dobras (3 lâminas), ideal para apresentar serviços, menus e portfólios.',
    imageSeed: 'panfleto-folder',
    basePrice: 139.9,
    leadDays: 4,
    rating: 4.7,
    reviews: 51,
    popular: false,
    optionGroups: [
      sizeGroup([{ value: 'a4', label: 'A4 aberto (21x30)', mult: 1 }, { value: 'a3', label: 'A3 aberto (30x42)', mult: 1.7 }], 'a4'),
      PAPER_FLYER,
      finishGroup(),
      qtyGroup([{ qty: 250, mult: 1 }, { qty: 500, mult: 1.8 }, { qty: 1000, mult: 3 }], 250),
    ],
  },
  {
    id: 11,
    slug: 'cartaz-a3-evento',
    name: 'Cartaz A3 para Evento',
    category: 'cartaz',
    description: 'Cartazes A3 em couché alta resolução para divulgação de eventos, shows e promoções.',
    imageSeed: 'cartaz-a3',
    basePrice: 99.9,
    leadDays: 3,
    rating: 4.8,
    reviews: 119,
    popular: true,
    optionGroups: [
      sizeGroup([{ value: 'a3', label: 'A3 (30x42)', mult: 1 }, { value: 'a2', label: 'A2 (42x59)', mult: 1.9 }], 'a3'),
      PAPER_FLYER,
      finishGroup(),
      qtyGroup([{ qty: 50, mult: 1 }, { qty: 100, mult: 1.8 }, { qty: 250, mult: 3.8 }], 100),
    ],
  },
  {
    id: 12,
    slug: 'cartaz-a2-poster',
    name: 'Pôster A2 Decorativo',
    category: 'cartaz',
    description: 'Pôsteres A2 em papel fotográfico para decoração e ambientação. Cores intensas e duráveis.',
    imageSeed: 'cartaz-poster',
    basePrice: 149.9,
    leadDays: 4,
    rating: 4.9,
    reviews: 44,
    popular: false,
    optionGroups: [
      sizeGroup([{ value: 'a2', label: 'A2 (42x59)', mult: 1 }, { value: 'a1', label: 'A1 (59x84)', mult: 1.8 }], 'a2'),
      {
        type: 'papel',
        labelKey: 'papel',
        defaultValue: 'foto-fosco',
        options: [
          { value: 'foto-brilho', label: 'Fotográfico brilho', priceMultiplier: 1 },
          { value: 'foto-fosco', label: 'Fotográfico fosco', priceMultiplier: 1.1 },
        ],
      },
      qtyGroup([{ qty: 1, mult: 1 }, { qty: 5, mult: 4 }, { qty: 10, mult: 7 }], 1),
    ],
  },
  {
    id: 13,
    slug: 'brinde-caneca-personalizada',
    name: 'Caneca Personalizada',
    category: 'brinde',
    description: 'Canecas de porcelana com impressão sublimática. Brinde corporativo e presente personalizado.',
    imageSeed: 'brinde-caneca',
    basePrice: 29.9,
    leadDays: 5,
    rating: 4.8,
    reviews: 167,
    popular: true,
    optionGroups: [
      sizeGroup([{ value: '325', label: '325 ml', mult: 1 }, { value: '500', label: '500 ml', mult: 1.3 }], '325'),
      {
        type: 'acabamento',
        labelKey: 'acabamento',
        defaultValue: 'branca',
        options: [
          { value: 'branca', label: 'Caneca branca', priceAdd: 0 },
          { value: 'magica', label: 'Caneca mágica', priceAdd: 14 },
          { value: 'interna', label: 'Cor interna', priceAdd: 8 },
        ],
      },
      qtyGroup([{ qty: 1, mult: 1 }, { qty: 12, mult: 10 }, { qty: 24, mult: 18 }, { qty: 50, mult: 34 }], 12),
    ],
  },
  {
    id: 14,
    slug: 'brinde-caneta-personalizada',
    name: 'Caneta Personalizada',
    category: 'brinde',
    description: 'Canetas com gravação a laser ou tampografia da sua marca. Brinde prático para eventos.',
    imageSeed: 'brinde-caneta',
    basePrice: 4.9,
    leadDays: 6,
    rating: 4.5,
    reviews: 92,
    popular: false,
    optionGroups: [
      {
        type: 'acabamento',
        labelKey: 'acabamento',
        defaultValue: 'tampografia',
        options: [
          { value: 'tampografia', label: 'Tampografia', priceAdd: 0 },
          { value: 'laser', label: 'Gravação a laser', priceAdd: 1.2 },
        ],
      },
      qtyGroup([{ qty: 100, mult: 1 }, { qty: 250, mult: 2.3 }, { qty: 500, mult: 4.2 }, { qty: 1000, mult: 7.5 }], 250),
    ],
  },
  {
    id: 15,
    slug: 'cartao-fidelidade',
    name: 'Cartão Fidelidade',
    category: 'cartao-visita',
    description: 'Cartões fidelidade com espaços para carimbo. Fidelize clientes com um cartão bem acabado.',
    imageSeed: 'card-fidelidade',
    basePrice: 44.9,
    leadDays: 3,
    rating: 4.6,
    reviews: 58,
    popular: false,
    optionGroups: [
      sizeGroup([{ value: '9x5', label: '9 x 5 cm', mult: 1 }], '9x5'),
      PAPER_STANDARD,
      finishGroup(),
      qtyGroup([{ qty: 250, mult: 1 }, { qty: 500, mult: 1.7 }, { qty: 1000, mult: 2.9 }], 500),
    ],
  },
  {
    id: 16,
    slug: 'adesivo-cardapio-qr',
    name: 'Adesivo de Mesa com QR Code',
    category: 'adesivo',
    description: 'Adesivos de mesa laminados com QR Code para cardápio digital. Resistentes a álcool e limpeza.',
    imageSeed: 'adesivo-qr',
    basePrice: 54.9,
    leadDays: 3,
    rating: 4.7,
    reviews: 38,
    popular: false,
    optionGroups: [
      sizeGroup([{ value: '8x8', label: '8 x 8 cm', mult: 1 }, { value: '10x10', label: '10 x 10 cm', mult: 1.3 }], '8x8'),
      finishGroup(),
      qtyGroup([{ qty: 20, mult: 1 }, { qty: 50, mult: 2.2 }, { qty: 100, mult: 3.8 }], 50),
    ],
  },
]

export function findProduct(slug: string): Product | undefined {
  return PRODUCTS.find((p) => p.slug === slug)
}

export function productById(id: number): Product | undefined {
  return PRODUCTS.find((p) => p.id === id)
}

// Curated Unsplash set — impressão gráfica (papel, design, cartão, tipografia). IDs verificados.
const IMG_PRINT = [
  '1558618666-fcd25c85cd64', '1561070791-2526d30994b5', '1511795409834-ef04bbd61622',
  '1560438718-eb61ede255eb', '1585776245991-cf89dd7fc73a', '1572044162444-ad60f128bdea',
  '1506905925346-21bda4d32df4', '1542744095-291d1f67b221', '1550745165-9bc0b252726f',
  '1598300042247-d088f8ab3a91', '1611532736597-de2d4265fba3',
];
const IMG_PEOPLE_PR = [
  '1500648767791-00dcc994a43e', '1494790108377-be9c29b29330', '1507003211169-0a1dd7228f2d',
  '1438761681033-6461ffad8d80', '1633332755192-727a05c4013d', '1573496359142-b8d87734a5a2',
];
function imgHashPr(s: string): number { let h = 0; for (let i = 0; i < s.length; i++) h = (h * 31 + s.charCodeAt(i)) >>> 0; return h; }
function unsplashPr(id: string, w: number, h: number): string {
  return `https://images.unsplash.com/photo-${id}?w=${w}&h=${h}&fit=crop&q=70&auto=format`;
}
export function productImages(seed: string, count = 4): string[] {
  return Array.from({ length: count }, (_, i) =>
    unsplashPr(IMG_PRINT[imgHashPr(`pr-${seed}-${i}`) % IMG_PRINT.length], 800, 600)
  );
}

// ---- Clients (~18) -------------------------------------------------------

const CLIENT_NAMES: [string, 'pessoa' | 'empresa', string, string][] = [
  ['Padaria Pão Quente', 'empresa', 'Alimentação', 'São Paulo'],
  ['Studio Bella Estética', 'empresa', 'Beleza', 'Campinas'],
  ['Mariana Alves', 'pessoa', 'Autônoma', 'Santos'],
  ['Tech Solutions Ltda', 'empresa', 'Tecnologia', 'São Paulo'],
  ['Restaurante Sabor & Arte', 'empresa', 'Gastronomia', 'Rio de Janeiro'],
  ['Pedro Henrique Costa', 'pessoa', 'Fotógrafo', 'Belo Horizonte'],
  ['Academia Corpo em Forma', 'empresa', 'Fitness', 'Curitiba'],
  ['Floricultura Jardim Secreto', 'empresa', 'Varejo', 'Porto Alegre'],
  ['Juliana Ferreira', 'pessoa', 'Confeiteira', 'São Paulo'],
  ['Imobiliária Morar Bem', 'empresa', 'Imóveis', 'Guarulhos'],
  ['Pet Shop Amigo Fiel', 'empresa', 'Pet', 'Sorocaba'],
  ['Carlos Eduardo Lima', 'pessoa', 'Advogado', 'Brasília'],
  ['Café Aroma Especial', 'empresa', 'Cafeteria', 'Florianópolis'],
  ['Escola Pequenos Gênios', 'empresa', 'Educação', 'Recife'],
  ['Fernanda Souza', 'pessoa', 'Designer', 'São Paulo'],
  ['Auto Center Veloz', 'empresa', 'Automotivo', 'Campinas'],
  ['Boutique Estilo Único', 'empresa', 'Moda', 'Rio de Janeiro'],
  ['Roberto Nogueira', 'pessoa', 'Consultor', 'Salvador'],
]

function slugifyEmail(name: string): string {
  return (
    name
      .toLowerCase()
      .normalize('NFD')
      .replace(/[̀-ͯ]/g, '')
      .replace(/[^a-z0-9]+/g, '.')
      .replace(/^\.|\.$/g, '') + '@email.com'
  )
}

export const CLIENTS: Client[] = CLIENT_NAMES.map(([name, type, company, city], i) => ({
  id: i + 1,
  name,
  email: slugifyEmail(name),
  phone: `(11) 9${String(40000000 + i * 137).slice(0, 4)}-${String(1000 + i * 7).slice(0, 4)}`,
  type,
  company,
  city,
  avatar: unsplashPr(IMG_PEOPLE_PR[imgHashPr(`pr-client${i + 1}`) % IMG_PEOPLE_PR.length], 96, 96),
  createdAt: new Date(Date.now() - (60 + i * 9) * 86400000).toISOString().slice(0, 10),
}))

export function clientById(id: number): Client | undefined {
  return CLIENTS.find((c) => c.id === id)
}

export function clientName(id: number): string {
  return CLIENTS.find((c) => c.id === id)?.name ?? '—'
}

// ---- Orders (~24 across all production stages) ---------------------------

const STAGE_CYCLE: ProductionStage[] = ['arte', 'aprovacao', 'producao', 'acabamento', 'pronto', 'entregue']

function artFile(seed: number, kind: 'image' | 'pdf'): ArtFile {
  return {
    name: kind === 'pdf' ? `arte-final-${seed}.pdf` : `arte-${seed}.png`,
    sizeKb: 480 + (seed * 137) % 5200,
    kind,
    uploadedAt: new Date(Date.now() - ((seed % 10) + 1) * 86400000).toISOString().slice(0, 10),
  }
}

// Build orders deterministically so totals stay stable across reloads.
export const ORDERS: Order[] = Array.from({ length: 24 }, (_, i) => {
  const product = PRODUCTS[i % PRODUCTS.length]
  const stage = STAGE_CYCLE[i % STAGE_CYCLE.length]
  const clientId = (i % CLIENTS.length) + 1
  const qtyGroupDef = product.optionGroups.find((g) => g.type === 'quantidade')
  const qtyOpt = qtyGroupDef?.options[(i % (qtyGroupDef?.options.length || 1))]
  const qty = qtyOpt?.qty ?? 1
  // unit price approximated from base price + light variation
  const unitPrice = Math.round((product.basePrice * (1 + (i % 4) * 0.12)) * 100) / 100
  const total = Math.round(unitPrice * (qtyOpt?.priceMultiplier ?? 1) * 100) / 100
  const specs: Order['items'][number]['specs'] = {}
  for (const g of product.optionGroups) {
    if (g.type === 'quantidade') continue
    const opt = g.options[(i + g.options.length) % g.options.length]
    specs[g.type] = opt.label
  }
  const createdDays = 2 + i * 2
  return {
    id: 2000 + i + 1,
    code: `PED-${2000 + i + 1}`,
    clientId,
    items: [
      {
        productId: product.id,
        name: product.name,
        category: product.category,
        specs,
        qty,
        unitPrice,
      },
    ],
    total,
    stage,
    createdAt: new Date(Date.now() - createdDays * 86400000).toISOString().slice(0, 10),
    deadline: new Date(Date.now() + (product.leadDays - (i % 5)) * 86400000).toISOString().slice(0, 10),
    art: i % 3 === 0 ? null : artFile(i + 1, i % 2 === 0 ? 'image' : 'pdf'),
    notes: i % 4 === 0 ? 'Cliente pediu prioridade na entrega.' : undefined,
  }
})

export function orderById(id: number): Order | undefined {
  return ORDERS.find((o) => o.id === id)
}

// ---- Quotes (~16 across statuses) ----------------------------------------

const QUOTE_STATUS_CYCLE: QuoteStatus[] = ['novo', 'enviado', 'aprovado', 'recusado']

export const QUOTES: Quote[] = Array.from({ length: 16 }, (_, i) => {
  const product = PRODUCTS[(i * 3) % PRODUCTS.length]
  const status = QUOTE_STATUS_CYCLE[i % QUOTE_STATUS_CYCLE.length]
  const qtyGroupDef = product.optionGroups.find((g) => g.type === 'quantidade')
  const qtyOpt = qtyGroupDef?.options[(i + 1) % (qtyGroupDef?.options.length || 1)]
  const qty = qtyOpt?.qty ?? 1
  const estimate = Math.round(product.basePrice * (qtyOpt?.priceMultiplier ?? 1) * (1 + (i % 3) * 0.1) * 100) / 100
  const specs: Quote['specs'] = {}
  for (const g of product.optionGroups) {
    if (g.type === 'quantidade') continue
    const opt = g.options[i % g.options.length]
    specs[g.type] = opt.label
  }
  return {
    id: 5000 + i + 1,
    code: `ORC-${5000 + i + 1}`,
    clientId: (i % CLIENTS.length) + 1,
    productId: product.id,
    specs,
    qty,
    estimate,
    status,
    createdAt: new Date(Date.now() - (1 + i * 2) * 86400000).toISOString().slice(0, 10),
    orderId: status === 'aprovado' && i % 2 === 0 ? 2000 + i + 1 : undefined,
  }
})

// ---- Dashboard series ----------------------------------------------------

export const PERIOD_SERIES: PeriodSeries = {
  categories: ['Jan', 'Fev', 'Mar', 'Abr', 'Mai', 'Jun', 'Jul', 'Ago', 'Set', 'Out', 'Nov', 'Dez'],
  orders: [42, 51, 48, 63, 70, 66, 81, 88, 79, 94, 102, 118],
  revenue: [8400, 10200, 9600, 12800, 14100, 13300, 16800, 18900, 17200, 21400, 23800, 27600],
}

/** Best-selling products for the dashboard ranking. */
export const BEST_SELLERS: { productId: number; sold: number; revenue: number }[] = [
  { productId: 1, sold: 312, revenue: 18420 },
  { productId: 5, sold: 268, revenue: 16290 },
  { productId: 3, sold: 241, revenue: 14870 },
  { productId: 7, sold: 198, revenue: 11240 },
  { productId: 13, sold: 176, revenue: 9680 },
]

/** Static category distribution for the donut (orders share by category). */
export const CATEGORY_DISTRIBUTION: CategorySlice[] = [
  { category: 'cartao-visita', value: 34 },
  { category: 'flyer', value: 22 },
  { category: 'banner', value: 14 },
  { category: 'adesivo', value: 12 },
  { category: 'panfleto', value: 9 },
  { category: 'cartaz', value: 5 },
  { category: 'brinde', value: 4 },
]
