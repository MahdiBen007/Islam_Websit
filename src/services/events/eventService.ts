import type {
  ClubEvent,
  CreateClubEventInput,
  EventIconKey,
  EventSettings,
  UpdateClubEventInput,
} from '@/types/domain';
import { getSupabaseClient } from '@/lib/supabaseClient';
import { appDataEvents } from '@/services/api/dataSync';
import { AppServiceError } from '@/services/api/errors';

const EVENTS_STORAGE_KEY = 'creativity_club_events_v1';
const EVENTS_INITIALIZED_KEY = 'creativity_club_events_init_v1';
const REG_EVENTS_MAP_KEY = 'creativity_club_reg_events_v1';

interface EventRow {
  id: string;
  slug: string;
  title_ar: string;
  title_en: string;
  description_ar: string;
  description_en: string;
  date_ar: string;
  date_en: string;
  time_ar: string;
  time_en: string;
  location_ar: string;
  location_en: string;
  capacity: number;
  icon: string | null;
  logo_data_url: string | null;
  is_registration_open: boolean;
  is_default: boolean;
  created_at: string;
  updated_at: string;
}

function mapRowToEvent(row: EventRow): ClubEvent {
  return {
    id: row.id,
    slug: row.slug,
    titleAr: row.title_ar,
    titleEn: row.title_en,
    descriptionAr: row.description_ar ?? '',
    descriptionEn: row.description_en ?? '',
    dateAr: row.date_ar ?? '',
    dateEn: row.date_en ?? '',
    timeAr: row.time_ar ?? '',
    timeEn: row.time_en ?? '',
    locationAr: row.location_ar ?? '',
    locationEn: row.location_en ?? '',
    capacity: Number(row.capacity) || 150,
    icon: (row.icon as EventIconKey) || 'sparkles',
    logoDataUrl: row.logo_data_url ?? null,
    isRegistrationOpen: Boolean(row.is_registration_open),
    isDefault: Boolean(row.is_default),
    createdAt: row.created_at,
    updatedAt: row.updated_at,
  };
}

function isMissingTableError(error: { code?: string; message?: string; status?: number } | null): boolean {
  if (!error) return false;
  if (error.code === '42P01' || error.code === 'PGRST205') return true;
  if (error.status === 404) return true;
  const msg = (error.message ?? '').toLowerCase();
  return msg.includes('events') && (msg.includes('does not exist') || msg.includes('schema cache'));
}

function normalizeSlug(raw: string): string {
  const cleaned = raw
    .trim()
    .toLowerCase()
    .replace(/[^a-z0-9-]+/g, '-')
    .replace(/^-+|-+$/g, '');
  return cleaned || `event-${Date.now().toString(36)}`;
}

