import { useMemo, useState } from 'react';
import {
  BarChart3,
  CalendarRange,
  Coins,
  Download,
  Edit3,
  PackageCheck,
  Plus,
  Search,
  ShoppingBag,
  Trash2,
  TrendingUp,
  Wallet,
} from 'lucide-react';
import { ConfirmDialog } from '@/components/feedback/ConfirmDialog';
import { useAppData } from '@/app/providers/AppDataProvider';
import { useToast } from '@/app/providers/ToastProvider';
import { useLanguage } from '@/hooks/useLanguage';
import { digitalSalesService } from '@/services/digitalSales/digitalSalesService';
import { exportDigitalSalesToCsv } from '@/services/exports/exportService';
import type {
  CreateDigitalSaleInput,
  DigitalProductPresetKey,
  DigitalSale,
} from '@/types/domain';
import { formatRelativeDate } from '@/utils/formatters';
import { DigitalSaleModal } from './DigitalSaleModal';
import { ProductLogo } from './ProductLogo';
import { ProductStatsModal } from './ProductStatsModal';
import {
  computeProductStats,
  computeSalesSummary,
  DIGITAL_PRODUCT_PRESETS,
  filterSalesByPeriod,
  formatMoney,
  getPresetMeta,
  type SalesPeriodFilter,
} from './digitalSalesPresets';

