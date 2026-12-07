import { useMemo, useState } from 'react';
import { ArrowDownLeft, ArrowUpRight, Wallet } from 'lucide-react';
import type { Transaction } from '../types/cashbook';
import {
  formatBulanID,
  formatRupiah,
  formatTanggalID,
  getCurrentMonthString,
  getTodayDateString,
} from '../utils/format';
import { calculateCashSummary } from '../utils/storage';

interface ReportViewProps {
  transactions: Transaction[];
}

type ReportPeriod = 'all' | 'today' | 'month' | 'custom_month';

interface CategoryBreakdownItem {
  category: string;
  total: number;
  count: number;
  percentage: number;
}

function buildCategoryBreakdown(
  items: Transaction[],
  totalAmount: number
): CategoryBreakdownItem[] {
  const map = new Map<string, { total: number; count: number }>();
  for (const tx of items) {
    const existing = map.get(tx.category) ?? { total: 0, count: 0 };
    existing.total += tx.amount;
    existing.count += 1;
    map.set(tx.category, existing);
  }
  return Array.from(map.entries())
    .map(([category, data]) => ({
      category,
      total: data.total,
      count: data.count,
      percentage: totalAmount > 0 ? Math.round((data.total / totalAmount) * 100) : 0,
    }))
    .sort((a, b) => b.total - a.total);
}

