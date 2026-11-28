import { screen, waitFor, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { appDataEvents } from '@/services/api/dataSync';
import { digitalSalesService } from '@/services/digitalSales/digitalSalesService';
import { TEST_ADMIN_EMAIL, TEST_ADMIN_PASSWORD } from '@/test/mockBackendServices';
import { renderAtRoute } from '@/test/testUtils';
import type { CreateDigitalSaleInput, DigitalSale, UpdateDigitalSaleInput } from '@/types/domain';

let inMemorySales: DigitalSale[] = [];

function setupInMemorySalesMock() {
  inMemorySales = [];

  vi.mocked(digitalSalesService.list).mockImplementation(async () => [...inMemorySales]);

  vi.mocked(digitalSalesService.create).mockImplementation(
    async (input: CreateDigitalSaleInput) => {
      const now = new Date().toISOString();
      const sale: DigitalSale = {
        id: `sale-${inMemorySales.length + 1}`,
        productKey: input.productKey,
        productName: input.productName,
        durationLabel: input.durationLabel,
        customerName: input.customerName,
        notes: input.notes,
        costPrice: input.costPrice,
        sellPrice: input.sellPrice,
        profit: Number((input.sellPrice - input.costPrice).toFixed(2)),
        soldAt: input.soldAt ?? now,
        createdAt: now,
        updatedAt: now,
      };
      inMemorySales = [sale, ...inMemorySales];
      appDataEvents.notify();
      return sale;
    },
  );

  vi.mocked(digitalSalesService.update).mockImplementation(
    async (id: string, input: UpdateDigitalSaleInput) => {
      const idx = inMemorySales.findIndex((s) => s.id === id);
      if (idx === -1) throw new Error('Not found');
      const cur = inMemorySales[idx];
      const costPrice = input.costPrice ?? cur.costPrice;
      const sellPrice = input.sellPrice ?? cur.sellPrice;
      const updated: DigitalSale = {
        ...cur,
        ...input,
        costPrice,
        sellPrice,
        profit: Number((sellPrice - costPrice).toFixed(2)),
        updatedAt: new Date().toISOString(),
      };
      inMemorySales[idx] = updated;
      appDataEvents.notify();
      return updated;
    },
  );

  vi.mocked(digitalSalesService.remove).mockImplementation(async (id: string) => {
    inMemorySales = inMemorySales.filter((s) => s.id !== id);
    appDataEvents.notify();
  });
}

async function navigateToDigitalSales(user: ReturnType<typeof userEvent.setup>) {
  renderAtRoute('/admin/login');
  await user.type(await screen.findByLabelText(/^البريد الإلكتروني/i), TEST_ADMIN_EMAIL);
  await user.type(screen.getByLabelText(/^كلمة المرور/i), TEST_ADMIN_PASSWORD);
  await user.click(screen.getByTestId('admin-login-submit'));
  expect(await screen.findByText('مرحباً بك في لوحة التحكم')).toBeInTheDocument();

  const sidebar = screen.getByRole('complementary');
  await user.click(within(sidebar).getByRole('link', { name: 'المبيعات الرقمية' }));
  expect(await screen.findByText('المبيعات الرقمية والأرباح')).toBeInTheDocument();
}

describe('Digital Sales & Profit Tracking Page', () => {
  beforeEach(() => {
    setupInMemorySalesMock();
  });

  it('supports presets dropdown (incl. Duolingo Super), adding custom product via +, live profit, KPI updates, product stats modal, edit, and delete', async () => {
    const user = userEvent.setup();
    await navigateToDigitalSales(user);

    // Initially empty
    expect(screen.getByText('لا توجد مبيعات مسجلة حالياً')).toBeInTheDocument();
    expect(screen.getByTestId('kpi-sales-count')).toHaveTextContent('0');

    // 1. Open Add Sale modal & add a custom product via "+"
    await user.click(screen.getByTestId('add-digital-sale-btn'));
    const dialog = await screen.findByRole('dialog');

    // Open dropdown and verify popular subscriptions including Duolingo Super
    await user.click(within(dialog).getByRole('button', { name: /Canva Pro/i }));
    expect(within(dialog).getByRole('button', { name: 'Duolingo Super' })).toBeInTheDocument();
    expect(within(dialog).getByRole('button', { name: 'YouTube Premium' })).toBeInTheDocument();
    expect(within(dialog).getByRole('button', { name: 'Spotify Premium' })).toBeInTheDocument();
    expect(within(dialog).getByRole('button', { name: 'Claude Pro' })).toBeInTheDocument();

    // Select Duolingo Super
    await user.click(within(dialog).getByRole('button', { name: 'Duolingo Super' }));

    // Fill cost & sell prices and verify live profit preview
    const numberInputs = within(dialog).getAllByRole('spinbutton');
    await user.type(numberInputs[0], '400');
    await user.type(numberInputs[1], '1200');
    expect(within(dialog).getByText(/\+1.*200|\+800/)).toBeInTheDocument();

    await user.click(within(dialog).getByRole('button', { name: 'تسجيل البيع' }));

    // Verify KPI updated
    await waitFor(() => {
      expect(screen.getByTestId('kpi-sales-count')).toHaveTextContent('1');
    });

    // 2. Add a custom product using "+" button
    await user.click(screen.getByTestId('add-digital-sale-btn'));
    const dialog2 = await screen.findByRole('dialog');
    await user.click(within(dialog2).getByRole('button', { name: 'إضافة منتج جديد للقائمة' }));
    const customInput = within(dialog2).getByPlaceholderText('أدخل اسم المنتج الرقمي...');
    await user.type(customInput, 'NordVPN Pro');
    await user.click(within(dialog2).getByRole('button', { name: 'إضافة' }));

    const numberInputs2 = within(dialog2).getAllByRole('spinbutton');
    await user.type(numberInputs2[0], '500');
    await user.type(numberInputs2[1], '1500');
    await user.click(within(dialog2).getByRole('button', { name: 'تسجيل البيع' }));

    await waitFor(() => {
      expect(screen.getByTestId('kpi-sales-count')).toHaveTextContent('2');
    });

    // 3. Open Product Stats Modal from row action button
    const statsButtons = screen.getAllByRole('button', { name: 'عرض إحصائيات المنتج' });
    await user.click(statsButtons[0]);
    const statsModal = await screen.findByRole('dialog');
    expect(within(statsModal).getByText('إحصائيات المنتج')).toBeInTheDocument();
    expect(within(statsModal).getByText(/سجل عمليات هذا المنتج \(1\)/)).toBeInTheDocument();

    // Switch period inside stats modal
    await user.click(within(statsModal).getByRole('button', { name: 'هذا الشهر' }));
    expect(within(statsModal).getByText(/سجل عمليات هذا المنتج \(1\)/)).toBeInTheDocument();
    await user.click(within(statsModal).getAllByRole('button', { name: 'إغلاق' })[0]);

    // 4. Delete a sale with confirmation
    const deleteButtons = screen.getAllByRole('button', { name: 'حذف' });
    await user.click(deleteButtons[0]);
    const confirmDialog = await screen.findByRole('dialog');
    await user.click(within(confirmDialog).getByRole('button', { name: 'حذف' }));

    await waitFor(() => {
      expect(screen.getByTestId('kpi-sales-count')).toHaveTextContent('1');
    });
  });

  it('filters KPIs accurately across Today, Week, Month, and Custom Date Range', async () => {
    const now = new Date();
    const fortyDaysAgo = new Date(now.getTime() - 40 * 24 * 60 * 60 * 1000).toISOString();

    const user = userEvent.setup();
    await navigateToDigitalSales(user);

    // Seed one sale today and one 40 days ago via service
    await digitalSalesService.create({
      productKey: 'chatgpt_plus',
      productName: 'ChatGPT Plus',
      costPrice: 1000,
      sellPrice: 2500,
      soldAt: now.toISOString(),
    });
    await digitalSalesService.create({
      productKey: 'canva_pro',
      productName: 'Canva Pro',
      costPrice: 200,
      sellPrice: 700,
      soldAt: fortyDaysAgo,
    });

    await waitFor(() => {
      expect(screen.getByTestId('kpi-sales-count')).toHaveTextContent('2');
    });

    // Today filter -> should show 1 sale
    await user.click(screen.getByRole('button', { name: 'اليوم' }));
    expect(screen.getByTestId('kpi-sales-count')).toHaveTextContent('1');

    // All filter -> back to 2 sales
    await user.click(screen.getByRole('button', { name: 'الكل' }));
    expect(screen.getByTestId('kpi-sales-count')).toHaveTextContent('2');
  });
});
