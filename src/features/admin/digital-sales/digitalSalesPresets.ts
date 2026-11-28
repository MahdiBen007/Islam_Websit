import type { DigitalProductPresetKey, DigitalSale, Language } from '@/types/domain';

export interface DigitalProductPreset {
  key: DigitalProductPresetKey;
  labelAr: string;
  labelEn: string;
  badgeClass: string;
  dotClass: string;
}

export const DIGITAL_PRODUCT_PRESETS: DigitalProductPreset[] = [
  {
    key: 'canva_pro',
    labelAr: 'Canva Pro',
    labelEn: 'Canva Pro',
    badgeClass: 'bg-cyan-50 text-cyan-800 border-cyan-200',
    dotClass: 'bg-cyan-500',
  },
  {
    key: 'capcut_pro',
    labelAr: 'CapCut Pro',
    labelEn: 'CapCut Pro',
    badgeClass: 'bg-slate-100 text-slate-800 border-slate-300',
    dotClass: 'bg-slate-700',
  },
  {
    key: 'chatgpt_plus',
    labelAr: 'ChatGPT Plus',
    labelEn: 'ChatGPT Plus',
    badgeClass: 'bg-emerald-50 text-emerald-800 border-emerald-200',
    dotClass: 'bg-emerald-500',
  },
  {
    key: 'gemini_pro',
    labelAr: 'Gemini Pro / Plus',
    labelEn: 'Gemini Pro / Plus',
    badgeClass: 'bg-indigo-50 text-indigo-800 border-indigo-200',
    dotClass: 'bg-indigo-500',
  },
  {
    key: 'snap_plus',
    labelAr: 'Snapchat Plus',
    labelEn: 'Snapchat Plus',
    badgeClass: 'bg-amber-50 text-amber-800 border-amber-200',
    dotClass: 'bg-amber-400',
  },
  {
    key: 'duolingo_super',
    labelAr: 'Duolingo Super',
    labelEn: 'Duolingo Super',
    badgeClass: 'bg-lime-50 text-lime-800 border-lime-300',
    dotClass: 'bg-lime-500',
  },
  {
    key: 'spotify',
    labelAr: 'Spotify Premium',
    labelEn: 'Spotify Premium',
    badgeClass: 'bg-green-50 text-green-800 border-green-200',
    dotClass: 'bg-green-500',
  },
  {
    key: 'youtube_premium',
    labelAr: 'YouTube Premium',
    labelEn: 'YouTube Premium',
    badgeClass: 'bg-rose-50 text-rose-800 border-rose-200',
    dotClass: 'bg-rose-600',
  },
  {
    key: 'adobe_cc',
    labelAr: 'Adobe Creative Cloud',
    labelEn: 'Adobe Creative Cloud',
    badgeClass: 'bg-red-50 text-red-900 border-red-300',
    dotClass: 'bg-red-700',
  },
  {
    key: 'perplexity_pro',
    labelAr: 'Perplexity Pro',
    labelEn: 'Perplexity Pro',
    badgeClass: 'bg-teal-50 text-teal-800 border-teal-200',
    dotClass: 'bg-teal-600',
  },
  {
    key: 'claude_pro',
    labelAr: 'Claude Pro',
    labelEn: 'Claude Pro',
    badgeClass: 'bg-orange-50 text-orange-800 border-orange-200',
    dotClass: 'bg-orange-500',
  },
  {
    key: 'cursor_pro',
    labelAr: 'Cursor Pro',
    labelEn: 'Cursor Pro',
    badgeClass: 'bg-zinc-100 text-zinc-900 border-zinc-300',
    dotClass: 'bg-zinc-800',
  },
  {
    key: 'custom',
    labelAr: 'منتج مخصص',
    labelEn: 'Custom Product',
    badgeClass: 'bg-violet-50 text-violet-800 border-violet-200',
    dotClass: 'bg-violet-500',
  },
];

export function getPresetMeta(key: DigitalProductPresetKey): DigitalProductPreset {
  return (
    DIGITAL_PRODUCT_PRESETS.find((p) => p.key === key) ??
    DIGITAL_PRODUCT_PRESETS[DIGITAL_PRODUCT_PRESETS.length - 1]
  );
}

export type SalesPeriodFilter = 'all' | 'today' | 'week' | 'month' | 'custom';

export function filterSalesByPeriod(
  sales: DigitalSale[],
  period: SalesPeriodFilter,
  customFrom: string,
  customTo: string,
): DigitalSale[] {
  if (period === 'all') return sales;

  const now = new Date();

  if (period === 'today') {
    const start = new Date(now.getFullYear(), now.getMonth(), now.getDate()).getTime();
    return sales.filter((s) => new Date(s.soldAt).getTime() >= start);
  }

  if (period === 'week') {
    const start = new Date(now.getFullYear(), now.getMonth(), now.getDate() - 6).getTime();
    return sales.filter((s) => new Date(s.soldAt).getTime() >= start);
  }

  if (period === 'month') {
    const start = new Date(now.getFullYear(), now.getMonth(), 1).getTime();
    return sales.filter((s) => new Date(s.soldAt).getTime() >= start);
  }

  // Custom date range
  const fromMs = customFrom ? new Date(`${customFrom}T00:00:00`).getTime() : Number.NEGATIVE_INFINITY;
  const toMs = customTo ? new Date(`${customTo}T23:59:59.999`).getTime() : Number.POSITIVE_INFINITY;

  return sales.filter((s) => {
    const t = new Date(s.soldAt).getTime();
    return t >= fromMs && t <= toMs;
  });
}