export function ReportView({ transactions }: ReportViewProps) {
  const [period, setPeriod] = useState<ReportPeriod>('all');
  const [selectedMonth, setSelectedMonth] = useState<string>(
    getCurrentMonthString()
  );

  const today = getTodayDateString();
  const currentMonth = getCurrentMonthString();

  const filteredTransactions = useMemo(() => {
    if (period === 'all') return transactions;
    if (period === 'today') {
      return transactions.filter((tx) => tx.date === today);
    }
    if (period === 'month') {
      return transactions.filter((tx) => tx.date.startsWith(currentMonth));
    }
    return transactions.filter((tx) => tx.date.startsWith(selectedMonth));
  }, [transactions, period, today, currentMonth, selectedMonth]);

  const summary = useMemo(
    () => calculateCashSummary(filteredTransactions),
    [filteredTransactions]
  );

  const incomeBreakdown = useMemo(
    () =>
      buildCategoryBreakdown(
        filteredTransactions.filter((tx) => tx.type === 'income'),
        summary.totalIncome
      ),
    [filteredTransactions, summary.totalIncome]
  );

  const expenseBreakdown = useMemo(
    () =>
      buildCategoryBreakdown(
        filteredTransactions.filter((tx) => tx.type === 'expense'),
        summary.totalExpense
      ),
    [filteredTransactions, summary.totalExpense]
  );

  const periodLabel =
    period === 'all'
      ? 'Seluruh Periode'
      : period === 'today'
        ? `Hari Ini (${formatTanggalID(today)})`
        : period === 'month'
          ? `Bulan Ini (${formatBulanID(currentMonth)})`
          : `Bulan ${formatBulanID(selectedMonth)}`;

  const balanceStatus =
    summary.balance > 0
      ? 'Surplus (Kas masuk lebih besar)'
      : summary.balance < 0
        ? 'Defisit (Kas keluar lebih besar)'
        : 'Seimbang';

  return (
    <div className="space-y-8">
      {/* Filter Periode Laporan */}
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h2 className="text-lg font-semibold text-slate-900">
            Laporan Keuangan Sederhana
          </h2>
          <p className="text-sm text-slate-600">
            Periode aktif: <span className="font-medium text-slate-900">{periodLabel}</span>
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <div
            className="inline-flex flex-wrap rounded-lg bg-slate-200/70 p-1"
            role="group"
            aria-label="Pilih periode laporan"
          >
            <button
              type="button"
              onClick={() => setPeriod('all')}
              className={`min-h-[38px] rounded-md px-3 py-1.5 text-xs font-medium transition-colors whitespace-nowrap shrink-0 sm:text-sm ${
                period === 'all'
                  ? 'bg-white text-slate-900 shadow-xs'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              Semua
            </button>
            <button
              type="button"
              onClick={() => setPeriod('today')}
              className={`min-h-[38px] rounded-md px-3 py-1.5 text-xs font-medium transition-colors whitespace-nowrap shrink-0 sm:text-sm ${
                period === 'today'
                  ? 'bg-white text-slate-900 shadow-xs'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              Hari Ini
            </button>
            <button
              type="button"
              onClick={() => setPeriod('month')}
              className={`min-h-[38px] rounded-md px-3 py-1.5 text-xs font-medium transition-colors whitespace-nowrap shrink-0 sm:text-sm ${
                period === 'month'
                  ? 'bg-white text-slate-900 shadow-xs'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              Bulan Ini
            </button>
            <button
              type="button"
              onClick={() => setPeriod('custom_month')}
              className={`min-h-[38px] rounded-md px-3 py-1.5 text-xs font-medium transition-colors whitespace-nowrap shrink-0 sm:text-sm ${
                period === 'custom_month'
                  ? 'bg-white text-slate-900 shadow-xs'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              Pilih Bulan
            </button>
          </div>

          {period === 'custom_month' && (
            <input
              type="month"
              value={selectedMonth}
              onChange={(e) => {
                if (e.target.value) setSelectedMonth(e.target.value);
              }}
              aria-label="Pilih bulan laporan"
              className="min-h-[42px] rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-sm text-slate-900 font-mono-nums focus:border-[#0B1F3A] focus:outline-none focus:ring-2 focus:ring-[#0B1F3A]/15"
            />
          )}
        </div>
      </div>

      {/* Ringkasan Angka Laporan */}
      <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
        <div className="rounded-xl border border-slate-200 bg-white p-6">
          <div className="flex items-center justify-between gap-2 text-slate-600">
            <span className="text-sm font-medium">Total Kas Masuk</span>
            <ArrowDownLeft className="h-5 w-5 text-[#15803D]" />
          </div>
          <p className="mt-3 text-2xl font-bold text-[#15803D] font-mono-nums">
            {formatRupiah(summary.totalIncome)}
          </p>
          <p className="mt-2 text-xs text-slate-500 tabular-nums">
            {summary.incomeCount} transaksi masuk
          </p>
        </div>

        <div className="rounded-xl border border-slate-200 bg-white p-6">
          <div className="flex items-center justify-between gap-2 text-slate-600">
            <span className="text-sm font-medium">Total Kas Keluar</span>
            <ArrowUpRight className="h-5 w-5 text-red-600" />
          </div>
          <p className="mt-3 text-2xl font-bold text-slate-900 font-mono-nums">
            {formatRupiah(summary.totalExpense)}
          </p>
          <p className="mt-2 text-xs text-slate-500 tabular-nums">
            {summary.expenseCount} transaksi keluar
          </p>
        </div>

        <div className="rounded-xl bg-[#0B1F3A] p-6 text-white">
          <div className="flex items-center justify-between gap-2 text-slate-300">
            <span className="text-sm font-medium">Saldo Periode</span>
            <Wallet className="h-5 w-5 text-emerald-400" />
          </div>
          <p className="mt-3 text-2xl font-bold font-mono-nums">
            {formatRupiah(summary.balance)}
          </p>
          <p className="mt-2 text-xs text-slate-300">{balanceStatus}</p>
        </div>
      </div>

      {/* Rincian per Kategori */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
        <section className="rounded-xl border border-slate-200 bg-white p-6">
          <div className="mb-4 flex items-center justify-between border-b border-slate-100 pb-3">
            <h3 className="text-sm font-semibold text-slate-900">
              Rincian Kas Masuk per Kategori
            </h3>
            <span className="text-xs font-semibold text-[#15803D] font-mono-nums">
              {formatRupiah(summary.totalIncome)}
            </span>
          </div>

          {incomeBreakdown.length === 0 ? (
            <p className="py-6 text-center text-sm text-slate-500">
              Belum ada kas masuk pada periode ini.
            </p>
          ) : (
            <ul className="space-y-4">
              {incomeBreakdown.map((item) => (
                <li key={item.category} className="space-y-1.5">
                  <div className="flex items-baseline justify-between gap-2 text-sm">
                    <span className="font-medium text-slate-800">
                      {item.category}
                      <span className="ml-1.5 text-xs font-normal text-slate-500 tabular-nums">
                        ({item.count})
                      </span>
                    </span>
                    <span className="font-semibold text-[#15803D] font-mono-nums whitespace-nowrap">
                      {formatRupiah(item.total)}
                    </span>
                  </div>
                  <div className="h-2 w-full overflow-hidden rounded-full bg-slate-100">
                    <div
                      className="h-full rounded-full bg-[#16A34A]"
                      style={{ width: `${item.percentage}%` }}
                    />
                  </div>
                </li>
              ))}
            </ul>
          )}
        </section>

        <section className="rounded-xl border border-slate-200 bg-white p-6">
          <div className="mb-4 flex items-center justify-between border-b border-slate-100 pb-3">
            <h3 className="text-sm font-semibold text-slate-900">
              Rincian Kas Keluar per Kategori
            </h3>
            <span className="text-xs font-semibold text-slate-900 font-mono-nums">
              {formatRupiah(summary.totalExpense)}
            </span>
          </div>

          {expenseBreakdown.length === 0 ? (
            <p className="py-6 text-center text-sm text-slate-500">
              Belum ada kas keluar pada periode ini.
            </p>
          ) : (
            <ul className="space-y-4">
              {expenseBreakdown.map((item) => (
                <li key={item.category} className="space-y-1.5">
                  <div className="flex items-baseline justify-between gap-2 text-sm">
                    <span className="font-medium text-slate-800">
                      {item.category}
                      <span className="ml-1.5 text-xs font-normal text-slate-500 tabular-nums">
                        ({item.count})
                      </span>
                    </span>
                    <span className="font-semibold text-slate-900 font-mono-nums whitespace-nowrap">
                      {formatRupiah(item.total)}
                    </span>
                  </div>
                  <div className="h-2 w-full overflow-hidden rounded-full bg-slate-100">
                    <div
                      className="h-full rounded-full bg-[#0B1F3A]"
                      style={{ width: `${item.percentage}%` }}
                    />
                  </div>
                </li>
              ))}
            </ul>
          )}
        </section>
      </div>
    </div>
  );
}
