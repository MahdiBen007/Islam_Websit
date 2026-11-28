import type {
  CreateDigitalSaleInput,
  DigitalProductPresetKey,
  DigitalSale,
  UpdateDigitalSaleInput,
} from '@/types/domain';
import { getSupabaseClient } from '@/lib/supabaseClient';
import { appDataEvents } from '@/services/api/dataSync';
import { AppServiceError } from '@/services/api/errors';
import type { IDigitalSalesService } from '@/services/api/types';

const LOCAL_STORAGE_KEY = 'creativity_club_digital_sales_v1';

interface DigitalSaleRow {
  id: string;
  product_key: string;
  product_name: string;
  duration_label: string | null;
  customer_name: string | null;
  notes: string | null;
  cost_price: number | string;
  sell_price: number | string;
  profit: number | string;
  sold_at: string;
  created_at: string;
  updated_at: string;
}

function mapRowToDigitalSale(row: DigitalSaleRow): DigitalSale {
  const costPrice = Number(row.cost_price) || 0;
  const sellPrice = Number(row.sell_price) || 0;
  const profit = row.profit !== undefined && row.profit !== null ? Number(row.profit) : sellPrice - costPrice;

  return {
    id: row.id,
    productKey: (row.product_key as DigitalProductPresetKey) || 'custom',
    productName: row.product_name,
    durationLabel: row.duration_label ?? undefined,
    customerName: row.customer_name ?? undefined,
    notes: row.notes ?? undefined,
    costPrice,
    sellPrice,
    profit,
    soldAt: row.sold_at,
    createdAt: row.created_at,
    updatedAt: row.updated_at,
  };
}

function isMissingTableError(error: { code?: string; message?: string; status?: number } | null): boolean {
  if (!error) return false;
  if (error.code === '42P01' || error.code === 'PGRST205') return true;
  if (error.status === 404) return true;
  const msg = (error.message ?? '').toLowerCase();
  return msg.includes('digital_sales') && (msg.includes('does not exist') || msg.includes('schema cache'));
}

function readLocalSales(): DigitalSale[] {
  try {
    const raw = window.localStorage.getItem(LOCAL_STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed)) return [];
    return (parsed as DigitalSale[]).sort(
      (a, b) => new Date(b.soldAt).getTime() - new Date(a.soldAt).getTime(),
    );
  } catch {
    return [];
  }
}

function writeLocalSales(sales: DigitalSale[]): void {
  try {
    window.localStorage.setItem(LOCAL_STORAGE_KEY, JSON.stringify(sales));
  } catch {
    // Ignore storage quota errors
  }
}

function generateLocalId(): string {
  if (typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function') {
    return crypto.randomUUID();
  }
  return `sale_${Date.now()}_${Math.random().toString(36).slice(2, 9)}`;
}

// Track if remote table is unavailable in this session to avoid repeated 404 network calls
let useLocalFallback = false;

