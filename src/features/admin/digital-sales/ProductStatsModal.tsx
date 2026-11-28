import { useMemo, useState } from 'react';
import { BarChart3, CalendarRange, Coins, ShoppingBag, TrendingUp, Wallet } from 'lucide-react';
import { Modal } from '@/components/common/Modal';
import { useLanguage } from '@/hooks/useLanguage';
import type { DigitalProductPresetKey, DigitalSale } from '@/types/domain';
import { formatRelativeDate } from '@/utils/formatters';
import { ProductLogo } from './ProductLogo';
import {
  computeSalesSummary,
  filterSalesByPeriod,
  formatMoney,
  getPresetMeta,
  type SalesPeriodFilter,
} from './digitalSalesPresets';

interface ProductStatsModalProps {
  isOpen: boolean;
  onClose: () => void;
  productKey: DigitalProductPresetKey;
  productName: string;
  allSales: DigitalSale[];
}

export function ProductStatsModal({
  isOpen,
  onClose,
  productKey,
  productName,
  allSales,
}: ProductStatsModalProps) {
  const { language, t } = useLanguage();
  const [period, setPeriod] = useState<SalesPeriodFilter>('all');
  const [customFrom, setCustomFrom] = useState('');
  const [customTo, setCustomTo] = useState('');

  const targetGroupKey =
    productKey === 'custom' ? `custom:${productName.trim().toLowerCase()}` : productKey;

  const periodAllSales = useMemo(
    () => filterSalesByPeriod(allSales, period, customFrom, customTo),
    [allSales, period, customFrom, customTo],
  );

  const productSales = useMemo(
    () =>
      periodAllSales.filter((s) => {
        const gKey =
          s.productKey === 'custom'
            ? `custom:${s.productName.trim().toLowerCase()}`
            : s.productKey;
        return gKey === targetGroupKey;
      }),
    [periodAllSales, targetGroupKey],
  );

  const summary = useMemo(() => computeSalesSummary(productSales), [productSales]);
  const overallSummary = useMemo(() => computeSalesSummary(periodAllSales), [periodAllSales]);

  const profitSharePct =
    overallSummary.totalProfit > 0 && summary.totalProfit > 0
      ? Number(((summary.totalProfit / overallSummary.totalProfit) * 100).toFixed(1))
      : 0;

  const avgProfit =
    summary.count > 0 ? Number((summary.totalProfit / summary.count).toFixed(2)) : 0;

  const meta = getPresetMeta(productKey);

  const periodTabs: Array<{ key: SalesPeriodFilter; label: string }> = [
    { key: 'all', label: t('admin.digitalSales.periods.all') },
    { key: 'today', label: t('admin.digitalSales.periods.today') },
    { key: 'week', label: t('admin.digitalSales.periods.week') },
    { key: 'month', label: t('admin.digitalSales.periods.month') },
    { key: 'custom', label: t('admin.digitalSales.periods.custom') },
  ];

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title={t('admin.digitalSales.productModal.title')}
      maxWidthClass="max-w-2xl"
    >
      <div className="flex flex-col gap-4">
        {/* Product Header Badge */}
        <div className="flex flex-wrap items-center justify-between gap-2 pb-3 border-b border-[#D4E2F4]">
          <div className="flex items-center gap-2">
            <span
              className={`inline-flex items-center gap-2 px-3 py-1 rounded-md text-xs font-bold border ${meta.badgeClass}`}
            >
              <ProductLogo productKey={productKey} size="md" />
              <span>{productName}</span>
            </span>
          </div>
          <span className="text-xs font-bold text-[#475569]">
            {t('admin.digitalSales.productModal.shareLabel')}:{' '}
            <strong className="text-[#12365C]">{profitSharePct}%</strong>
          </span>
        </div>

        {/* Period Filter Controls */}
        <div className="bg-[#F4F8FD] rounded-lg border border-[#D4E2F4] p-3 flex flex-col gap-2.5">
          <div className="flex flex-wrap items-center gap-1.5">
            <span className="inline-flex items-center gap-1.5 text-xs font-bold text-[#12365C] me-1">
              <CalendarRange className="w-3.5 h-3.5 text-[#1769B5]" />
              <span>{t('admin.digitalSales.periodLabel')}:</span>
            </span>
            {periodTabs.map((tab) => {
              const active = period === tab.key;
              return (
                <button
                  key={tab.key}
                  type="button"
                  onClick={() => setPeriod(tab.key)}
                  className={`px-2.5 py-1 rounded-md text-xs font-bold transition-colors cursor-pointer ${
                    active
                      ? 'bg-[#12365C] text-white'
                      : 'bg-white text-[#475569] border border-[#C5D8EE] hover:text-[#12365C]'
                  }`}
                >
                  {tab.label}
                </button>
              );
            })}
          </div>

          {period === 'custom' && (
            <div className="flex flex-wrap items-center gap-2 pt-1">
              <label className="flex items-center gap-1.5 text-xs font-bold text-[#12365C]">
                <span>{t('admin.digitalSales.fromDate')}:</span>
                <input
                  type="date"
                  value={customFrom}
                  onChange={(e) => setCustomFrom(e.target.value)}
                  className="px-2.5 py-1 rounded-md bg-white border border-[#C5D8EE] text-xs font-semibold text-[#12365C] focus:outline-none focus:border-[#1769B5]"
                />
              </label>
              <label className="flex items-center gap-1.5 text-xs font-bold text-[#12365C]">
                <span>{t('admin.digitalSales.toDate')}:</span>
                <input
                  type="date"
                  value={customTo}
                  onChange={(e) => setCustomTo(e.target.value)}
                  className="px-2.5 py-1 rounded-md bg-white border border-[#C5D8EE] text-xs font-semibold text-[#12365C] focus:outline-none focus:border-[#1769B5]"
                />
              </label>
            </div>
          )}
        </div>

        {/* Product KPI Cards */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
          <div className="bg-[#12365C] text-white rounded-lg p-3 border border-[#1F4E7E]">
            <div className="flex items-center justify-between text-[#BBD0E8] text-[11px] font-semibold">
              <span>{t('admin.digitalSales.kpi.netProfit')}</span>
              <TrendingUp className="w-3.5 h-3.5 text-[#F5C928]" />
            </div>
            <p className="text-base font-extrabold text-[#F5C928] mt-1" dir="ltr">
              {formatMoney(summary.totalProfit, language)}
            </p>
            <span className="text-[10px] text-emerald-300 font-semibold">
              {t('admin.digitalSales.kpi.margin')}: {summary.profitMarginPct}%
            </span>
          </div>

          <div className="bg-[#F8FBFF] rounded-lg p-3 border border-[#C5D8EE]">
            <div className="flex items-center justify-between text-[#64748B] text-[11px] font-semibold">
              <span>{t('admin.digitalSales.kpi.totalRevenue')}</span>
              <Coins className="w-3.5 h-3.5 text-[#1769B5]" />
            </div>
            <p className="text-base font-extrabold text-[#12365C] mt-1" dir="ltr">
              {formatMoney(summary.totalRevenue, language)}
            </p>
          </div>

          <div className="bg-[#F8FBFF] rounded-lg p-3 border border-[#C5D8EE]">
            <div className="flex items-center justify-between text-[#64748B] text-[11px] font-semibold">
              <span>{t('admin.digitalSales.kpi.totalCost')}</span>
              <Wallet className="w-3.5 h-3.5 text-amber-600" />
            </div>
            <p className="text-base font-extrabold text-[#12365C] mt-1" dir="ltr">
              {formatMoney(summary.totalCost, language)}
            </p>
          </div>

          <div className="bg-[#F8FBFF] rounded-lg p-3 border border-[#C5D8EE]">
            <div className="flex items-center justify-between text-[#64748B] text-[11px] font-semibold">
              <span>{t('admin.digitalSales.kpi.salesCount')}</span>
              <ShoppingBag className="w-3.5 h-3.5 text-emerald-600" />
            </div>
            <p className="text-base font-extrabold text-[#12365C] mt-1">
              {summary.count}
            </p>
            <span className="text-[10px] text-[#64748B]" dir="ltr">
              {t('admin.digitalSales.productModal.avgProfit')}: {formatMoney(avgProfit, language)}
            </span>
          </div>
        </div>

        {/* Recent Sales for this Product */}
        <div className="border border-[#D4E2F4] rounded-lg overflow-hidden">
          <div className="bg-[#F4F8FD] px-3 py-2 border-b border-[#D4E2F4] flex items-center gap-1.5">
            <BarChart3 className="w-3.5 h-3.5 text-[#1769B5]" />
            <span className="text-xs font-bold text-[#12365C]">
              {t('admin.digitalSales.productModal.historyTitle')} ({productSales.length})
            </span>
          </div>

          {productSales.length === 0 ? (
            <div className="p-6 text-center text-xs text-[#64748B]">
              {t('admin.digitalSales.noProductStats')}
            </div>
          ) : (
            <div className="max-h-52 overflow-y-auto divide-y divide-[#E8F0FA]">
              {productSales.map((s) => (
                <div
                  key={s.id}
                  className="px-3 py-2 flex items-center justify-between gap-2 text-xs hover:bg-[#F8FBFF]"
                >
                  <div className="min-w-0">
                    <span className="font-bold text-[#12365C]">
                      {s.customerName || s.durationLabel || productName}
                    </span>
                    <span className="text-[11px] text-[#64748B] block">
                      {formatRelativeDate(s.soldAt, language)}
                    </span>
                  </div>
                  <div className="flex items-center gap-3 shrink-0" dir="ltr">
                    <span className="text-[11px] text-[#64748B]">
                      {formatMoney(s.costPrice, language)} → {formatMoney(s.sellPrice, language)}
                    </span>
                    <span
                      className={`px-2 py-0.5 rounded font-extrabold ${
                        s.profit >= 0
                          ? 'bg-emerald-50 text-emerald-700'
                          : 'bg-red-50 text-red-700'
                      }`}
                    >
                      {s.profit > 0 ? '+' : ''}
                      {formatMoney(s.profit, language)}
                    </span>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        <div className="flex justify-end pt-1">
          <button
            type="button"
            onClick={onClose}
            className="px-4 py-2 rounded-md bg-[#12365C] hover:bg-[#1769B5] text-white text-xs font-bold transition-colors cursor-pointer"
          >
            {t('common.close')}
          </button>
        </div>
      </div>
    </Modal>
  );
}
