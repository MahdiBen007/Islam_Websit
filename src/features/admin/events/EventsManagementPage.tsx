import { useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  Calendar,
  Copy,
  Edit3,
  ExternalLink,
  MapPin,
  Plus,
  Star,
  Trash2,
  Users,
} from 'lucide-react';
import { ConfirmDialog } from '@/components/feedback/ConfirmDialog';
import { useAppData } from '@/app/providers/AppDataProvider';
import { useToast } from '@/app/providers/ToastProvider';
import { useLanguage } from '@/hooks/useLanguage';
import { eventService } from '@/services/events/eventService';
import type { ClubEvent, CreateClubEventInput } from '@/types/domain';
import { EventAvatar } from './EventAvatar';
import { EventFormModal } from './EventFormModal';

export function EventsManagementPage() {
  const { events, registrations } = useAppData();
  const { language, t } = useLanguage();
  const { showToast } = useToast();
  const navigate = useNavigate();

  const [modalOpen, setModalOpen] = useState(false);
  const [editingEvent, setEditingEvent] = useState<ClubEvent | null>(null);
  const [deleteTarget, setDeleteTarget] = useState<ClubEvent | null>(null);

  // Isolated per-event registrant counts
  const countsByEvent = useMemo(() => {
    const map: Record<string, number> = {};
    for (const r of registrations) {
      if (r.eventId) {
        map[r.eventId] = (map[r.eventId] ?? 0) + 1;
      }
    }
    return map;
  }, [registrations]);

  const handleOpenCreate = () => {
    setEditingEvent(null);
    setModalOpen(true);
  };

  const handleOpenEdit = (evt: ClubEvent) => {
    setEditingEvent(evt);
    setModalOpen(true);
  };

  const handleSave = async (payload: CreateClubEventInput) => {
    if (editingEvent) {
      await eventService.update(editingEvent.id, payload);
      showToast(t('admin.events.toasts.updated'), 'success');
    } else {
      await eventService.create(payload);
      showToast(t('admin.events.toasts.created'), 'success');
    }
  };

  const handleCopyLink = async (slug: string) => {
    const url = `${window.location.origin}/event/${slug}`;
    try {
      await navigator.clipboard.writeText(url);
      showToast(t('admin.events.toasts.linkCopied'), 'success');
    } catch {
      showToast(url, 'info');
    }
  };

  const handleSetDefault = async (id: string) => {
    await eventService.setDefault(id);
    showToast(t('admin.events.toasts.defaultUpdated'), 'success');
  };

  const handleConfirmDelete = async () => {
    if (!deleteTarget) return;
    await eventService.remove(deleteTarget.id);
    setDeleteTarget(null);
    showToast(t('admin.events.toasts.deleted'), 'success');
  };

  return (
    <div className="flex flex-col gap-3.5">
      {/* Header */}
      <div className="bg-white rounded-lg border border-[#C5D8EE] shadow-xs px-4 py-3.5 sm:px-5 sm:py-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <div className="flex items-center gap-2">
            <h1 className="text-base sm:text-lg text-[#12365C] font-extrabold">
              {t('admin.events.title')}
            </h1>
            <span className="px-2 py-0.5 rounded-md bg-[#EDF4FC] text-[#1769B5] text-xs font-bold border border-[#C5D8EE]">
              {events.length}
            </span>
          </div>
          <p className="text-xs text-[#64748B] mt-0.5">{t('admin.events.subtitle')}</p>
        </div>

        <button
          type="button"
          onClick={handleOpenCreate}
          data-testid="create-event-btn"
          className="w-full sm:w-auto inline-flex items-center justify-center gap-1.5 px-4 py-2 rounded-md bg-[#12365C] hover:bg-[#1769B5] text-white text-xs font-bold transition-colors cursor-pointer"
        >
          <Plus className="w-4 h-4 text-[#F5C928]" />
          <span>{t('admin.events.createBtn')}</span>
        </button>
      </div>

      {/* Events Grid */}
      {events.length === 0 ? (
        <div className="bg-white rounded-lg border border-[#C5D8EE] p-10 text-center flex flex-col items-center gap-3">
          <Calendar className="w-8 h-8 text-[#1769B5]" />
          <p className="text-sm font-bold text-[#12365C]">{t('admin.events.emptyTitle')}</p>
          <button
            type="button"
            onClick={handleOpenCreate}
            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-md bg-[#12365C] text-white text-xs font-bold cursor-pointer"
          >
            <Plus className="w-4 h-4 text-[#F5C928]" />
            <span>{t('admin.events.createBtn')}</span>
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
          {events.map((evt) => {
            const title = language === 'ar' ? evt.titleAr : evt.titleEn;
            const date = language === 'ar' ? evt.dateAr : evt.dateEn;
            const location = language === 'ar' ? evt.locationAr : evt.locationEn;
            const regCount = countsByEvent[evt.id] ?? 0;

            return (
              <div
                key={evt.id}
                className={`bg-white rounded-lg border p-4 shadow-xs flex flex-col justify-between gap-3 ${
                  evt.isDefault ? 'border-[#1769B5] ring-1 ring-[#1769B5]/20' : 'border-[#C5D8EE]'
                }`}
              >
                <div className="flex flex-col gap-2">
                  <div className="flex items-start justify-between gap-2">
                    <div className="flex items-start gap-2.5 min-w-0">
                      <EventAvatar
                        icon={evt.icon}
                        logoDataUrl={evt.logoDataUrl}
                        title={title}
                        size="md"
                      />
                      <div className="min-w-0">
                        <div className="flex flex-wrap items-center gap-1.5 mb-1">
                          {evt.isDefault && (
                            <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded bg-[#12365C] text-[#F5C928] text-[10px] font-bold">
                              <Star className="w-3 h-3 fill-current" />
                              <span>{t('admin.events.mainBadge')}</span>
                            </span>
                          )}
                          <span
                            className={`px-2 py-0.5 rounded text-[10px] font-bold ${
                              evt.isRegistrationOpen
                                ? 'bg-emerald-50 text-emerald-700 border border-emerald-200'
                                : 'bg-red-50 text-red-700 border border-red-200'
                            }`}
                          >
                            {evt.isRegistrationOpen ? t('event.statusOpen') : t('event.statusClosed')}
                          </span>
                        </div>
                        <h2 className="text-sm sm:text-base font-extrabold text-[#12365C] truncate">
                          {title}
                        </h2>
                      </div>
                    </div>

                    <div className="flex items-center gap-1 shrink-0">
                      <button
                        type="button"
                        onClick={() => handleOpenEdit(evt)}
                        aria-label={t('common.edit')}
                        className="p-1.5 rounded-md text-[#1769B5] hover:bg-[#EFF5FC] cursor-pointer"
                      >
                        <Edit3 className="w-3.5 h-3.5" />
                      </button>
                      <button
                        type="button"
                        onClick={() => setDeleteTarget(evt)}
                        aria-label={t('common.delete')}
                        className="p-1.5 rounded-md text-red-600 hover:bg-red-50 cursor-pointer"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </div>

                  <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-[#475569]">
                    {date && (
                      <span className="inline-flex items-center gap-1">
                        <Calendar className="w-3.5 h-3.5 text-[#1769B5]" />
                        <span>{date}</span>
                      </span>
                    )}
                    {location && (
                      <span className="inline-flex items-center gap-1">
                        <MapPin className="w-3.5 h-3.5 text-[#1769B5]" />
                        <span>{location}</span>
                      </span>
                    )}
                  </div>

                  {/* Isolated Link & Count */}
                  <div className="flex flex-wrap items-center justify-between gap-2 bg-[#F8FBFF] border border-[#E8F0FA] rounded-md px-3 py-2 text-xs">
                    <span className="font-mono text-[11px] text-[#1769B5] truncate" dir="ltr">
                      /event/{evt.slug}
                    </span>
                    <span className="inline-flex items-center gap-1 font-extrabold text-[#12365C]">
                      <Users className="w-3.5 h-3.5 text-[#1769B5]" />
                      <span>
                        {regCount} / {evt.capacity}
                      </span>
                    </span>
                  </div>
                </div>

                {/* Actions */}
                <div className="flex flex-wrap items-center gap-2 pt-2 border-t border-[#E8F0FA]">
                  <button
                    type="button"
                    onClick={() => navigate(`/admin/registrations?eventId=${evt.id}`)}
                    className="flex-1 sm:flex-none inline-flex items-center justify-center gap-1.5 px-3 py-1.5 rounded-md bg-[#12365C] hover:bg-[#1769B5] text-white text-xs font-bold transition-colors cursor-pointer"
                  >
                    <Users className="w-3.5 h-3.5 text-[#F5C928]" />
                    <span>{t('admin.events.viewRegistrants')} ({regCount})</span>
                  </button>

                  <button
                    type="button"
                    onClick={() => handleCopyLink(evt.slug)}
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-md bg-[#EFF5FC] hover:bg-[#DCE9F8] text-[#12365C] text-xs font-bold transition-colors cursor-pointer"
                  >
                    <Copy className="w-3.5 h-3.5" />
                    <span>{t('admin.events.copyLink')}</span>
                  </button>

                  <a
                    href={`/event/${evt.slug}`}
                    target="_blank"
                    rel="noreferrer"
                    className="p-1.5 rounded-md bg-[#F4F8FD] hover:bg-[#DCE9F8] text-[#1769B5]"
                    aria-label={t('admin.topbar.previewSite')}
                  >
                    <ExternalLink className="w-3.5 h-3.5" />
                  </a>

                  {!evt.isDefault && (
                    <button
                      type="button"
                      onClick={() => handleSetDefault(evt.id)}
                      className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-md border border-[#C5D8EE] hover:border-[#1769B5] text-[#12365C] text-[11px] font-bold transition-colors cursor-pointer"
                    >
                      <Star className="w-3 h-3" />
                      <span>{t('admin.events.setMain')}</span>
                    </button>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      )}

      <EventFormModal
        isOpen={modalOpen}
        onClose={() => setModalOpen(false)}
        editingEvent={editingEvent}
        onSave={handleSave}
      />

      <ConfirmDialog
        isOpen={Boolean(deleteTarget)}
        title={t('admin.events.deleteConfirm.title')}
        message={t('admin.events.deleteConfirm.message')}
        confirmLabel={t('common.delete')}
        variant="danger"
        onConfirm={handleConfirmDelete}
        onClose={() => setDeleteTarget(null)}
      />
    </div>
  );
}