export const digitalSalesService: IDigitalSalesService = {
  async list(): Promise<DigitalSale[]> {
    if (useLocalFallback) {
      return readLocalSales();
    }

    try {
      const supabase = getSupabaseClient();
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      const { data, error } = await (supabase as any)
        .from('digital_sales')
        .select('*')
        .order('sold_at', { ascending: false })
        .order('created_at', { ascending: false });

      if (error) {
        if (isMissingTableError(error)) {
          useLocalFallback = true;
          return readLocalSales();
        }
        throw new AppServiceError('UNKNOWN_ERROR', error.message ?? 'Failed to load digital sales');
      }

      return ((data ?? []) as DigitalSaleRow[]).map(mapRowToDigitalSale);
    } catch (err) {
      if (err instanceof AppServiceError) throw err;
      useLocalFallback = true;
      return readLocalSales();
    }
  },

  async create(input: CreateDigitalSaleInput): Promise<DigitalSale> {
    const nowIso = new Date().toISOString();
    const soldAtIso = input.soldAt ? new Date(input.soldAt).toISOString() : nowIso;
    const costPrice = Math.max(0, Number(input.costPrice) || 0);
    const sellPrice = Math.max(0, Number(input.sellPrice) || 0);
    const productName = input.productName.trim();

    if (!productName) {
      throw new AppServiceError('VALIDATION_ERROR', 'Product name is required', 400);
    }

    if (!useLocalFallback) {
      try {
        const supabase = getSupabaseClient();
        // eslint-disable-next-line @typescript-eslint/no-explicit-any
        const { data, error } = await (supabase as any)
          .from('digital_sales')
          .insert({
            product_key: input.productKey,
            product_name: productName,
            duration_label: input.durationLabel?.trim() || null,
            customer_name: input.customerName?.trim() || null,
            notes: input.notes?.trim() || null,
            cost_price: costPrice,
            sell_price: sellPrice,
            sold_at: soldAtIso,
          })
          .select('*')
          .single();

        if (!error && data) {
          appDataEvents.notify();
          return mapRowToDigitalSale(data as DigitalSaleRow);
        }

        if (!isMissingTableError(error)) {
          throw new AppServiceError('UNKNOWN_ERROR', error?.message ?? 'Failed to create sale');
        }
        useLocalFallback = true;
      } catch (err) {
        if (err instanceof AppServiceError) throw err;
        useLocalFallback = true;
      }
    }

    const newSale: DigitalSale = {
      id: generateLocalId(),
      productKey: input.productKey,
      productName,
      durationLabel: input.durationLabel?.trim() || undefined,
      customerName: input.customerName?.trim() || undefined,
      notes: input.notes?.trim() || undefined,
      costPrice,
      sellPrice,
      profit: Number((sellPrice - costPrice).toFixed(2)),
      soldAt: soldAtIso,
      createdAt: nowIso,
      updatedAt: nowIso,
    };

    const existing = readLocalSales();
    writeLocalSales([newSale, ...existing]);
    appDataEvents.notify();
    return newSale;
  },

  async update(id: string, input: UpdateDigitalSaleInput): Promise<DigitalSale> {
    const nowIso = new Date().toISOString();

    if (!useLocalFallback) {
      try {
        const supabase = getSupabaseClient();
        const updates: Record<string, unknown> = { updated_at: nowIso };
        if (input.productKey !== undefined) updates.product_key = input.productKey;
        if (input.productName !== undefined) updates.product_name = input.productName.trim();
        if (input.durationLabel !== undefined) updates.duration_label = input.durationLabel.trim() || null;
        if (input.customerName !== undefined) updates.customer_name = input.customerName.trim() || null;
        if (input.notes !== undefined) updates.notes = input.notes.trim() || null;
        if (input.costPrice !== undefined) updates.cost_price = Math.max(0, Number(input.costPrice) || 0);
        if (input.sellPrice !== undefined) updates.sell_price = Math.max(0, Number(input.sellPrice) || 0);
        if (input.soldAt !== undefined) updates.sold_at = new Date(input.soldAt).toISOString();

        // eslint-disable-next-line @typescript-eslint/no-explicit-any
        const { data, error } = await (supabase as any)
          .from('digital_sales')
          .update(updates)
          .eq('id', id)
          .select('*')
          .single();

        if (!error && data) {
          appDataEvents.notify();
          return mapRowToDigitalSale(data as DigitalSaleRow);
        }

        if (!isMissingTableError(error)) {
          throw new AppServiceError('UNKNOWN_ERROR', error?.message ?? 'Failed to update sale');
        }
        useLocalFallback = true;
      } catch (err) {
        if (err instanceof AppServiceError) throw err;
        useLocalFallback = true;
      }
    }

    const existing = readLocalSales();
    const index = existing.findIndex((s) => s.id === id);
    if (index === -1) {
      throw new AppServiceError('UNKNOWN_ERROR', 'Sale record not found', 404);
    }

    const current = existing[index];
    const costPrice = input.costPrice !== undefined ? Math.max(0, Number(input.costPrice) || 0) : current.costPrice;
    const sellPrice = input.sellPrice !== undefined ? Math.max(0, Number(input.sellPrice) || 0) : current.sellPrice;

    const updated: DigitalSale = {
      ...current,
      productKey: input.productKey ?? current.productKey,
      productName: input.productName !== undefined ? input.productName.trim() : current.productName,
      durationLabel: input.durationLabel !== undefined ? (input.durationLabel.trim() || undefined) : current.durationLabel,
      customerName: input.customerName !== undefined ? (input.customerName.trim() || undefined) : current.customerName,
      notes: input.notes !== undefined ? (input.notes.trim() || undefined) : current.notes,
      costPrice,
      sellPrice,
      profit: Number((sellPrice - costPrice).toFixed(2)),
      soldAt: input.soldAt !== undefined ? new Date(input.soldAt).toISOString() : current.soldAt,
      updatedAt: nowIso,
    };

    const next = [...existing];
    next[index] = updated;
    writeLocalSales(next);
    appDataEvents.notify();
    return updated;
  },

  async remove(id: string): Promise<void> {
    if (!useLocalFallback) {
      try {
        const supabase = getSupabaseClient();
        // eslint-disable-next-line @typescript-eslint/no-explicit-any
        const { error } = await (supabase as any).from('digital_sales').delete().eq('id', id);
        if (!error) {
          appDataEvents.notify();
          return;
        }
        if (!isMissingTableError(error)) {
          throw new AppServiceError('UNKNOWN_ERROR', error.message ?? 'Failed to delete sale');
        }
        useLocalFallback = true;
      } catch (err) {
        if (err instanceof AppServiceError) throw err;
        useLocalFallback = true;
      }
    }

    const existing = readLocalSales();
    writeLocalSales(existing.filter((s) => s.id !== id));
    appDataEvents.notify();
  },
};
