import { useEffect, useRef, useState } from 'react';
import { Calendar, Link2, MapPin, RotateCcw, Upload, Users } from 'lucide-react';
import { Modal } from '@/components/common/Modal';
import { useLanguage } from '@/hooks/useLanguage';
import { storageService } from '@/services/storage/storageService';
import type { ClubEvent, CreateClubEventInput, EventIconKey } from '@/types/domain';
import { EVENT_ICON_OPTIONS, EventAvatar } from './EventAvatar';

interface EventFormModalProps {
  isOpen: boolean;
  onClose: () => void;
  editingEvent: ClubEvent | null;
  onSave: (payload: CreateClubEventInput) => Promise<void>;
}

function slugify(text: string): string {
  return text
    .trim()
    .toLowerCase()
    .replace(/[^a-z0-9\s-]/g, '')
    .replace(/\s+/g, '-')
    .replace(/-+/g, '-')
    .replace(/^-|-$/g, '');
}

function readFileAsDataUrl(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(String(reader.result ?? ''));
    reader.onerror = () => reject(new Error('Failed to read image'));
    reader.readAsDataURL(file);
  });
}

export function EventFormModal({
  isOpen,
  onClose,
  editingEvent,
  onSave,
}: EventFormModalProps) {
  const { language, t } = useLanguage();
  const fileInputRef = useRef<HTMLInputElement>(null);

  const [titleAr, setTitleAr] = useState('');
  const [titleEn, setTitleEn] = useState('');
  const [slug, setSlug] = useState('');
  const [slugTouched, setSlugTouched] = useState(false);
  const [descriptionAr, setDescriptionAr] = useState('');
  const [descriptionEn, setDescriptionEn] = useState('');
  const [dateAr, setDateAr] = useState('');
  const [dateEn, setDateEn] = useState('');
  const [timeAr, setTimeAr] = useState('');
  const [timeEn, setTimeEn] = useState('');
  const [locationAr, setLocationAr] = useState('');
  const [locationEn, setLocationEn] = useState('');
  const [capacity, setCapacity] = useState('150');
  const [icon, setIcon] = useState<EventIconKey>('sparkles');
  const [logoDataUrl, setLogoDataUrl] = useState<string | null>(null);
  const [uploadingLogo, setUploadingLogo] = useState(false);
  const [isRegistrationOpen, setIsRegistrationOpen] = useState(true);
  const [isDefault, setIsDefault] = useState(false);
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    if (!isOpen) return;
    setError('');
    if (editingEvent) {
      setTitleAr(editingEvent.titleAr);
      setTitleEn(editingEvent.titleEn);
      setSlug(editingEvent.slug);
      setSlugTouched(true);
      setDescriptionAr(editingEvent.descriptionAr);
      setDescriptionEn(editingEvent.descriptionEn);
      setDateAr(editingEvent.dateAr);
      setDateEn(editingEvent.dateEn);
      setTimeAr(editingEvent.timeAr);
      setTimeEn(editingEvent.timeEn);
      setLocationAr(editingEvent.locationAr);
      setLocationEn(editingEvent.locationEn);
      setCapacity(String(editingEvent.capacity));
      setIcon(editingEvent.icon ?? 'sparkles');
      setLogoDataUrl(editingEvent.logoDataUrl ?? null);
      setIsRegistrationOpen(editingEvent.isRegistrationOpen);
      setIsDefault(editingEvent.isDefault);
    } else {
      setTitleAr('');
      setTitleEn('');
      setSlug('');
      setSlugTouched(false);
      setDescriptionAr('');
      setDescriptionEn('');
      setDateAr('');
      setDateEn('');
      setTimeAr('');
      setTimeEn('');
      setLocationAr('');
      setLocationEn('');
      setCapacity('150');
      setIcon('sparkles');
      setLogoDataUrl(null);
      setIsRegistrationOpen(true);
      setIsDefault(false);
    }
  }, [isOpen, editingEvent]);

  const handleTitleEnChange = (val: string) => {
    setTitleEn(val);
    if (!slugTouched) {
      setSlug(slugify(val));
    }
  };

  const handleLogoUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploadingLogo(true);
    setError('');
    try {
      const uploaded = await storageService.uploadClubLogo(file);
      setLogoDataUrl(uploaded.publicUrl);
    } catch {
      try {
        const dataUrl = await readFileAsDataUrl(file);
        setLogoDataUrl(dataUrl);
      } catch {
        setError(t('admin.eventSettings.logoUploadError'));
      }
    } finally {
      setUploadingLogo(false);
      if (e.target) e.target.value = '';
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');

    if (!titleAr.trim()) {
      setError(t('admin.events.errors.titleRequired'));
      return;
    }

    setSubmitting(true);
    try {
      await onSave({
        slug: slug.trim() || slugify(titleEn) || `event-${Date.now().toString(36)}`,
        titleAr: titleAr.trim(),
        titleEn: titleEn.trim() || titleAr.trim(),
        descriptionAr: descriptionAr.trim(),
        descriptionEn: descriptionEn.trim(),
        dateAr: dateAr.trim(),
        dateEn: dateEn.trim(),
        timeAr: timeAr.trim(),
        timeEn: timeEn.trim(),
        locationAr: locationAr.trim(),
        locationEn: locationEn.trim(),
        capacity: Math.max(1, Number(capacity) || 150),
        icon,
        logoDataUrl,
        isRegistrationOpen,
        isDefault,
      });
      onClose();
    } catch (err) {
      setError(err instanceof Error ? err.message : t('admin.eventSettings.saveErrorToast'));
    } finally {
      setSubmitting(false);
    }
  };

  const previewSlug = slug.trim() || 'your-event';

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title={editingEvent ? t('admin.events.modal.editTitle') : t('admin.events.modal.addTitle')}
      maxWidthClass="max-w-2xl"
    >
      <form onSubmit={handleSubmit} className="flex flex-col gap-3.5">
        {error && (
          <div className="p-3 rounded-md bg-red-50 border border-red-200 text-red-700 text-xs font-semibold">
            {error}
          </div>
        )}

        {/* Event Icon & Custom Logo Section */}
        <div className="bg-[#F4F8FD] border border-[#D4E2F4] rounded-lg p-3 flex flex-col gap-3">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-center gap-3">
              <EventAvatar icon={icon} logoDataUrl={logoDataUrl} title={titleAr || 'Event'} size="lg" />
              <div className="flex flex-col">
                <span className="text-xs font-extrabold text-[#12365C]">
                  {t('admin.events.modal.identityTitle')}
                </span>
                <span className="text-[11px] text-[#64748B]">
                  {t('admin.events.modal.identityHint')}
                </span>
              </div>
            </div>

            <div className="flex items-center gap-2">
              <input
                ref={fileInputRef}
                type="file"
                accept="image/*"
                onChange={handleLogoUpload}
                className="hidden"
              />
              <button
                type="button"
                onClick={() => fileInputRef.current?.click()}
                disabled={uploadingLogo}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-md bg-white border border-[#BBD0E8] hover:border-[#1769B5] text-[#12365C] text-xs font-bold transition-colors cursor-pointer"
              >
                <Upload className="w-3.5 h-3.5 text-[#1769B5]" />
                <span>
                  {uploadingLogo ? t('common.loading') : t('admin.events.modal.uploadLogo')}
                </span>
              </button>

              {logoDataUrl && (
                <button
                  type="button"
                  onClick={() => setLogoDataUrl(null)}
                  className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-md bg-red-50 hover:bg-red-100 text-red-700 text-xs font-bold transition-colors cursor-pointer"
                >
                  <RotateCcw className="w-3 h-3" />
                  <span>{t('admin.events.modal.removeLogo')}</span>
                </button>
              )}
            </div>
          </div>

          {/* Icon Presets */}
          <div className="grid grid-cols-4 sm:grid-cols-8 gap-1.5">
            {EVENT_ICON_OPTIONS.map((opt) => {
              const selected = !logoDataUrl && icon === opt.key;
              return (
                <button
                  key={opt.key}
                  type="button"
                  onClick={() => {
                    setIcon(opt.key);
                    setLogoDataUrl(null);
                  }}
                  title={language === 'ar' ? opt.labelAr : opt.labelEn}
                  className={`flex flex-col items-center gap-1 p-1.5 rounded-md border text-[10px] font-bold transition-all cursor-pointer ${
                    selected
                      ? 'bg-[#12365C] text-white border-[#12365C]'
                      : 'bg-white text-[#475569] border-[#D4E2F4] hover:border-[#1769B5]'
                  }`}
                >
                  <EventAvatar icon={opt.key} size="sm" />
                  <span className="truncate w-full text-center">
                    {language === 'ar' ? opt.labelAr : opt.labelEn}
                  </span>
                </button>
              );
            })}
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <div className="flex flex-col gap-1.5">
            <label className="type-label-md text-[#12365C] font-bold">
              {t('admin.events.modal.titleAr')} *
            </label>
            <input
              type="text"
              value={titleAr}
              onChange={(e) => setTitleAr(e.target.value)}
              placeholder={language === 'ar' ? 'مثال: ورشة الذكاء الاصطناعي' : 'Arabic title'}
              className="w-full px-3 py-2 rounded-md bg-[#F4F8FD] border border-[#C5D8EE] text-xs font-bold text-[#12365C] focus:outline-none focus:border-[#1769B5]"
              required
            />
          </div>

          <div className="flex flex-col gap-1.5">
            <label className="type-label-md text-[#12365C] font-bold">
              {t('admin.events.modal.titleEn')}
            </label>
            <input
              type="text"
              dir="ltr"
              value={titleEn}
              onChange={(e) => handleTitleEnChange(e.target.value)}
              placeholder="e.g. AI Innovation Workshop"
              className="w-full px-3 py-2 rounded-md bg-[#F4F8FD] border border-[#C5D8EE] text-xs font-bold text-[#12365C] text-left focus:outline-none focus:border-[#1769B5]"
            />
          </div>
        </div>

        {/* Dedicated Slug URL */}
        <div className="flex flex-col gap-1.5">
          <label className="type-label-md text-[#12365C] font-bold flex items-center gap-1.5">
            <Link2 className="w-3.5 h-3.5 text-[#1769B5]" />
            <span>{t('admin.events.modal.slugLabel')}</span>
          </label>
          <input
            type="text"
            dir="ltr"
            value={slug}
            onChange={(e) => {
              setSlugTouched(true);
              setSlug(e.target.value);
            }}
            placeholder="ai-workshop-2026"
            className="w-full px-3 py-2 rounded-md bg-[#F4F8FD] border border-[#C5D8EE] text-xs font-mono text-[#12365C] text-left focus:outline-none focus:border-[#1769B5]"
          />
          <span className="text-[11px] text-[#64748B]" dir="ltr">
            {t('admin.events.modal.linkPreview')}: <strong className="text-[#1769B5]">/event/{previewSlug}</strong>
          </span>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <div className="flex flex-col gap-1.5">
            <label className="type-label-md text-[#12365C] font-bold">
              {t('admin.events.modal.descAr')}
            </label>
            <textarea
              rows={2}
              value={descriptionAr}
              onChange={(e) => setDescriptionAr(e.target.value)}
              className="w-full px-3 py-2 rounded-md bg-[#F4F8FD] border border-[#C5D8EE] text-xs text-[#12365C] focus:outline-none focus:border-[#1769B5]"
            />
          </div>
          <div className="flex flex-col gap-1.5">
            <label className="type-label-md text-[#12365C] font-bold">
              {t('admin.events.modal.descEn')}
            </label>
            <textarea
              rows={2}
              dir="ltr"
              value={descriptionEn}
              onChange={(e) => setDescriptionEn(e.target.value)}
              className="w-full px-3 py-2 rounded-md bg-[#F4F8FD] border border-[#C5D8EE] text-xs text-[#12365C] text-left focus:outline-none focus:border-[#1769B5]"
            />
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
          <div className="flex flex-col gap-1.5">
            <label className="type-label-md text-[#12365C] font-bold flex items-center gap-1">
              <Calendar className="w-3.5 h-3.5 text-[#1769B5]" />
              <span>{t('admin.events.modal.dateAr')}</span>
            </label>
            <input
              type="text"
              value={dateAr}
              onChange={(e) => {
                setDateAr(e.target.value);
                if (!dateEn) setDateEn(e.target.value);
              }}
              placeholder={language === 'ar' ? '15 ديسمبر 2026' : 'Event date'}
              className="w-full px-3 py-2 rounded-md bg-[#F4F8FD] border border-[#C5D8EE] text-xs font-medium text-[#12365C] focus:outline-none focus:border-[#1769B5]"
            />
          </div>

          <div className="flex flex-col gap-1.5">
            <label className="type-label-md text-[#12365C] font-bold flex items-center gap-1">
              <MapPin className="w-3.5 h-3.5 text-[#1769B5]" />
              <span>{t('admin.events.modal.locationAr')}</span>
            </label>
            <input
              type="text"
              value={locationAr}
              onChange={(e) => {
                setLocationAr(e.target.value);
                if (!locationEn) setLocationEn(e.target.value);
              }}
              placeholder={language === 'ar' ? 'قاعة المحاضرات الكبرى' : 'Location'}
              className="w-full px-3 py-2 rounded-md bg-[#F4F8FD] border border-[#C5D8EE] text-xs font-medium text-[#12365C] focus:outline-none focus:border-[#1769B5]"
            />
          </div>

          <div className="flex flex-col gap-1.5">
            <label className="type-label-md text-[#12365C] font-bold flex items-center gap-1">
              <Users className="w-3.5 h-3.5 text-[#1769B5]" />
              <span>{t('admin.events.modal.capacity')}</span>
            </label>
            <input
              type="number"
              min="1"
              value={capacity}
              onChange={(e) => setCapacity(e.target.value)}
              className="w-full px-3 py-2 rounded-md bg-[#F4F8FD] border border-[#C5D8EE] text-xs font-bold text-[#12365C] focus:outline-none focus:border-[#1769B5]"
            />
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-4 pt-1">
          <label className="flex items-center gap-2 text-xs font-bold text-[#12365C] cursor-pointer">
            <input
              type="checkbox"
              checked={isRegistrationOpen}
              onChange={(e) => setIsRegistrationOpen(e.target.checked)}
              className="w-4 h-4 accent-[#12365C]"
            />
            <span>{t('admin.events.modal.isOpen')}</span>
          </label>

          <label className="flex items-center gap-2 text-xs font-bold text-[#12365C] cursor-pointer">
            <input
              type="checkbox"
              checked={isDefault}
              onChange={(e) => setIsDefault(e.target.checked)}
              className="w-4 h-4 accent-[#12365C]"
            />
            <span>{t('admin.events.modal.isDefault')}</span>
          </label>
        </div>

        <div className="flex items-center justify-end gap-2 pt-2 border-t border-[#D4E2F4]">
          <button
            type="button"
            onClick={onClose}
            className="px-4 py-2 rounded-md bg-[#EFF5FC] hover:bg-[#DCE9F8] text-[#12365C] text-xs font-bold transition-colors cursor-pointer"
          >
            {t('common.cancel')}
          </button>
          <button
            type="submit"
            disabled={submitting}
            className="px-5 py-2 rounded-md bg-[#12365C] hover:bg-[#1769B5] disabled:opacity-60 text-white text-xs font-bold transition-colors cursor-pointer"
          >
            {submitting ? t('common.saving') : t('common.save')}
          </button>
        </div>
      </form>
    </Modal>
  );
}
