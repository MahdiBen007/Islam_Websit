import { useEffect, useRef, useState } from 'react';
import {
  Calculator,
  Calendar,
  Check,
  ChevronDown,
  FileText,
  Plus,
  Trash2,
  TrendingUp,
  User,
  X,
} from 'lucide-react';
import { Modal } from '@/components/common/Modal';
import { useLanguage } from '@/hooks/useLanguage';
import type {
  CreateDigitalSaleInput,
  DigitalProductPresetKey,
  DigitalSale,
} from '@/types/domain';
import { ProductLogo } from './ProductLogo';
import {
  DIGITAL_PRODUCT_PRESETS,
  formatMoney,
  getSavedCustomProducts,
  removeSavedCustomProduct,
  saveCustomProduct,
} from './digitalSalesPresets';

interface DigitalSaleModalProps {
  isOpen: boolean;
  onClose: () => void;
  editingSale: DigitalSale | null;
  onSave: (payload: CreateDigitalSaleInput) => Promise<void>;
}

function toLocalDateTimeInputValue(isoDate?: string): string {
  const d = isoDate ? new Date(isoDate) : new Date();
  if (Number.isNaN(d.getTime())) return '';
  const pad = (n: number) => String(n).padStart(2, '0');
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}T${pad(d.getHours())}:${pad(d.getMinutes())}`;
}

export function DigitalSaleModal({
  isOpen,
  onClose,
  editingSale,
  onSave,
}: DigitalSaleModalProps) {
  const { language, t } = useLanguage();

  const [productKey, setProductKey] = useState<DigitalProductPresetKey>('canva_pro');
  const [productName, setProductName] = useState('Canva Pro');
  const [customProducts, setCustomProducts] = useState<string[]>([]);
  const [dropdownOpen, setDropdownOpen] = useState(false);
  const [addingCustom, setAddingCustom] = useState(false);
  const [newCustomName, setNewCustomName] = useState('');

  const [durationLabel, setDurationLabel] = useState('');
  const [customerName, setCustomerName] = useState('');
  const [costPrice, setCostPrice] = useState('');
  const [sellPrice, setSellPrice] = useState('');
  const [soldAt, setSoldAt] = useState('');
  const [notes, setNotes] = useState('');
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const dropdownRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const handleOutside = (e: MouseEvent) => {
      if (dropdownRef.current && !dropdownRef.current.contains(e.target as Node)) {
        setDropdownOpen(false);
      }
    };
    document.addEventListener('mousedown', handleOutside);
    return () => document.removeEventListener('mousedown', handleOutside);
  }, []);

  useEffect(() => {
    if (!isOpen) return;
    setError('');
    setDropdownOpen(false);
    setAddingCustom(false);
    setNewCustomName('');
    setCustomProducts(getSavedCustomProducts());

    if (editingSale) {
      setProductKey(editingSale.productKey);
      setProductName(editingSale.productName);
      setDurationLabel(editingSale.durationLabel ?? '');
      setCustomerName(editingSale.customerName ?? '');
      setCostPrice(String(editingSale.costPrice));
      setSellPrice(String(editingSale.sellPrice));
      setSoldAt(toLocalDateTimeInputValue(editingSale.soldAt));
      setNotes(editingSale.notes ?? '');
    } else {
      setProductKey('canva_pro');
      setProductName('Canva Pro');
      setDurationLabel(language === 'ar' ? 'شهر واحد' : '1 Month');
      setCustomerName('');
      setCostPrice('');
      setSellPrice('');
      setSoldAt(toLocalDateTimeInputValue());
      setNotes('');
    }
  }, [isOpen, editingSale, language]);

  const handleSelectPreset = (key: DigitalProductPresetKey, name: string) => {
    setProductKey(key);
    setProductName(name);
    setDropdownOpen(false);
  };

  const handleAddCustomProduct = () => {
    const clean = newCustomName.trim();
    if (!clean) return;
    const updated = saveCustomProduct(clean);
    setCustomProducts(updated);
    setProductKey('custom');
    setProductName(clean);
    setNewCustomName('');
    setAddingCustom(false);
    setDropdownOpen(false);
  };

  const handleDeleteCustomProduct = (e: React.MouseEvent, name: string) => {
    e.stopPropagation();
    const updated = removeSavedCustomProduct(name);
    setCustomProducts(updated);
    if (productKey === 'custom' && productName.toLowerCase() === name.toLowerCase()) {
      setProductKey('canva_pro');
      setProductName('Canva Pro');
    }
  };

  const parsedCost = Number(costPrice) || 0;
  const parsedSell = Number(sellPrice) || 0;
  const liveProfit = Number((parsedSell - parsedCost).toFixed(2));
  const liveMargin = parsedSell > 0 ? Number(((liveProfit / parsedSell) * 100).toFixed(1)) : 0;

  const durationSuggestions =
    language === 'ar'
      ? ['شهر واحد', '3 أشهر', '6 أشهر', 'سنة كاملة', 'دائم']
      : ['1 Month', '3 Months', '6 Months', '1 Year', 'Lifetime'];

  const builtInPresets = DIGITAL_PRODUCT_PRESETS.filter((p) => p.key !== 'custom');

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');

    const cleanName = productName.trim();
    if (!cleanName) {
      setError(t('admin.digitalSales.errors.productRequired'));
      return;
    }

    if (costPrice === '' || Number.isNaN(Number(costPrice)) || Number(costPrice) < 0) {
      setError(t('admin.digitalSales.errors.invalidCost'));
      return;
    }

    if (sellPrice === '' || Number.isNaN(Number(sellPrice)) || Number(sellPrice) < 0) {
      setError(t('admin.digitalSales.errors.invalidSell'));
      return;
    }

    setSubmitting(true);
    try {
      await onSave({
        productKey,
        productName: cleanName,
        durationLabel: durationLabel.trim() || undefined,
        customerName: customerName.trim() || undefined,
        notes: notes.trim() || undefined,
        costPrice: Number(costPrice),
        sellPrice: Number(sellPrice),
        soldAt: soldAt ? new Date(soldAt).toISOString() : new Date().toISOString(),
      });
      onClose();
    } catch (err) {
      setError(err instanceof Error ? err.message : t('admin.eventSettings.saveErrorToast'));
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title={
        editingSale
          ? t('admin.digitalSales.modal.editTitle')
          : t('admin.digitalSales.modal.addTitle')
      }
      maxWidthClass="max-w-lg"
    >
      <form onSubmit={handleSubmit} className="flex flex-col gap-3.5">
        {error && (
          <div className="p-3 rounded-md bg-red-50 border border-red-200 text-red-700 text-xs font-semibold">
            {error}
          </div>
        )}

        {/* Compact Product Dropdown + "+" Add Button */}
        <div className="flex flex-col gap-1.5" ref={dropdownRef}>
          <label className="type-label-md text-[#12365C] font-bold">
            {t('admin.digitalSales.modal.selectProduct')} *
          </label>

          <div className="flex items-center gap-2 relative">
            <button
              type="button"
              onClick={() => setDropdownOpen((prev) => !prev)}
              className="flex-1 flex items-center justify-between gap-2 px-3 py-2.5 rounded-md bg-[#F4F8FD] border border-[#C5D8EE] hover:border-[#1769B5] text-[#12365C] text-sm font-bold transition-colors cursor-pointer"
            >
              <span className="flex items-center gap-2.5 truncate">
                <ProductLogo productKey={productKey} size="md" />
                <span className="truncate">{productName || t('admin.digitalSales.modal.selectProduct')}</span>
              </span>
              <ChevronDown
                className={`w-4 h-4 text-[#64748B] shrink-0 transition-transform ${
                  dropdownOpen ? 'rotate-180' : ''
                }`}
              />
            </button>

            <button
              type="button"
              onClick={() => {
                setAddingCustom((prev) => !prev);
                setDropdownOpen(false);
              }}
              title={t('admin.digitalSales.modal.addCustomProductTooltip')}
              aria-label={t('admin.digitalSales.modal.addCustomProductTooltip')}
              className={`p-2.5 rounded-md border transition-colors cursor-pointer shrink-0 ${
                addingCustom
                  ? 'bg-[#12365C] text-[#F5C928] border-[#12365C]'
                  : 'bg-[#EFF5FC] hover:bg-[#DCE9F8] text-[#12365C] border-[#BBD0E8]'
              }`}
            >
              {addingCustom ? <X className="w-4 h-4" /> : <Plus className="w-4 h-4" />}
            </button>

            {/* Dropdown Menu */}
            {dropdownOpen && (
              <div className="absolute top-full start-0 end-0 mt-1 bg-white rounded-md border border-[#C5D8EE] shadow-xl z-30 max-h-60 overflow-y-auto py-1">
                {builtInPresets.map((preset) => {
                  const isSelected =
                    productKey === preset.key &&
                    productName.toLowerCase() === preset.labelEn.toLowerCase();
                  return (
                    <button
                      key={preset.key}
                      type="button"
                      onClick={() => handleSelectPreset(preset.key, preset.labelEn)}
                      className={`w-full flex items-center justify-between gap-2 px-3 py-2 text-xs font-bold transition-colors cursor-pointer ${
                        isSelected
                          ? 'bg-[#EFF5FC] text-[#12365C]'
                          : 'text-[#1E293B] hover:bg-[#F8FBFF]'
                      }`}
                    >
                      <span className="flex items-center gap-2.5 truncate">
                        <ProductLogo productKey={preset.key} size="md" />
                        <span>{language === 'ar' ? preset.labelAr : preset.labelEn}</span>
                      </span>
                      {isSelected && <Check className="w-3.5 h-3.5 text-[#1769B5]" />}
                    </button>
                  );
                })}

                {customProducts.length > 0 && (
                  <div className="border-t border-[#E8F0FA] mt-1 pt-1">
                    {customProducts.map((customName) => {
                      const isSelected =
                        productKey === 'custom' &&
                        productName.toLowerCase() === customName.toLowerCase();
                      return (
                        <div
                          key={customName}
                          onClick={() => handleSelectPreset('custom', customName)}
                          className={`w-full flex items-center justify-between gap-2 px-3 py-2 text-xs font-bold transition-colors cursor-pointer ${
                            isSelected
                              ? 'bg-[#EFF5FC] text-[#12365C]'
                              : 'text-[#1E293B] hover:bg-[#F8FBFF]'
                          }`}
                        >
                          <span className="flex items-center gap-2.5 truncate">
                            <ProductLogo productKey="custom" size="md" />
                            <span className="truncate">{customName}</span>
                          </span>
                          <div className="flex items-center gap-1.5 shrink-0">
                            {isSelected && <Check className="w-3.5 h-3.5 text-[#1769B5]" />}
                            <button
                              type="button"
                              onClick={(e) => handleDeleteCustomProduct(e, customName)}
                              aria-label={t('common.delete')}
                              className="p-1 rounded text-red-500 hover:bg-red-50 cursor-pointer"
                            >
                              <Trash2 className="w-3 h-3" />
                            </button>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                )}

                <div className="border-t border-[#E8F0FA] mt-1 pt-1 px-2 pb-1">
                  <button
                    type="button"
                    onClick={() => {
                      setDropdownOpen(false);
                      setAddingCustom(true);
                    }}
                    className="w-full flex items-center gap-2 px-2.5 py-2 rounded-md bg-[#F4F8FD] hover:bg-[#DCE9F8] text-[#1769B5] text-xs font-extrabold transition-colors cursor-pointer"
                  >
                    <Plus className="w-3.5 h-3.5" />
                    <span>{t('admin.digitalSales.modal.addCustomProductBtn')}</span>
                  </button>
                </div>
              </div>
            )}
          </div>

          {/* Inline Add New Product Bar */}
          {addingCustom && (
            <div className="flex items-center gap-2 p-2.5 rounded-md bg-[#F4F8FD] border border-[#BBD0E8] mt-1">
              <input
                type="text"
                value={newCustomName}
                onChange={(e) => setNewCustomName(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === 'Enter') {
                    e.preventDefault();
                    handleAddCustomProduct();
                  }
                }}
                placeholder={t('admin.digitalSales.modal.productNamePlaceholder')}
                className="flex-1 px-3 py-1.5 rounded-md bg-white border border-[#C5D8EE] text-xs font-bold text-[#12365C] focus:outline-none focus:border-[#1769B5]"
                autoFocus
              />
              <button
                type="button"
                onClick={handleAddCustomProduct}
                disabled={!newCustomName.trim()}
                className="px-3 py-1.5 rounded-md bg-[#12365C] hover:bg-[#1769B5] disabled:opacity-50 text-white text-xs font-bold transition-colors cursor-pointer"
              >
                {t('admin.digitalSales.modal.addBtn')}
              </button>
            </div>
          )}
        </div>

        {/* Duration / Plan */}
        <div className="flex flex-col gap-1.5">
          <label className="type-label-md text-[#12365C] font-bold">
            {t('admin.digitalSales.modal.duration')}
          </label>
          <input
            type="text"
            value={durationLabel}
            onChange={(e) => setDurationLabel(e.target.value)}
            placeholder={language === 'ar' ? 'مثال: شهر واحد / سنة' : 'e.g. 1 Month / 1 Year'}
            className="w-full px-3.5 py-2 rounded-md bg-[#F4F8FD] border border-[#C5D8EE] text-[#12365C] text-sm font-medium focus:outline-none focus:border-[#1769B5]"
          />
          <div className="flex flex-wrap gap-1">
            {durationSuggestions.map((d) => (
              <button
                key={d}
                type="button"
                onClick={() => setDurationLabel(d)}
                className="px-2 py-0.5 rounded bg-[#EDF4FC] hover:bg-[#DCE9F8] text-[#12365C] text-[10px] font-bold transition-colors cursor-pointer"
              >
                {d}
              </button>
            ))}
          </div>
        </div>

        {/* Cost & Sell Prices */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <div className="flex flex-col gap-1.5">
            <label className="type-label-md text-[#12365C] font-bold">
              {t('admin.digitalSales.modal.costPrice')} *
            </label>
            <input
              type="number"
              min="0"
              step="any"
              value={costPrice}
              onChange={(e) => setCostPrice(e.target.value)}
              placeholder="0"
              className="w-full px-3.5 py-2 rounded-md bg-[#F4F8FD] border border-[#C5D8EE] text-[#12365C] text-sm font-bold focus:outline-none focus:border-[#1769B5]"
              required
            />
          </div>

          <div className="flex flex-col gap-1.5">
            <label className="type-label-md text-[#12365C] font-bold">
              {t('admin.digitalSales.modal.sellPrice')} *
            </label>
            <input
              type="number"
              min="0"
              step="any"
              value={sellPrice}
              onChange={(e) => setSellPrice(e.target.value)}
              placeholder="0"
              className="w-full px-3.5 py-2 rounded-md bg-[#F4F8FD] border border-[#C5D8EE] text-[#12365C] text-sm font-bold focus:outline-none focus:border-[#1769B5]"
              required
            />
          </div>
        </div>

        {/* Live Auto-Profit Preview */}
        <div
          className={`flex items-center justify-between px-4 py-2.5 rounded-md border ${
            liveProfit > 0
              ? 'bg-emerald-50 border-emerald-200 text-emerald-900'
              : liveProfit < 0
                ? 'bg-red-50 border-red-200 text-red-900'
                : 'bg-[#F4F8FD] border-[#D4E2F4] text-[#12365C]'
          }`}
        >
          <div className="flex items-center gap-2">
            <Calculator className="w-4 h-4 shrink-0" />
            <span className="text-xs font-bold">
              {t('admin.digitalSales.modal.liveProfitLabel')}
            </span>
          </div>
          <div className="flex items-center gap-2">
            <span className="text-base font-extrabold" dir="ltr">
              {liveProfit > 0 ? '+' : ''}
              {formatMoney(liveProfit, language)}
            </span>
            {parsedSell > 0 && (
              <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded bg-white/80 text-[11px] font-bold">
                <TrendingUp className="w-3 h-3" />
                {liveMargin}%
              </span>
            )}
          </div>
        </div>

        {/* Customer & Sale Date */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <div className="flex flex-col gap-1.5">
            <label className="type-label-md text-[#12365C] font-bold flex items-center gap-1.5">
              <User className="w-3.5 h-3.5 text-[#1769B5]" />
              <span>{t('admin.digitalSales.modal.customerName')}</span>
            </label>
            <input
              type="text"
              value={customerName}
              onChange={(e) => setCustomerName(e.target.value)}
              placeholder={t('admin.digitalSales.modal.customerPlaceholder')}
              className="w-full px-3.5 py-2 rounded-md bg-[#F4F8FD] border border-[#C5D8EE] text-[#12365C] text-sm font-medium focus:outline-none focus:border-[#1769B5]"
            />
          </div>

          <div className="flex flex-col gap-1.5">
            <label className="type-label-md text-[#12365C] font-bold flex items-center gap-1.5">
              <Calendar className="w-3.5 h-3.5 text-[#1769B5]" />
              <span>{t('admin.digitalSales.modal.soldAt')}</span>
            </label>
            <input
              type="datetime-local"
              value={soldAt}
              onChange={(e) => setSoldAt(e.target.value)}
              className="w-full px-3.5 py-2 rounded-md bg-[#F4F8FD] border border-[#C5D8EE] text-[#12365C] text-xs font-semibold focus:outline-none focus:border-[#1769B5]"
            />
          </div>
        </div>

        {/* Notes */}
        <div className="flex flex-col gap-1.5">
          <label className="type-label-md text-[#12365C] font-bold flex items-center gap-1.5">
            <FileText className="w-3.5 h-3.5 text-[#1769B5]" />
            <span>{t('admin.digitalSales.modal.notes')}</span>
          </label>
          <input
            type="text"
            value={notes}
            onChange={(e) => setNotes(e.target.value)}
            placeholder={t('admin.digitalSales.modal.notesPlaceholder')}
            className="w-full px-3.5 py-2 rounded-md bg-[#F4F8FD] border border-[#C5D8EE] text-[#12365C] text-sm font-medium focus:outline-none focus:border-[#1769B5]"
          />
        </div>

        {/* Footer Actions */}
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
            className="px-5 py-2 rounded-md bg-[#12365C] hover:bg-[#1769B5] disabled:opacity-60 text-white text-xs font-bold shadow-sm transition-colors cursor-pointer"
          >
            {submitting
              ? t('common.saving')
              : editingSale
                ? t('common.save')
                : t('admin.digitalSales.modal.saveSale')}
          </button>
        </div>
      </form>
    </Modal>
  );
}