function readLocalEvents(): ClubEvent[] {
  try {
    const raw = window.localStorage.getItem(EVENTS_STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? (parsed as ClubEvent[]) : [];
  } catch {
    return [];
  }
}

function writeLocalEvents(events: ClubEvent[]): void {
  try {
    window.localStorage.setItem(EVENTS_STORAGE_KEY, JSON.stringify(events));
  } catch {
    // Ignore quota errors
  }
}

export function getRegistrationEventMap(): Record<string, string> {
  try {
    const raw = window.localStorage.getItem(REG_EVENTS_MAP_KEY);
    if (!raw) return {};
    const parsed = JSON.parse(raw);
    return parsed && typeof parsed === 'object' ? (parsed as Record<string, string>) : {};
  } catch {
    return {};
  }
}

export function linkRegistrationToEvent(registrationId: string, eventId: string): void {
  if (!registrationId || !eventId) return;
  try {
    const map = getRegistrationEventMap();
    map[registrationId] = eventId;
    window.localStorage.setItem(REG_EVENTS_MAP_KEY, JSON.stringify(map));
  } catch {
    // Ignore storage errors
  }
}

let useLocalFallback = false;

export const eventService = {
  async list(seedFromSettings?: EventSettings): Promise<ClubEvent[]> {
    if (!useLocalFallback) {
      try {
        const supabase = getSupabaseClient();
        // eslint-disable-next-line @typescript-eslint/no-explicit-any
        const { data, error } = await (supabase as any)
          .from('events')
          .select('*')
          .order('is_default', { ascending: false })
          .order('created_at', { ascending: false });

        if (!error && Array.isArray(data)) {
          return (data as EventRow[]).map(mapRowToEvent);
        }

        if (!isMissingTableError(error)) {
          throw new AppServiceError('UNKNOWN_ERROR', error?.message ?? 'Failed to load events');
        }
        useLocalFallback = true;
      } catch (err) {
        if (err instanceof AppServiceError) throw err;
        useLocalFallback = true;
      }
    }

    const existing = readLocalEvents();
    const isInitialized = window.localStorage.getItem(EVENTS_INITIALIZED_KEY) === '1';
    if (!isInitialized && existing.length === 0 && seedFromSettings && (seedFromSettings.eventNameAr || seedFromSettings.eventNameEn)) {
      const now = new Date().toISOString();
      const seeded: ClubEvent = {
        id: 'default-event',
        slug: 'main-event',
        titleAr: seedFromSettings.eventNameAr || 'الفعالية الرئيسية',
        titleEn: seedFromSettings.eventNameEn || 'Main Event',
        descriptionAr: seedFromSettings.descriptionAr || '',
        descriptionEn: seedFromSettings.descriptionEn || '',
        dateAr: seedFromSettings.dateAr || '',
        dateEn: seedFromSettings.dateEn || '',
        timeAr: seedFromSettings.timeAr || '',
        timeEn: seedFromSettings.timeEn || '',
        locationAr: seedFromSettings.locationAr || '',
        locationEn: seedFromSettings.locationEn || '',
        capacity: seedFromSettings.capacity || 150,
        icon: 'sparkles',
        logoDataUrl: null,
        isRegistrationOpen: true,
        isDefault: true,
        createdAt: now,
        updatedAt: now,
      };
      writeLocalEvents([seeded]);
      window.localStorage.setItem(EVENTS_INITIALIZED_KEY, '1');
      return [seeded];
    }
    window.localStorage.setItem(EVENTS_INITIALIZED_KEY, '1');

    return existing;
  },

  async create(input: CreateClubEventInput): Promise<ClubEvent> {
    const slug = normalizeSlug(input.slug);
    const titleAr = input.titleAr.trim();
    const titleEn = input.titleEn.trim() || titleAr;

    if (!titleAr) {
      throw new AppServiceError('VALIDATION_ERROR', 'Event title is required', 400);
    }

    if (!useLocalFallback) {
      try {
        const supabase = getSupabaseClient();
        if (input.isDefault) {
          // eslint-disable-next-line @typescript-eslint/no-explicit-any
          await (supabase as any).from('events').update({ is_default: false }).eq('is_default', true);
        }

        // eslint-disable-next-line @typescript-eslint/no-explicit-any
        const { data, error } = await (supabase as any)
          .from('events')
          .insert({
            slug,
            title_ar: titleAr,
            title_en: titleEn,
            description_ar: input.descriptionAr.trim(),
            description_en: input.descriptionEn.trim(),
            date_ar: input.dateAr.trim(),
            date_en: input.dateEn.trim(),
            time_ar: input.timeAr.trim(),
            time_en: input.timeEn.trim(),
            location_ar: input.locationAr.trim(),
            location_en: input.locationEn.trim(),
            capacity: Math.max(1, Number(input.capacity) || 150),
            icon: input.icon ?? 'sparkles',
            logo_data_url: input.logoDataUrl ?? null,
            is_registration_open: Boolean(input.isRegistrationOpen),
            is_default: Boolean(input.isDefault),
          })
          .select('*')
          .single();

        if (!error && data) {
          appDataEvents.notify();
          return mapRowToEvent(data as EventRow);
        }

        if (!isMissingTableError(error)) {
          throw new AppServiceError('UNKNOWN_ERROR', error?.message ?? 'Failed to create event');
        }
        useLocalFallback = true;
      } catch (err) {
        if (err instanceof AppServiceError) throw err;
        useLocalFallback = true;
      }
    }

    const existing = readLocalEvents();
    const uniqueSlug = existing.some((e) => e.slug === slug)
      ? `${slug}-${Date.now().toString(36).slice(-4)}`
      : slug;

    const now = new Date().toISOString();
    const newEvent: ClubEvent = {
      id: typeof crypto !== 'undefined' && crypto.randomUUID ? crypto.randomUUID() : `evt_${Date.now()}`,
      slug: uniqueSlug,
      titleAr,
      titleEn,
      descriptionAr: input.descriptionAr.trim(),
      descriptionEn: input.descriptionEn.trim(),
      dateAr: input.dateAr.trim(),
      dateEn: input.dateEn.trim(),
      timeAr: input.timeAr.trim(),
      timeEn: input.timeEn.trim(),
      locationAr: input.locationAr.trim(),
      locationEn: input.locationEn.trim(),
      capacity: Math.max(1, Number(input.capacity) || 150),
      icon: input.icon ?? 'sparkles',
      logoDataUrl: input.logoDataUrl ?? null,
      isRegistrationOpen: Boolean(input.isRegistrationOpen),
      isDefault: existing.length === 0 ? true : Boolean(input.isDefault),
      createdAt: now,
      updatedAt: now,
    };

    const next = newEvent.isDefault
      ? [newEvent, ...existing.map((e) => ({ ...e, isDefault: false }))]
      : [newEvent, ...existing];

    writeLocalEvents(next);
    appDataEvents.notify();
    return newEvent;
  },

  async update(id: string, input: UpdateClubEventInput): Promise<ClubEvent> {
    const now = new Date().toISOString();

    if (!useLocalFallback) {
      try {
        const supabase = getSupabaseClient();
        if (input.isDefault) {
          // eslint-disable-next-line @typescript-eslint/no-explicit-any
          await (supabase as any).from('events').update({ is_default: false }).neq('id', id);
        }

        const updates: Record<string, unknown> = { updated_at: now };
        if (input.slug !== undefined) updates.slug = normalizeSlug(input.slug);
        if (input.titleAr !== undefined) updates.title_ar = input.titleAr.trim();
        if (input.titleEn !== undefined) updates.title_en = input.titleEn.trim();
        if (input.descriptionAr !== undefined) updates.description_ar = input.descriptionAr.trim();
        if (input.descriptionEn !== undefined) updates.description_en = input.descriptionEn.trim();
        if (input.dateAr !== undefined) updates.date_ar = input.dateAr.trim();
        if (input.dateEn !== undefined) updates.date_en = input.dateEn.trim();
        if (input.timeAr !== undefined) updates.time_ar = input.timeAr.trim();
        if (input.timeEn !== undefined) updates.time_en = input.timeEn.trim();
        if (input.locationAr !== undefined) updates.location_ar = input.locationAr.trim();
        if (input.locationEn !== undefined) updates.location_en = input.locationEn.trim();
        if (input.capacity !== undefined) updates.capacity = Math.max(1, Number(input.capacity) || 150);
        if (input.icon !== undefined) updates.icon = input.icon;
        if (input.logoDataUrl !== undefined) updates.logo_data_url = input.logoDataUrl;
        if (input.isRegistrationOpen !== undefined) updates.is_registration_open = Boolean(input.isRegistrationOpen);
        if (input.isDefault !== undefined) updates.is_default = Boolean(input.isDefault);

        // eslint-disable-next-line @typescript-eslint/no-explicit-any
        const { data, error } = await (supabase as any)
          .from('events')
          .update(updates)
          .eq('id', id)
          .select('*')
          .single();

        if (!error && data) {
          appDataEvents.notify();
          return mapRowToEvent(data as EventRow);
        }

        if (!isMissingTableError(error)) {
          throw new AppServiceError('UNKNOWN_ERROR', error?.message ?? 'Failed to update event');
        }
        useLocalFallback = true;
      } catch (err) {
        if (err instanceof AppServiceError) throw err;
        useLocalFallback = true;
      }
    }

    const existing = readLocalEvents();
    const idx = existing.findIndex((e) => e.id === id);
    if (idx === -1) {
      throw new AppServiceError('UNKNOWN_ERROR', 'Event not found', 404);
    }

    const current = existing[idx];
    const updated: ClubEvent = {
      ...current,
      ...input,
      slug: input.slug !== undefined ? normalizeSlug(input.slug) : current.slug,
      capacity: input.capacity !== undefined ? Math.max(1, Number(input.capacity) || 150) : current.capacity,
      updatedAt: now,
    };

    const next = existing.map((e) => {
      if (e.id === id) return updated;
      return updated.isDefault ? { ...e, isDefault: false } : e;
    });

    writeLocalEvents(next);
    appDataEvents.notify();
    return updated;
  },

  async setDefault(id: string): Promise<void> {
    await this.update(id, { isDefault: true });
  },

  async remove(id: string): Promise<void> {
    if (!useLocalFallback) {
      try {
        const supabase = getSupabaseClient();
        // eslint-disable-next-line @typescript-eslint/no-explicit-any
        const { error } = await (supabase as any).from('events').delete().eq('id', id);
        if (!error) {
          appDataEvents.notify();
          return;
        }
        if (!isMissingTableError(error)) {
          throw new AppServiceError('UNKNOWN_ERROR', error.message ?? 'Failed to delete event');
        }
        useLocalFallback = true;
      } catch (err) {
        if (err instanceof AppServiceError) throw err;
        useLocalFallback = true;
      }
    }

    const existing = readLocalEvents().filter((e) => e.id !== id);
    if (existing.length > 0 && !existing.some((e) => e.isDefault)) {
      existing[0] = { ...existing[0], isDefault: true };
    }
    writeLocalEvents(existing);
    appDataEvents.notify();
  },
};
