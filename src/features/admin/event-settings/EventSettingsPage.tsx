import { useEffect, useRef, useState } from 'react';
import { useForm } from 'react-hook-form';
import { RotateCcw, Save, Upload } from 'lucide-react';
import officialLogo from '@/assets/club-logo.png';
import { useAppData } from '@/app/providers/AppDataProvider';
import { useToast } from '@/app/providers/ToastProvider';
import { useLanguage } from '@/hooks/useLanguage';
import { settingsService } from '@/services/settings/settingsService';
import { storageService } from '@/services/storage/storageService';
import type { EventSettings, PageCustomizationSettings } from '@/types/domain';

type EventSettingsFormValues = EventSettings & {
  eventLogoPath?: string | null;
  heroBadgeAr: string;
  heroBadgeEn: string;
  heroHeadlineAr: string;
  heroHeadlineEn: string;
  heroDescriptionAr: string;
  heroDescriptionEn: string;
  ctaButtonTextAr: string;
  ctaButtonTextEn: string;
  showMetricsBar: boolean;
  showAboutSection: boolean;
  showCapCutBanner: boolean;
};

export function EventSettingsPage() {
  const { eventSettings, pageSettings } = useAppData();
  const { t } = useLanguage();
  const { showToast } = useToast();
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [isUploadingLogo, setIsUploadingLogo] = useState(false);

  const {
    register,
    handleSubmit,
    reset,
    watch,
    setValue,
    formState: { isSubmitting },
  } = useForm<EventSettingsFormValues>({
    defaultValues: {
      ...eventSettings,
      heroBadgeAr: pageSettings.heroBadgeAr,
      heroBadgeEn: pageSettings.heroBadgeEn,
      heroHeadlineAr: pageSettings.heroHeadlineAr,
      heroHeadlineEn: pageSettings.heroHeadlineEn,
      heroDescriptionAr: pageSettings.heroDescriptionAr,
      heroDescriptionEn: pageSettings.heroDescriptionEn,
      ctaButtonTextAr: pageSettings.ctaButtonTextAr,
      ctaButtonTextEn: pageSettings.ctaButtonTextEn,
      showMetricsBar: pageSettings.showMetricsBar,
      showAboutSection: pageSettings.showAboutSection,
      showCapCutBanner: pageSettings.showCapCutBanner,
    },
  });

  useEffect(() => {
    reset({
      ...eventSettings,
      heroBadgeAr: pageSettings.heroBadgeAr,
      heroBadgeEn: pageSettings.heroBadgeEn,
      heroHeadlineAr: pageSettings.heroHeadlineAr,
      heroHeadlineEn: pageSettings.heroHeadlineEn,
      heroDescriptionAr: pageSettings.heroDescriptionAr,
      heroDescriptionEn: pageSettings.heroDescriptionEn,
      ctaButtonTextAr: pageSettings.ctaButtonTextAr,
      ctaButtonTextEn: pageSettings.ctaButtonTextEn,
      showMetricsBar: pageSettings.showMetricsBar,
      showAboutSection: pageSettings.showAboutSection,
      showCapCutBanner: pageSettings.showCapCutBanner,
    });
  }, [eventSettings, pageSettings, reset]);

  const currentLogo = watch('logoDataUrl');
  const currentLogoPath = watch('eventLogoPath');

  const handleLogoFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setIsUploadingLogo(true);
    try {
      const uploaded = await storageService.uploadClubLogo(file, currentLogoPath);
      setValue('logoDataUrl', uploaded.publicUrl, { shouldDirty: true });
      setValue('eventLogoPath', uploaded.path, { shouldDirty: true });
      showToast(t('admin.eventSettings.logoUploadedToast'), 'success');
    } catch {
      showToast(t('admin.eventSettings.logoUploadError'), 'error');
    } finally {
      setIsUploadingLogo(false);
      if (e.target) e.target.value = '';
    }
  };

  const handleRestoreOfficialLogo = async () => {
    if (currentLogoPath) {
      await storageService.deleteClubLogo(currentLogoPath).catch(() => undefined);
    }
    setValue('logoDataUrl', null, { shouldDirty: true });
    setValue('eventLogoPath', null, { shouldDirty: true });
  };

  const onSubmit = async (values: EventSettingsFormValues) => {
    try {
      const nextPageSettings: PageCustomizationSettings = {
        ...pageSettings,
        heroBadgeAr: values.heroBadgeAr,
        heroBadgeEn: values.heroBadgeEn,
        heroHeadlineAr: values.heroHeadlineAr,
        heroHeadlineEn: values.heroHeadlineEn,
        heroDescriptionAr: values.heroDescriptionAr,
        heroDescriptionEn: values.heroDescriptionEn,
        ctaButtonTextAr: values.ctaButtonTextAr,
        ctaButtonTextEn: values.ctaButtonTextEn,
        showMetricsBar: Boolean(values.showMetricsBar),
        showAboutSection: Boolean(values.showAboutSection),
        showCapCutBanner: Boolean(values.showCapCutBanner),
      };

      await Promise.all([
        settingsService.updateEventSettings({
          ...values,
          capacity: Number(values.capacity) || 150,
        }),
        settingsService.updatePageSettings(nextPageSettings),
      ]);
      showToast(t('admin.eventSettings.savedToast'), 'success');
    } catch {
      showToast(t('admin.eventSettings.saveErrorToast'), 'error');
    }
  };

  return (
    <div className="flex flex-col w-full gap-3.5 sm:gap-4 pb-6">
      <section className="bg-white p-3.5 sm:p-4 rounded-xl shadow-[0_4px_14px_-6px_rgba(18,54,92,0.09)] border border-[#C5D8EE]">
        <h1 className="text-lg sm:text-xl text-[#12365C] font-bold">
          {t('admin.eventSettings.title')}
        </h1>
        <p className="text-xs sm:text-[13px] text-[#475569] mt-0.5">
          {t('admin.eventSettings.subtitle')}
        </p>
      </section>

      <form
        onSubmit={handleSubmit(onSubmit)}
        className="flex flex-col gap-3.5 sm:gap-4"
        data-testid="event-settings-form"
      >
        {/* Logo & Basic Info */}
        <section className="bg-white p-3.5 sm:p-4 rounded-xl shadow-[0_4px_14px_-6px_rgba(18,54,92,0.09)] border border-[#C5D8EE] flex flex-col gap-3.5">
          <h2 className="text-sm sm:text-base text-[#12365C] font-bold pb-2 border-b border-[#E4EDF7]">
            {t('admin.eventSettings.basicInfoSection')}
          </h2>

          {/* Club Logo Preview & Controls */}
          <div className="p-3.5 sm:p-4 rounded-xl bg-[#F4F8FD] border border-[#D4E2F4] flex flex-col sm:flex-row sm:items-center justify-between gap-3.5">
            <div className="flex items-center gap-3.5">
              <img
                src={currentLogo || officialLogo}
                alt={t('admin.eventSettings.logoTitle')}
                className="w-14 h-14 sm:w-16 sm:h-16 rounded-xl object-contain bg-white p-1 border border-[#C5D8EE] shrink-0"
              />
              <div>
                <p className="type-label-md sm:type-label-lg text-[#12365C] font-bold">
                  {t('admin.eventSettings.logoTitle')}
                </p>
                <p className="type-body-sm text-[#475569]">
                  {t('admin.eventSettings.logoHint')}
                </p>
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-2 shrink-0">
              <input
                ref={fileInputRef}
                type="file"
                accept="image/png,image/jpeg,image/webp,image/svg+xml"
                onChange={handleLogoFileChange}
                className="hidden"
              />
              <button
                type="button"
                disabled={isUploadingLogo}
                onClick={() => fileInputRef.current?.click()}
                className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg bg-white border border-[#BBD0E8] text-[#12365C] hover:bg-[#EAF1FA] font-semibold type-label-sm cursor-pointer disabled:opacity-60"
              >
                <Upload className="w-4 h-4 text-[#1769B5]" aria-hidden="true" />
                <span>
                  {isUploadingLogo
                    ? t('admin.eventSettings.uploadingLogo')
                    : t('admin.eventSettings.uploadLogo')}
                </span>
              </button>
              {currentLogo && (
                <button
                  type="button"
                  disabled={isUploadingLogo}
                  onClick={() => void handleRestoreOfficialLogo()}
                  className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg bg-[#FEF3C7] border border-[#FCD34D] text-[#92400E] hover:bg-[#FDE68A] font-semibold type-label-sm cursor-pointer disabled:opacity-60"
                >
                  <RotateCcw className="w-4 h-4" aria-hidden="true" />
                  <span>{t('admin.eventSettings.restoreOfficialLogo')}</span>
                </button>
              )}
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-3.5 sm:gap-4">
            <div className="flex flex-col gap-1.5">
              <label htmlFor="ev-clubNameAr" className="type-label-md text-[#12365C] font-semibold">
                {t('admin.eventSettings.clubNameAr')}
              </label>
              <input
                id="ev-clubNameAr"
                type="text"
                dir="rtl"
                {...register('clubNameAr')}
                className="w-full px-3.5 py-2.5 rounded-lg bg-[#F8FBFF] border border-[#BBD0E8] text-[#12365C] focus:bg-white focus:outline-none focus:border-[#1769B5] focus:ring-2 focus:ring-[#1769B5]/20 type-body-sm"
              />
            </div>

            <div className="flex flex-col gap-1.5">
              <label htmlFor="ev-clubNameEn" className="type-label-md text-[#12365C] font-semibold">
                {t('admin.eventSettings.clubNameEn')}
              </label>
              <input
                id="ev-clubNameEn"
                type="text"
                dir="ltr"
                {...register('clubNameEn')}
                className="w-full px-3.5 py-2.5 rounded-lg bg-[#F8FBFF] border border-[#BBD0E8] text-[#12365C] focus:bg-white focus:outline-none focus:border-[#1769B5] focus:ring-2 focus:ring-[#1769B5]/20 type-body-sm text-left"
              />
            </div>

            <div className="flex flex-col gap-1.5">
              <label htmlFor="ev-eventNameAr" className="type-label-md text-[#12365C] font-semibold">
                {t('admin.eventSettings.eventNameAr')}
              </label>
              <input
                id="ev-eventNameAr"
                type="text"
                dir="rtl"
                {...register('eventNameAr')}
                className="w-full px-3.5 py-2.5 rounded-lg bg-[#F8FBFF] border border-[#BBD0E8] text-[#12365C] focus:bg-white focus:outline-none focus:border-[#1769B5] focus:ring-2 focus:ring-[#1769B5]/20 type-body-sm"
              />
            </div>

            <div className="flex flex-col gap-1.5">
              <label htmlFor="ev-eventNameEn" className="type-label-md text-[#12365C] font-semibold">
                {t('admin.eventSettings.eventNameEn')}
              </label>
              <input
                id="ev-eventNameEn"
                type="text"
                dir="ltr"
                {...register('eventNameEn')}
                className="w-full px-3.5 py-2.5 rounded-lg bg-[#F8FBFF] border border-[#BBD0E8] text-[#12365C] focus:bg-white focus:outline-none focus:border-[#1769B5] focus:ring-2 focus:ring-[#1769B5]/20 type-body-sm text-left"
              />
            </div>

            <div className="flex flex-col gap-1.5">
              <label htmlFor="ev-descAr" className="type-label-md text-[#12365C] font-semibold">
                {t('admin.eventSettings.descriptionAr')}
              </label>
              <textarea
                id="ev-descAr"
                rows={3}
                dir="rtl"
                {...register('descriptionAr')}
                className="w-full p-3.5 rounded-lg bg-[#F8FBFF] border border-[#BBD0E8] text-[#12365C] focus:bg-white focus:outline-none focus:border-[#1769B5] focus:ring-2 focus:ring-[#1769B5]/20 type-body-sm resize-none"
              />
            </div>

            <div className="flex flex-col gap-1.5">
              <label htmlFor="ev-descEn" className="type-label-md text-[#12365C] font-semibold">
                {t('admin.eventSettings.descriptionEn')}
              </label>
              <textarea
                id="ev-descEn"
                rows={3}
                dir="ltr"
                {...register('descriptionEn')}
                className="w-full p-3.5 rounded-lg bg-[#F8FBFF] border border-[#BBD0E8] text-[#12365C] focus:bg-white focus:outline-none focus:border-[#1769B5] focus:ring-2 focus:ring-[#1769B5]/20 type-body-sm text-left resize-none"
              />
            </div>
          </div>
        </section>

        {/* Schedule & Venue */}
        <section className="bg-white p-3.5 sm:p-4 rounded-xl shadow-[0_4px_14px_-6px_rgba(18,54,92,0.09)] border border-[#C5D8EE] flex flex-col gap-3.5">
          <h2 className="text-sm sm:text-base text-[#12365C] font-bold pb-2 border-b border-[#E4EDF7]">
            {t('admin.eventSettings.scheduleSection')}
          </h2>

          <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-3.5 sm:gap-4">
            <div className="flex flex-col gap-1.5">
              <label htmlFor="ev-dateAr" className="type-label-md text-[#12365C] font-semibold">
                {t('admin.eventSettings.dateAr')}
              </label>
              <input
                id="ev-dateAr"
                type="text"
                dir="rtl"
                {...register('dateAr')}
                className="w-full px-3.5 py-2.5 rounded-lg bg-[#F8FBFF] border border-[#BBD0E8] text-[#12365C] focus:bg-white focus:outline-none focus:border-[#1769B5] focus:ring-2 focus:ring-[#1769B5]/20 type-body-sm"
              />
            </div>

            <div className="flex flex-col gap-1.5">
              <label htmlFor="ev-dateEn" className="type-label-md text-[#12365C] font-semibold">
                {t('admin.eventSettings.dateEn')}
              </label>
              <input
                id="ev-dateEn"
                type="text"
                dir="ltr"
                {...register('dateEn')}
                className="w-full px-3.5 py-2.5 rounded-lg bg-[#F8FBFF] border border-[#BBD0E8] text-[#12365C] focus:bg-white focus:outline-none focus:border-[#1769B5] focus:ring-2 focus:ring-[#1769B5]/20 type-body-sm text-left"
              />
            </div>

            <div className="flex flex-col gap-1.5">
              <label htmlFor="ev-capacity" className="type-label-md text-[#12365C] font-semibold">
                {t('admin.eventSettings.capacity')}
              </label>
              <input
                id="ev-capacity"
                type="number"
                min={1}
                {...register('capacity', { valueAsNumber: true })}
                className="w-full px-3.5 py-2.5 rounded-lg bg-[#F8FBFF] border border-[#BBD0E8] text-[#12365C] focus:bg-white focus:outline-none focus:border-[#1769B5] focus:ring-2 focus:ring-[#1769B5]/20 type-body-sm"
              />
            </div>

            <div className="flex flex-col gap-1.5">
              <label htmlFor="ev-timeAr" className="type-label-md text-[#12365C] font-semibold">
                {t('admin.eventSettings.timeAr')}
              </label>
              <input
                id="ev-timeAr"
                type="text"
                dir="rtl"
                {...register('timeAr')}
                className="w-full px-3.5 py-2.5 rounded-lg bg-[#F8FBFF] border border-[#BBD0E8] text-[#12365C] focus:bg-white focus:outline-none focus:border-[#1769B5] focus:ring-2 focus:ring-[#1769B5]/20 type-body-sm"
              />
            </div>

            <div className="flex flex-col gap-1.5">
              <label htmlFor="ev-timeEn" className="type-label-md text-[#12365C] font-semibold">
                {t('admin.eventSettings.timeEn')}
              </label>
              <input
                id="ev-timeEn"
                type="text"
                dir="ltr"
                {...register('timeEn')}
                className="w-full px-3.5 py-2.5 rounded-lg bg-[#F8FBFF] border border-[#BBD0E8] text-[#12365C] focus:bg-white focus:outline-none focus:border-[#1769B5] focus:ring-2 focus:ring-[#1769B5]/20 type-body-sm text-left"
              />
            </div>

            <div className="flex flex-col gap-1.5">
              <label htmlFor="ev-organizerAr" className="type-label-md text-[#12365C] font-semibold">
                {t('admin.eventSettings.organizerAr')}
              </label>
              <input
                id="ev-organizerAr"
                type="text"
                dir="rtl"
                {...register('organizerAr')}
                className="w-full px-3.5 py-2.5 rounded-lg bg-[#F8FBFF] border border-[#BBD0E8] text-[#12365C] focus:bg-white focus:outline-none focus:border-[#1769B5] focus:ring-2 focus:ring-[#1769B5]/20 type-body-sm"
              />
            </div>

            <div className="flex flex-col gap-1.5">
              <label htmlFor="ev-locationAr" className="type-label-md text-[#12365C] font-semibold">
                {t('admin.eventSettings.locationAr')}
              </label>
              <input
                id="ev-locationAr"
                type="text"
                dir="rtl"
                {...register('locationAr')}
                className="w-full px-3.5 py-2.5 rounded-lg bg-[#F8FBFF] border border-[#BBD0E8] text-[#12365C] focus:bg-white focus:outline-none focus:border-[#1769B5] focus:ring-2 focus:ring-[#1769B5]/20 type-body-sm"
              />
            </div>

            <div className="flex flex-col gap-1.5">
              <label htmlFor="ev-locationEn" className="type-label-md text-[#12365C] font-semibold">
                {t('admin.eventSettings.locationEn')}
              </label>
              <input
                id="ev-locationEn"
                type="text"
                dir="ltr"
                {...register('locationEn')}
                className="w-full px-3.5 py-2.5 rounded-lg bg-[#F8FBFF] border border-[#BBD0E8] text-[#12365C] focus:bg-white focus:outline-none focus:border-[#1769B5] focus:ring-2 focus:ring-[#1769B5]/20 type-body-sm text-left"
              />
            </div>

            <div className="flex flex-col gap-1.5">
              <label htmlFor="ev-organizerEn" className="type-label-md text-[#12365C] font-semibold">
                {t('admin.eventSettings.organizerEn')}
              </label>
              <input
                id="ev-organizerEn"
                type="text"
                dir="ltr"
                {...register('organizerEn')}
                className="w-full px-3.5 py-2.5 rounded-lg bg-[#F8FBFF] border border-[#BBD0E8] text-[#12365C] focus:bg-white focus:outline-none focus:border-[#1769B5] focus:ring-2 focus:ring-[#1769B5]/20 type-body-sm text-left"
              />
            </div>
          </div>
        </section>

        {/* Contact & Social */}
        <section className="bg-white p-3.5 sm:p-4 rounded-xl shadow-[0_4px_14px_-6px_rgba(18,54,92,0.09)] border border-[#C5D8EE] flex flex-col gap-3.5">
          <h2 className="text-sm sm:text-base text-[#12365C] font-bold pb-2 border-b border-[#E4EDF7]">
            {t('admin.eventSettings.contactSection')}
          </h2>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-3.5 sm:gap-4">
            <div className="flex flex-col gap-1.5">
              <label htmlFor="ev-email" className="type-label-md text-[#12365C] font-semibold">
                {t('admin.eventSettings.contactEmail')}
              </label>
              <input
                id="ev-email"
                type="email"
                dir="ltr"
                {...register('contactEmail')}
                className="w-full px-3.5 py-2.5 rounded-lg bg-[#F8FBFF] border border-[#BBD0E8] text-[#12365C] focus:bg-white focus:outline-none focus:border-[#1769B5] focus:ring-2 focus:ring-[#1769B5]/20 type-body-sm text-left"
              />
            </div>

            <div className="flex flex-col gap-1.5">
              <label htmlFor="ev-instagramUrl" className="type-label-md text-[#12365C] font-semibold">
                {t('admin.eventSettings.instagramUrl')}
              </label>
              <input
                id="ev-instagramUrl"
                type="url"
                dir="ltr"
                {...register('instagramUrl')}
                className="w-full px-3.5 py-2.5 rounded-lg bg-[#F8FBFF] border border-[#BBD0E8] text-[#12365C] focus:bg-white focus:outline-none focus:border-[#1769B5] focus:ring-2 focus:ring-[#1769B5]/20 type-body-sm text-left"
              />
            </div>

            <div className="flex flex-col gap-1.5">
              <label htmlFor="ev-addressAr" className="type-label-md text-[#12365C] font-semibold">
                {t('admin.eventSettings.contactAddressAr')}
              </label>
              <input
                id="ev-addressAr"
                type="text"
                dir="rtl"
                {...register('contactAddressAr')}
                className="w-full px-3.5 py-2.5 rounded-lg bg-[#F8FBFF] border border-[#BBD0E8] text-[#12365C] focus:bg-white focus:outline-none focus:border-[#1769B5] focus:ring-2 focus:ring-[#1769B5]/20 type-body-sm"
              />
            </div>

            <div className="flex flex-col gap-1.5">
              <label htmlFor="ev-addressEn" className="type-label-md text-[#12365C] font-semibold">
                {t('admin.eventSettings.contactAddressEn')}
              </label>
              <input
                id="ev-addressEn"
                type="text"
                dir="ltr"
                {...register('contactAddressEn')}
                className="w-full px-3.5 py-2.5 rounded-lg bg-[#F8FBFF] border border-[#BBD0E8] text-[#12365C] focus:bg-white focus:outline-none focus:border-[#1769B5] focus:ring-2 focus:ring-[#1769B5]/20 type-body-sm text-left"
              />
            </div>

            <div className="flex flex-col gap-1.5 md:col-span-2">
              <label htmlFor="ev-facebookUrl" className="type-label-md text-[#12365C] font-semibold">
                {t('admin.eventSettings.facebookUrl')}
              </label>
              <input
                id="ev-facebookUrl"
                type="url"
                dir="ltr"
                {...register('facebookUrl')}
                className="w-full px-3.5 py-2.5 rounded-lg bg-[#F8FBFF] border border-[#BBD0E8] text-[#12365C] focus:bg-white focus:outline-none focus:border-[#1769B5] focus:ring-2 focus:ring-[#1769B5]/20 type-body-sm text-left"
              />
            </div>
          </div>
        </section>

        {/* Dynamic Landing Page Hero & Visibility */}
        <section className="bg-white p-3.5 sm:p-4 rounded-xl shadow-[0_4px_14px_-6px_rgba(18,54,92,0.09)] border border-[#C5D8EE] flex flex-col gap-3.5">
          <h2 className="text-sm sm:text-base text-[#12365C] font-bold pb-2 border-b border-[#E4EDF7]">
            {t('admin.pageCustomizer.textsSection')}
          </h2>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-3.5">
            <div className="flex flex-col gap-1.5">
              <label htmlFor="ev-heroHeadlineAr" className="type-label-md text-[#12365C] font-semibold">
                {t('admin.pageCustomizer.heroHeadlineAr')}
              </label>
              <input
                id="ev-heroHeadlineAr"
                type="text"
                {...register('heroHeadlineAr')}
                className="w-full px-3.5 py-2.5 rounded-lg bg-[#F8FBFF] border border-[#BBD0E8] text-[#12365C] focus:bg-white focus:outline-none focus:border-[#1769B5] type-body-sm"
              />
            </div>

            <div className="flex flex-col gap-1.5">
              <label htmlFor="ev-heroHeadlineEn" className="type-label-md text-[#12365C] font-semibold">
                {t('admin.pageCustomizer.heroHeadlineEn')}
              </label>
              <input
                id="ev-heroHeadlineEn"
                type="text"
                dir="ltr"
                {...register('heroHeadlineEn')}
                className="w-full px-3.5 py-2.5 rounded-lg bg-[#F8FBFF] border border-[#BBD0E8] text-[#12365C] focus:bg-white focus:outline-none focus:border-[#1769B5] type-body-sm text-left"
              />
            </div>

            <div className="flex flex-col gap-1.5">
              <label htmlFor="ev-heroDescAr" className="type-label-md text-[#12365C] font-semibold">
                {t('admin.pageCustomizer.heroDescAr')}
              </label>
              <textarea
                id="ev-heroDescAr"
                rows={2}
                {...register('heroDescriptionAr')}
                className="w-full px-3.5 py-2.5 rounded-lg bg-[#F8FBFF] border border-[#BBD0E8] text-[#12365C] focus:bg-white focus:outline-none focus:border-[#1769B5] type-body-sm resize-y"
              />
            </div>

            <div className="flex flex-col gap-1.5">
              <label htmlFor="ev-heroDescEn" className="type-label-md text-[#12365C] font-semibold">
                {t('admin.pageCustomizer.heroDescEn')}
              </label>
              <textarea
                id="ev-heroDescEn"
                rows={2}
                dir="ltr"
                {...register('heroDescriptionEn')}
                className="w-full px-3.5 py-2.5 rounded-lg bg-[#F8FBFF] border border-[#BBD0E8] text-[#12365C] focus:bg-white focus:outline-none focus:border-[#1769B5] type-body-sm text-left resize-y"
              />
            </div>

            <div className="flex flex-col gap-1.5">
              <label htmlFor="ev-ctaTextAr" className="type-label-md text-[#12365C] font-semibold">
                {t('admin.pageCustomizer.ctaTextAr')}
              </label>
              <input
                id="ev-ctaTextAr"
                type="text"
                {...register('ctaButtonTextAr')}
                className="w-full px-3.5 py-2.5 rounded-lg bg-[#F8FBFF] border border-[#BBD0E8] text-[#12365C] focus:bg-white focus:outline-none focus:border-[#1769B5] type-body-sm"
              />
            </div>

            <div className="flex flex-col gap-1.5">
              <label htmlFor="ev-ctaTextEn" className="type-label-md text-[#12365C] font-semibold">
                {t('admin.pageCustomizer.ctaTextEn')}
              </label>
              <input
                id="ev-ctaTextEn"
                type="text"
                dir="ltr"
                {...register('ctaButtonTextEn')}
                className="w-full px-3.5 py-2.5 rounded-lg bg-[#F8FBFF] border border-[#BBD0E8] text-[#12365C] focus:bg-white focus:outline-none focus:border-[#1769B5] type-body-sm text-left"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5 pt-2 border-t border-[#E4EDF7]">
            <label className="flex items-center gap-2 text-xs font-semibold text-[#12365C] cursor-pointer">
              <input type="checkbox" {...register('showMetricsBar')} className="w-4 h-4 accent-[#12365C]" />
              <span>{t('admin.pageCustomizer.toggleMetrics')}</span>
            </label>
            <label className="flex items-center gap-2 text-xs font-semibold text-[#12365C] cursor-pointer">
              <input type="checkbox" {...register('showAboutSection')} className="w-4 h-4 accent-[#12365C]" />
              <span>{t('admin.pageCustomizer.toggleAbout')}</span>
            </label>
            <label className="flex items-center gap-2 text-xs font-semibold text-[#12365C] cursor-pointer">
              <input type="checkbox" {...register('showCapCutBanner')} className="w-4 h-4 accent-[#12365C]" />
              <span>{t('admin.pageCustomizer.toggleCapCut')}</span>
            </label>
          </div>
        </section>

        <div className="flex justify-end">
          <button
            type="submit"
            disabled={isSubmitting}
            data-testid="save-event-settings-btn"
            className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-6 py-3 rounded-xl bg-[#12365C] text-white hover:bg-[#1769B5] font-bold type-label-lg transition-colors shadow-sm cursor-pointer disabled:opacity-60"
          >
            <Save className="w-5 h-5 text-[#F5C928]" aria-hidden="true" />
            <span>{t('common.save')}</span>
          </button>
        </div>
      </form>
    </div>
  );
}
