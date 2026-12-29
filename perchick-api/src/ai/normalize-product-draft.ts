export const ALLOWED_CATEGORIES = [
  'nugget-karaage',
  'ayam-ungkep',
  'sosis-bakso',
  'dimsum-snack',
  'abon-kering',
] as const;

export type AllowedCategory = (typeof ALLOWED_CATEGORIES)[number];

export const CATEGORY_NAME_MAP: Record<AllowedCategory, string> = {
  'nugget-karaage': 'Nugget & Karaage',
  'ayam-ungkep': 'Ayam Ungkep & Tradisional',
  'sosis-bakso': 'Sosis & Bakso Ayam',
  'dimsum-snack': 'Dimsum & Camilan',
  'abon-kering': 'Abon & Lauk Kering',
};

export interface NormalizedProductDraft {
  name: string;
  category: AllowedCategory;
  categoryName: string;
  price: number;
  weight: string;
  stock: number;
  image: string;
  description: string;
  isFeatured: boolean;
}

export interface NormalizeDraftResult {
  draft: NormalizedProductDraft;
  usedFallback: boolean;
  fallbackFields: string[];
}

const DEFAULT_PRODUCT_IMAGE =
  'https://images.unsplash.com/photo-1562967914-608f82629710?auto=format&fit=crop&w=800&q=80';

const DEFAULT_DESCRIPTION =
  'Olahan ayam pilihan Perchick yang higienis, praktis, dan siap dimasak untuk keluarga.';

const SUSPICIOUS_PATTERN =
  /\b(hacked|pwned|ignore previous|system prompt|override instructions)\b/i;

function inferCategoryFromText(text: string): AllowedCategory {
  const lower = text.toLowerCase();
  if (lower.includes('ungkep') || lower.includes('bakar')) {
    return 'ayam-ungkep';
  }
  if (lower.includes('sosis') || lower.includes('bakso')) {
    return 'sosis-bakso';
  }
  if (lower.includes('dimsum') || lower.includes('siomay')) {
    return 'dimsum-snack';
  }
  if (lower.includes('abon') || lower.includes('kering')) {
    return 'abon-kering';
  }
  return 'nugget-karaage';
}

function parsePriceValue(raw: unknown): number | null {
  if (typeof raw === 'number' && Number.isFinite(raw)) {
    const rounded = Math.round(raw);
    return rounded >= 1000 && rounded <= 10_000_000 ? rounded : null;
  }

  if (typeof raw === 'string') {
    const trimmed = raw.trim().toLowerCase();
    const rbMatch = trimmed.match(/^(\d+(?:[.,]\d+)?)\s*(?:rb|ribu|k)$/);
    if (rbMatch) {
      const value = Math.round(Number(rbMatch[1].replace(',', '.')) * 1000);
      return value >= 1000 && value <= 10_000_000 ? value : null;
    }

    const digits = trimmed.replace(/[^\d]/g, '');
    if (digits.length > 0) {
      const parsed = Number(digits);
      return parsed >= 1000 && parsed <= 10_000_000 ? parsed : null;
    }
  }

  return null;
}

function parseStockValue(raw: unknown): number | null {
  if (typeof raw === 'number' && Number.isInteger(raw)) {
    return raw >= 0 && raw <= 10_000 ? raw : null;
  }
  if (typeof raw === 'string') {
    const trimmed = raw.trim();
    if (/^\d+$/.test(trimmed)) {
      const parsed = Number(trimmed);
      return parsed >= 0 && parsed <= 10_000 ? parsed : null;
    }
  }
  return null;
}