export function DigitalSalesPage() {
  const { digitalSales } = useAppData();
  const { language, t } = useLanguage();
  const { showToast } = useToast();

  const [period, setPeriod] = useState<SalesPeriodFilter>('all');
  const [customFrom, setCustomFrom] = useState('');
  const [customTo, setCustomTo] = useState('');
  const [search, setSearch] = useState('');
  const [selectedProductGroup, setSelectedProductGroup] = useState<string>('all');

  const [modalOpen, setModalOpen] = useState(false);
  const [editingSale, setEditingSale] = useState<DigitalSale | null>(null);
  const [deleteTarget, setDeleteTarget] = useState<DigitalSale | null>(null);
  const [statsTarget, setStatsTarget] = useState<{
    productKey: DigitalProductPresetKey;
    productName: string;
  } | null>(null);

  // 1. Filter by selected time period (drives KPIs)
  const periodSales = useMemo(
    () => filterSalesByPeriod(digitalSales, period, customFrom, customTo),
    [digitalSales, period, customFrom, customTo],
  );

  // 2. Overall financial KPIs for the selected period
  const summary = useMemo(() => computeSalesSummary(periodSales), [periodSales]);

  // 3. Used for product filter dropdown options
  const productStats = useMemo(() => computeProductStats(periodSales), [periodSales]);

  // 4. Table rows filtered further by search query and product dropdown
  const tableSales = useMemo(() => {
    const q = search.trim().toLowerCase();
    return periodSales.filter((s) => {
      if (selectedProductGroup !== 'all') {
        const groupKey =
          s.productKey === 'custom'
            ? `custom:${s.productName.trim().toLowerCase()}`
            : s.productKey;
        if (groupKey !== selectedProductGroup) return false;
      }

      if (!q) return true;
      return (
        s.productName.toLowerCase().includes(q) ||
        (s.customerName ?? '').toLowerCase().includes(q) ||
        (s.durationLabel ?? '').toLowerCase().includes(q) ||
        (s.notes ?? '').toLowerCase().includes(q)
      );
    });
  }, [periodSales, selectedProductGroup, search]);

  const handleOpenAdd = () => {
    setEditingSale(null);
    setModalOpen(true);
  };

  const handleOpenEdit = (sale: DigitalSale) => {
    setEditingSale(sale);
    setModalOpen(true);
  };

  const handleSaveSale = async (payload: CreateDigitalSaleInput) => {
    if (editingSale) {
      await digitalSalesService.update(editingSale.id, payload);
      showToast(t('admin.digitalSales.toasts.updated'), 'success');
    } else {
      await digitalSalesService.create(payload);
      showToast(t('admin.digitalSales.toasts.created'), 'success');
    }
  };

  const handleConfirmDelete = async () => {
    if (!deleteTarget) return;
    try {
      await digitalSalesService.remove(deleteTarget.id);
      setDeleteTarget(null);
      showToast(t('admin.digitalSales.toasts.deleted'), 'success');
    } catch {
      setDeleteTarget(null);
      showToast(t('admin.eventSettings.saveErrorToast'), 'error');
    }
  };

  const handleExport = () => {
    exportDigitalSalesToCsv(tableSales, language);
    showToast(t('admin.digitalSales.toasts.exported'), 'success');
  };

  const periodTabs: Array<{ key: SalesPeriodFilter; label: string }> = [
    { key: 'all', label: t('admin.digitalSales.periods.all') },
    { key: 'today', label: t('admin.digitalSales.periods.today') },
    { key: 'week', label: t('admin.digitalSales.periods.week') },
    { key: 'month', label: t('admin.digitalSales.periods.month') },
    { key: 'custom', label: t('admin.digitalSales.periods.custom') },
  ];

  return (
    <div className="flex flex-col gap-3 sm:gap-3.5">
      {/* Header Card */}
      <div className="bg-white rounded-lg border border-[#C5D8EE] shadow-xs px-3.5 py-3.5 sm:px-5 sm:py-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div className="min-w-0">
          <div className="flex flex-wrap items-center gap-2">
            <h1 className="text-base sm:text-lg text-[#12365C] font-extrabold truncate">
              {t('admin.digitalSales.title')}
            </h1>
            <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md bg-[#EDF4FC] text-[#1769B5] text-[11px] font-bold border border-[#C5D8EE]">
              {summary.count} {t('admin.digitalSales.salesUnit')}
            </span>
          </div>
          <p className="text-xs text-[#64748B] mt-0.5 leading-relaxed">
            {t('admin.digitalSales.subtitle')}
          </p>
        </div>

        <div className="flex items-center gap-2 w-full sm:w-auto">
          <button
            type="button"
            onClick={handleExport}
            disabled={tableSales.length === 0}
            className="flex-1 sm:flex-none inline-flex items-center justify-center gap-1.5 px-3 py-2 rounded-md bg-[#EFF5FC] hover:bg-[#DCE9F8] disabled:opacity-50 text-[#12365C] border border-[#BBD0E8] text-xs font-bold transition-colors cursor-pointer"
          >
            <Download className="w-3.5 h-3.5 shrink-0" />
            <span>{t('admin.digitalSales.exportExcel')}</span>
          </button>

          <button
            type="button"
            onClick={handleOpenAdd}
            data-testid="add-digital-sale-btn"
            className="flex-1 sm:flex-none inline-flex items-center justify-center gap-1.5 px-3.5 py-2 rounded-md bg-[#12365C] hover:bg-[#1769B5] text-white text-xs font-bold shadow-xs transition-colors cursor-pointer"
          >
            <Plus className="w-4 h-4 text-[#F5C928] shrink-0" />
            <span>{t('admin.digitalSales.addSaleBtn')}</span>
          </button>
        </div>
      </div>

      {/* Period Filter Bar */}
      <div className="bg-white rounded-lg border border-[#C5D8EE] shadow-xs px-3 py-2.5 sm:px-4 sm:py-3 flex flex-col lg:flex-row lg:items-center justify-between gap-2.5">
        <div className="flex flex-wrap items-center gap-1.5">
          <span className="inline-flex items-center gap-1 text-[11px] sm:text-xs font-bold text-[#12365C] me-1">
            <CalendarRange className="w-3.5 h-3.5 text-[#1769B5]" />
            <span className="hidden sm:inline">{t('admin.digitalSales.periodLabel')}:</span>
          </span>
          {periodTabs.map((tab) => {
            const active = period === tab.key;
            return (
              <button
                key={tab.key}
                type="button"
                onClick={() => setPeriod(tab.key)}
                className={`px-2.5 py-1.5 rounded-md text-[11px] sm:text-xs font-bold transition-all cursor-pointer ${
                  active
                    ? 'bg-[#12365C] text-white shadow-xs'
                    : 'bg-[#F4F8FD] text-[#475569] hover:bg-[#E5EFFA] hover:text-[#12365C]'
                }`}
              >
                {tab.label}
              </button>
            );
          })}
        </div>

        {period === 'custom' && (
          <div className="grid grid-cols-2 sm:flex sm:items-center gap-2 pt-1 lg:pt-0">
            <label className="flex items-center gap-1.5 text-[11px] font-bold text-[#12365C]">
              <span className="shrink-0">{t('admin.digitalSales.fromDate')}:</span>
              <input
                type="date"
                value={customFrom}
                onChange={(e) => setCustomFrom(e.target.value)}
                className="w-full sm:w-auto px-2 py-1.5 rounded-md bg-[#F4F8FD] border border-[#C5D8EE] text-[11px] font-semibold text-[#12365C] focus:outline-none focus:border-[#1769B5]"
              />
            </label>
            <label className="flex items-center gap-1.5 text-[11px] font-bold text-[#12365C]">
              <span className="shrink-0">{t('admin.digitalSales.toDate')}:</span>
              <input
                type="date"
                value={customTo}
                onChange={(e) => setCustomTo(e.target.value)}
                className="w-full sm:w-auto px-2 py-1.5 rounded-md bg-[#F4F8FD] border border-[#C5D8EE] text-[11px] font-semibold text-[#12365C] focus:outline-none focus:border-[#1769B5]"
              />
            </label>
          </div>
        )}
      </div>

      {/* Financial KPI Cards (2x2 on Mobile, 4 cols on Desktop) */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-2.5 sm:gap-3">
        {/* Net Profit */}
        <div
          data-testid="kpi-net-profit"
          className="bg-gradient-to-br from-[#0D2540] to-[#12365C] text-white rounded-lg p-3 sm:p-4 shadow-sm border border-[#1F4E7E] flex items-center justify-between gap-2"
        >
          <div className="min-w-0">
            <span className="text-[11px] sm:text-xs font-semibold text-[#BBD0E8] block truncate">
              {t('admin.digitalSales.kpi.netProfit')}
            </span>
            <p className="text-base sm:text-xl font-extrabold text-[#F5C928] mt-0.5 truncate" dir="ltr">
              {formatMoney(summary.totalProfit, language)}
            </p>
            <span className="text-[10px] sm:text-[11px] text-emerald-300 font-semibold">
              {t('admin.digitalSales.kpi.margin')}: {summary.profitMarginPct}%
            </span>
          </div>
          <div className="w-8 h-8 sm:w-10 sm:h-10 rounded-lg bg-white/10 flex items-center justify-center text-[#F5C928] shrink-0">
            <TrendingUp className="w-4 h-4 sm:w-5 sm:h-5" />
          </div>
        </div>

        {/* Total Revenue */}
        <div
          data-testid="kpi-total-revenue"
          className="bg-white rounded-lg p-3 sm:p-4 border border-[#C5D8EE] shadow-xs flex items-center justify-between gap-2"
        >
          <div className="min-w-0">
            <span className="text-[11px] sm:text-xs font-semibold text-[#64748B] block truncate">
              {t('admin.digitalSales.kpi.totalRevenue')}
            </span>
            <p className="text-base sm:text-xl font-extrabold text-[#12365C] mt-0.5 truncate" dir="ltr">
              {formatMoney(summary.totalRevenue, language)}
            </p>
            <span className="text-[10px] sm:text-[11px] text-[#64748B] hidden sm:inline">
              {t('admin.digitalSales.kpi.revenueHint')}
            </span>
          </div>
          <div className="w-8 h-8 sm:w-10 sm:h-10 rounded-lg bg-[#EDF4FC] flex items-center justify-center text-[#1769B5] shrink-0">
            <Coins className="w-4 h-4 sm:w-5 sm:h-5" />
          </div>
        </div>

        {/* Total Cost */}
        <div
          data-testid="kpi-total-cost"
          className="bg-white rounded-lg p-3 sm:p-4 border border-[#C5D8EE] shadow-xs flex items-center justify-between gap-2"
        >
          <div className="min-w-0">
            <span className="text-[11px] sm:text-xs font-semibold text-[#64748B] block truncate">
              {t('admin.digitalSales.kpi.totalCost')}
            </span>
            <p className="text-base sm:text-xl font-extrabold text-[#12365C] mt-0.5 truncate" dir="ltr">
              {formatMoney(summary.totalCost, language)}
            </p>
            <span className="text-[10px] sm:text-[11px] text-[#64748B] hidden sm:inline">
              {t('admin.digitalSales.kpi.costHint')}
            </span>
          </div>
          <div className="w-8 h-8 sm:w-10 sm:h-10 rounded-lg bg-amber-50 flex items-center justify-center text-amber-600 shrink-0">
            <Wallet className="w-4 h-4 sm:w-5 sm:h-5" />
          </div>
        </div>

        {/* Sales Count */}
        <div
          data-testid="kpi-sales-count"
          className="bg-white rounded-lg p-3 sm:p-4 border border-[#C5D8EE] shadow-xs flex items-center justify-between gap-2"
        >
          <div className="min-w-0">
            <span className="text-[11px] sm:text-xs font-semibold text-[#64748B] block truncate">
              {t('admin.digitalSales.kpi.salesCount')}
            </span>
            <p className="text-base sm:text-xl font-extrabold text-[#12365C] mt-0.5">
              {summary.count}
            </p>
            <span className="text-[10px] sm:text-[11px] text-[#64748B]">
              {productStats.length} {t('admin.digitalSales.kpi.activeProducts')}
            </span>
          </div>
          <div className="w-8 h-8 sm:w-10 sm:h-10 rounded-lg bg-emerald-50 flex items-center justify-center text-emerald-600 shrink-0">
            <ShoppingBag className="w-4 h-4 sm:w-5 sm:h-5" />
          </div>
        </div>
      </div>

      {/* Sales Ledger */}
      <div className="bg-white rounded-lg border border-[#C5D8EE] shadow-xs overflow-hidden">
        <div className="px-3.5 py-3 sm:px-4 border-b border-[#D4E2F4] flex flex-col sm:flex-row sm:items-center justify-between gap-2.5">
          <div className="flex items-center gap-2">
            <PackageCheck className="w-4 h-4 text-[#1769B5]" />
            <h2 className="text-sm sm:text-base text-[#12365C] font-extrabold">
              {t('admin.digitalSales.ledgerTitle')}
            </h2>
          </div>

          <div className="grid grid-cols-1 sm:flex sm:items-center gap-2 w-full sm:w-auto">
            <div className="relative w-full sm:w-56">
              <Search className="w-3.5 h-3.5 text-[#64748B] absolute top-1/2 -translate-y-1/2 start-3" />
              <input
                type="text"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder={t('admin.digitalSales.searchPlaceholder')}
                className="w-full ps-8 pe-3 py-1.5 rounded-md bg-[#F4F8FD] border border-[#C5D8EE] text-xs font-medium text-[#12365C] focus:outline-none focus:border-[#1769B5]"
              />
            </div>

            <select
              value={selectedProductGroup}
              onChange={(e) => setSelectedProductGroup(e.target.value)}
              aria-label={t('admin.digitalSales.allProductsOption')}
              className="w-full sm:w-auto px-3 py-1.5 rounded-md bg-[#F4F8FD] border border-[#C5D8EE] text-xs font-bold text-[#12365C] focus:outline-none focus:border-[#1769B5]"
            >
              <option value="all">{t('admin.digitalSales.allProductsOption')}</option>
              {DIGITAL_PRODUCT_PRESETS.filter((p) => p.key !== 'custom').map((p) => (
                <option key={p.key} value={p.key}>
                  {language === 'ar' ? p.labelAr : p.labelEn}
                </option>
              ))}
              {productStats
                .filter((s) => s.productKey === 'custom')
                .map((s) => (
                  <option key={s.groupKey} value={s.groupKey}>
                    {s.productName}
                  </option>
                ))}
            </select>
          </div>
        </div>

        {tableSales.length === 0 ? (
          <div className="p-8 sm:p-10 text-center flex flex-col items-center gap-3">
            <div className="w-11 h-11 rounded-lg bg-[#EFF5FC] flex items-center justify-center text-[#1769B5]">
              <ShoppingBag className="w-5 h-5" />
            </div>
            <p className="text-sm font-bold text-[#12365C]">
              {t('admin.digitalSales.emptyTitle')}
            </p>
            <p className="text-xs text-[#64748B] max-w-sm">
              {t('admin.digitalSales.emptySubtitle')}
            </p>
            <button
              type="button"
              onClick={handleOpenAdd}
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-md bg-[#12365C] hover:bg-[#1769B5] text-white text-xs font-bold transition-colors cursor-pointer"
            >
              <Plus className="w-4 h-4 text-[#F5C928]" />
              <span>{t('admin.digitalSales.addSaleBtn')}</span>
            </button>
          </div>
        ) : (
          <>
            {/* Mobile Card List (visible on phones < 768px) */}
            <div className="md:hidden divide-y divide-[#E8F0FA]">
              {tableSales.map((sale) => {
                const meta = getPresetMeta(sale.productKey);
                return (
                  <div key={sale.id} className="p-3.5 flex flex-col gap-2.5">
                    {/* Top Row: Product + Actions */}
                    <div className="flex items-start justify-between gap-2">
                      <div className="min-w-0 flex flex-col gap-1">
                        <span
                          className={`inline-flex items-center gap-2 px-2.5 py-1 rounded-md text-xs font-bold border w-fit ${meta.badgeClass}`}
                        >
                          <ProductLogo productKey={sale.productKey} size="sm" />
                          <span className="truncate">{sale.productName}</span>
                        </span>
                        <span className="text-[11px] text-[#64748B]">
                          {formatRelativeDate(sale.soldAt, language)}
                          {sale.durationLabel ? ` • ${sale.durationLabel}` : ''}
                        </span>
                      </div>

                      <div className="flex items-center gap-1 shrink-0">
                        <button
                          type="button"
                          onClick={() =>
                            setStatsTarget({
                              productKey: sale.productKey,
                              productName: sale.productName,
                            })
                          }
                          aria-label={t('admin.digitalSales.productModal.actionTooltip')}
                          className="p-2 rounded-md text-[#12365C] bg-[#EFF5FC] hover:bg-[#DCE9F8] transition-colors cursor-pointer"
                        >
                          <BarChart3 className="w-4 h-4" />
                        </button>
                        <button
                          type="button"
                          onClick={() => handleOpenEdit(sale)}
                          aria-label={t('common.edit')}
                          className="p-2 rounded-md text-[#1769B5] bg-[#F4F8FD] hover:bg-[#EFF5FC] transition-colors cursor-pointer"
                        >
                          <Edit3 className="w-4 h-4" />
                        </button>
                        <button
                          type="button"
                          onClick={() => setDeleteTarget(sale)}
                          aria-label={t('common.delete')}
                          className="p-2 rounded-md text-red-600 bg-red-50/70 hover:bg-red-100 transition-colors cursor-pointer"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                    </div>

                    {/* Customer & Notes */}
                    {(sale.customerName || sale.notes) && (
                      <div className="text-xs text-[#475569] flex flex-wrap items-center gap-x-2 gap-y-0.5">
                        {sale.customerName && (
                          <span className="font-bold text-[#12365C]">{sale.customerName}</span>
                        )}
                        {sale.notes && <span className="text-[#64748B]">{sale.notes}</span>}
                      </div>
                    )}

                    {/* Financial Strip */}
                    <div className="grid grid-cols-3 gap-2 bg-[#F8FBFF] border border-[#E8F0FA] rounded-md p-2 text-center">
                      <div>
                        <span className="text-[10px] text-[#64748B] block">
                          {t('admin.digitalSales.table.costPrice')}
                        </span>
                        <span className="text-xs font-bold text-[#475569]" dir="ltr">
                          {formatMoney(sale.costPrice, language)}
                        </span>
                      </div>
                      <div className="border-x border-[#E8F0FA]">
                        <span className="text-[10px] text-[#64748B] block">
                          {t('admin.digitalSales.table.sellPrice')}
                        </span>
                        <span className="text-xs font-extrabold text-[#12365C]" dir="ltr">
                          {formatMoney(sale.sellPrice, language)}
                        </span>
                      </div>
                      <div>
                        <span className="text-[10px] text-[#64748B] block">
                          {t('admin.digitalSales.table.profit')}
                        </span>
                        <span
                          className={`text-xs font-extrabold ${
                            sale.profit >= 0 ? 'text-emerald-700' : 'text-red-700'
                          }`}
                          dir="ltr"
                        >
                          {sale.profit > 0 ? '+' : ''}
                          {formatMoney(sale.profit, language)}
                        </span>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>

            {/* Desktop Table (visible >= 768px) */}
            <div className="hidden md:block overflow-x-auto">
              <table className="w-full text-start border-collapse">
                <thead>
                  <tr className="bg-[#F4F8FD] border-b border-[#D4E2F4] text-[11px] font-bold text-[#475569]">
                    <th className="py-2.5 px-4 text-start">{t('admin.digitalSales.table.product')}</th>
                    <th className="py-2.5 px-3 text-start">{t('admin.digitalSales.table.duration')}</th>
                    <th className="py-2.5 px-3 text-start">{t('admin.digitalSales.table.customer')}</th>
                    <th className="py-2.5 px-3 text-start">{t('admin.digitalSales.table.costPrice')}</th>
                    <th className="py-2.5 px-3 text-start">{t('admin.digitalSales.table.sellPrice')}</th>
                    <th className="py-2.5 px-3 text-start">{t('admin.digitalSales.table.profit')}</th>
                    <th className="py-2.5 px-3 text-start">{t('admin.digitalSales.table.date')}</th>
                    <th className="py-2.5 px-4 text-end">{t('admin.digitalSales.table.actions')}</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#E8F0FA] text-xs">
                  {tableSales.map((sale) => {
                    const meta = getPresetMeta(sale.productKey);
                    return (
                      <tr key={sale.id} className="hover:bg-[#F8FBFF] transition-colors">
                        <td className="py-3 px-4">
                          <span
                            className={`inline-flex items-center gap-2 px-2.5 py-1 rounded-md text-xs font-bold border ${meta.badgeClass}`}
                          >
                            <ProductLogo productKey={sale.productKey} size="sm" />
                            <span>{sale.productName}</span>
                          </span>
                        </td>
                        <td className="py-3 px-3 text-[#475569] font-medium">
                          {sale.durationLabel || '—'}
                        </td>
                        <td className="py-3 px-3">
                          <div className="font-semibold text-[#12365C]">
                            {sale.customerName || '—'}
                          </div>
                          {sale.notes && (
                            <div className="text-[11px] text-[#64748B] truncate max-w-[180px]">
                              {sale.notes}
                            </div>
                          )}
                        </td>
                        <td className="py-3 px-3 font-semibold text-[#475569]" dir="ltr">
                          {formatMoney(sale.costPrice, language)}
                        </td>
                        <td className="py-3 px-3 font-bold text-[#12365C]" dir="ltr">
                          {formatMoney(sale.sellPrice, language)}
                        </td>
                        <td className="py-3 px-3">
                          <span
                            className={`inline-flex items-center px-2 py-0.5 rounded-md font-extrabold ${
                              sale.profit >= 0
                                ? 'bg-emerald-50 text-emerald-700'
                                : 'bg-red-50 text-red-700'
                            }`}
                            dir="ltr"
                          >
                            {sale.profit > 0 ? '+' : ''}
                            {formatMoney(sale.profit, language)}
                          </span>
                        </td>
                        <td className="py-3 px-3 text-[#64748B] whitespace-nowrap">
                          {formatRelativeDate(sale.soldAt, language)}
                        </td>
                        <td className="py-3 px-4 text-end">
                          <div className="inline-flex items-center gap-1">
                            <button
                              type="button"
                              onClick={() =>
                                setStatsTarget({
                                  productKey: sale.productKey,
                                  productName: sale.productName,
                                })
                              }
                              title={t('admin.digitalSales.productModal.actionTooltip')}
                              aria-label={t('admin.digitalSales.productModal.actionTooltip')}
                              className="p-1.5 rounded-md text-[#12365C] bg-[#EFF5FC] hover:bg-[#DCE9F8] transition-colors cursor-pointer"
                            >
                              <BarChart3 className="w-3.5 h-3.5" />
                            </button>
                            <button
                              type="button"
                              onClick={() => handleOpenEdit(sale)}
                              aria-label={t('common.edit')}
                              className="p-1.5 rounded-md text-[#1769B5] hover:bg-[#EFF5FC] transition-colors cursor-pointer"
                            >
                              <Edit3 className="w-3.5 h-3.5" />
                            </button>
                            <button
                              type="button"
                              onClick={() => setDeleteTarget(sale)}
                              aria-label={t('common.delete')}
                              className="p-1.5 rounded-md text-red-600 hover:bg-red-50 transition-colors cursor-pointer"
                            >
                              <Trash2 className="w-3.5 h-3.5" />
                            </button>
                          </div>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </>
        )}
      </div>

      {/* Add / Edit Sale Modal */}
      <DigitalSaleModal
        isOpen={modalOpen}
        onClose={() => setModalOpen(false)}
        editingSale={editingSale}
        onSave={handleSaveSale}
      />

      {/* Per-Product Statistics Modal */}
      {statsTarget && (
        <ProductStatsModal
          isOpen={Boolean(statsTarget)}
          onClose={() => setStatsTarget(null)}
          productKey={statsTarget.productKey}
          productName={statsTarget.productName}
          allSales={digitalSales}
        />
      )}

      {/* Delete Confirmation */}
      <ConfirmDialog
        isOpen={Boolean(deleteTarget)}
        title={t('admin.digitalSales.deleteConfirm.title')}
        message={t('admin.digitalSales.deleteConfirm.message')}
        confirmLabel={t('common.delete')}
        variant="danger"
        onConfirm={handleConfirmDelete}
        onClose={() => setDeleteTarget(null)}
      />
    </div>
  );
}