export interface SalesSummaryMetrics {
  count: number;
  totalRevenue: number;
  totalCost: number;
  totalProfit: number;
  profitMarginPct: number;
}

export function computeSalesSummary(sales: DigitalSale[]): SalesSummaryMetrics {
  let totalRevenue = 0;
  let totalCost = 0;
  let totalProfit = 0;

  for (const s of sales) {
    totalRevenue += s.sellPrice;
    totalCost += s.costPrice;
    totalProfit += s.profit;
  }

  const profitMarginPct = totalRevenue > 0 ? (totalProfit / totalRevenue) * 100 : 0;

  return {
    count: sales.length,
    totalRevenue: Number(totalRevenue.toFixed(2)),
    totalCost: Number(totalCost.toFixed(2)),
    totalProfit: Number(totalProfit.toFixed(2)),
    profitMarginPct: Number(profitMarginPct.toFixed(1)),
  };
}

export interface ProductStatItem {
  groupKey: string;
  productKey: DigitalProductPresetKey;
  productName: string;
  count: number;
  totalCost: number;
  totalRevenue: number;
  totalProfit: number;
  profitMarginPct: number;
  profitSharePct: number;
}

/**
 * Aggregates sales per product (grouping custom products by normalized name, presets by key).
 */
export function computeProductStats(sales: DigitalSale[]): ProductStatItem[] {
  const map = new Map<string, ProductStatItem>();

  for (const s of sales) {
    const groupKey =
      s.productKey === 'custom'
        ? `custom:${s.productName.trim().toLowerCase()}`
        : s.productKey;

    const existing = map.get(groupKey);
    if (existing) {
      existing.count += 1;
      existing.totalCost += s.costPrice;
      existing.totalRevenue += s.sellPrice;
      existing.totalProfit += s.profit;
    } else {
      map.set(groupKey, {
        groupKey,
        productKey: s.productKey,
        productName: s.productName,
        count: 1,
        totalCost: s.costPrice,
        totalRevenue: s.sellPrice,
        totalProfit: s.profit,
        profitMarginPct: 0,
        profitSharePct: 0,
      });
    }
  }

  const items = Array.from(map.values());
  const grandTotalPositiveProfit = items.reduce(
    (sum, item) => sum + Math.max(0, item.totalProfit),
    0,
  );

  for (const item of items) {
    item.totalCost = Number(item.totalCost.toFixed(2));
    item.totalRevenue = Number(item.totalRevenue.toFixed(2));
    item.totalProfit = Number(item.totalProfit.toFixed(2));
    item.profitMarginPct =
      item.totalRevenue > 0 ? Number(((item.totalProfit / item.totalRevenue) * 100).toFixed(1)) : 0;
    item.profitSharePct =
      grandTotalPositiveProfit > 0 && item.totalProfit > 0
        ? Number(((item.totalProfit / grandTotalPositiveProfit) * 100).toFixed(1))
        : 0;
  }

  return items.sort((a, b) => b.totalProfit - a.totalProfit || b.count - a.count);
}

export function formatMoney(amount: number, lang: Language): string {
  const formatted = new Intl.NumberFormat(lang === 'ar' ? 'ar-DZ' : 'en-US', {
    minimumFractionDigits: Number.isInteger(amount) ? 0 : 2,
    maximumFractionDigits: 2,
  }).format(amount);
  return lang === 'ar' ? `${formatted} دج` : `${formatted} DZD`;
}

const CUSTOM_PRODUCTS_STORAGE_KEY = 'creativity_club_custom_digital_products_v1';

export function getSavedCustomProducts(): string[] {
  try {
    const raw = window.localStorage.getItem(CUSTOM_PRODUCTS_STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed.filter((x): x is string => typeof x === 'string' && x.trim().length > 0) : [];
  } catch {
    return [];
  }
}

export function saveCustomProduct(name: string): string[] {
  const clean = name.trim();
  if (!clean) return getSavedCustomProducts();
  const existing = getSavedCustomProducts();
  if (existing.some((x) => x.toLowerCase() === clean.toLowerCase())) {
    return existing;
  }
  const next = [...existing, clean];
  try {
    window.localStorage.setItem(CUSTOM_PRODUCTS_STORAGE_KEY, JSON.stringify(next));
  } catch {
    // Ignore storage quota errors
  }
  return next;
}

export function removeSavedCustomProduct(name: string): string[] {
  const next = getSavedCustomProducts().filter((x) => x.toLowerCase() !== name.trim().toLowerCase());
  try {
    window.localStorage.setItem(CUSTOM_PRODUCTS_STORAGE_KEY, JSON.stringify(next));
  } catch {
    // Ignore storage quota errors
  }
  return next;
}