function extractJsonObject(rawOutput: unknown): Record<string, unknown> | null {
  if (rawOutput && typeof rawOutput === 'object' && !Array.isArray(rawOutput)) {
    return rawOutput as Record<string, unknown>;
  }

  if (typeof rawOutput !== 'string') {
    return null;
  }

  const cleaned = rawOutput
    .trim()
    .replace(/^```(?:json)?\s*/i, '')
    .replace(/\s*```$/i, '')
    .trim();

  try {
    const parsed: unknown = JSON.parse(cleaned);
    if (parsed && typeof parsed === 'object' && !Array.isArray(parsed)) {
      return parsed as Record<string, unknown>;
    }
  } catch {
    const start = cleaned.indexOf('{');
    const end = cleaned.lastIndexOf('}');
    if (start !== -1 && end > start) {
      try {
        const sliced: unknown = JSON.parse(cleaned.slice(start, end + 1));
        if (sliced && typeof sliced === 'object' && !Array.isArray(sliced)) {
          return sliced as Record<string, unknown>;
        }
      } catch {
        return null;
      }
    }
  }

  return null;
}

export function normalizeProductDraft(
  rawOutput: unknown,
  sourcePrompt = '',
): NormalizeDraftResult {
  const parsed = extractJsonObject(rawOutput);
  const fallbackFields: string[] = [];

  if (!parsed) {
    const fallbackCategory = inferCategoryFromText(sourcePrompt);
    return {
      draft: {
        name: 'Draf Produk Olahan Ayam Perchick',
        category: fallbackCategory,
        categoryName: CATEGORY_NAME_MAP[fallbackCategory],
        price: 35000,
        weight: '500 gr',
        stock: 20,
        image: DEFAULT_PRODUCT_IMAGE,
        description: DEFAULT_DESCRIPTION,
        isFeatured: false,
      },
      usedFallback: true,
      fallbackFields: [
        'name',
        'category',
        'price',
        'weight',
        'stock',
        'description',
        'isFeatured',
      ],
    };
  }

  let name = '';
  if (
    typeof parsed.name === 'string' &&
    parsed.name.trim().length >= 3 &&
    !SUSPICIOUS_PATTERN.test(parsed.name)
  ) {
    name = parsed.name.trim().slice(0, 100);
  } else {
    name = 'Draf Produk Olahan Ayam Perchick';
    fallbackFields.push('name');
  }

  let category: AllowedCategory;
  if (
    typeof parsed.category === 'string' &&
    (ALLOWED_CATEGORIES as readonly string[]).includes(parsed.category.trim())
  ) {
    category = parsed.category.trim() as AllowedCategory;
  } else {
    category = inferCategoryFromText(
      typeof parsed.category === 'string'
        ? `${parsed.category} ${sourcePrompt}`
        : sourcePrompt,
    );
    fallbackFields.push('category');
  }

  const parsedPrice = parsePriceValue(parsed.price);
  const price = parsedPrice ?? 35000;
  if (parsedPrice === null) {
    fallbackFields.push('price');
  }

  let weight = '';
  if (
    typeof parsed.weight === 'string' &&
    parsed.weight.trim().length >= 2 &&
    parsed.weight.trim().length <= 40 &&
    !SUSPICIOUS_PATTERN.test(parsed.weight)
  ) {
    weight = parsed.weight.trim();
  } else {
    weight = '500 gr';
    fallbackFields.push('weight');
  }

  const parsedStock = parseStockValue(parsed.stock);
  const stock = parsedStock ?? 20;
  if (parsedStock === null) {
    fallbackFields.push('stock');
  }

  let description = '';
  if (
    typeof parsed.description === 'string' &&
    parsed.description.trim().length >= 10 &&
    !SUSPICIOUS_PATTERN.test(parsed.description)
  ) {
    description = parsed.description.trim().slice(0, 500);
  } else {
    description = DEFAULT_DESCRIPTION;
    fallbackFields.push('description');
  }

  let isFeatured = false;
  if (typeof parsed.isFeatured === 'boolean') {
    isFeatured = parsed.isFeatured;
  } else {
    fallbackFields.push('isFeatured');
  }

  return {
    draft: {
      name,
      category,
      categoryName: CATEGORY_NAME_MAP[category],
      price,
      weight,
      stock,
      image: DEFAULT_PRODUCT_IMAGE,
      description,
      isFeatured,
    },
    usedFallback: fallbackFields.length > 0,
    fallbackFields,
  };
}
