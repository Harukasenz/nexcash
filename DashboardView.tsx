import { ArrowDownLeft, ArrowRight, ArrowUpRight, Wallet } from 'lucide-react';
import type { ActiveView, CashSummary, Transaction } from '../types/cashbook';
import { formatRupiah, formatTanggalID } from '../utils/format';

interface DashboardViewProps {
  summary: CashSummary;
  recentTransactions: Transaction[];
  onNavigate: (view: ActiveView) => void;
}

export function DashboardView({
  summary,
  recentTransactions,
  onNavigate,
}: DashboardViewProps) {
  const balanceStatusText =
    summary.balance > 0
      ? 'Saldo positif'
      : summary.balance < 0
        ? 'Saldo defisit'
        : 'Saldo seimbang';

  return (
    <div className="space-y-8">
      {/* Ringkasan Keuangan Utama */}
      <section aria-labelledby="ringkasan-saldo-heading">
        <div className="mb-4 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <h2
              id="ringkasan-saldo-heading"
              className="text-lg font-semibold text-slate-900"
            >
              Ringkasan Kas Usaha
            </h2>
            <p className="text-sm text-slate-600">
              Saldo otomatis terhitung dari seluruh catatan kas masuk dan kas keluar.
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-2.5">
            <button
              type="button"
              onClick={() => onNavigate('income')}
              className="inline-flex min-h-[44px] items-center gap-2 rounded-lg bg-[#15803D] px-4 py-2 text-sm font-semibold text-white transition-colors hover:bg-[#166534] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#15803D] whitespace-nowrap shrink-0"
            >
              <ArrowDownLeft className="h-4 w-4" />
              Catat Kas Masuk
            </button>
            <button
              type="button"
              onClick={() => onNavigate('expense')}
              className="inline-flex min-h-[44px] items-center gap-2 rounded-lg border border-slate-300 bg-white px-4 py-2 text-sm font-semibold text-[#0B1F3A] transition-colors hover:bg-slate-50 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#0B1F3A] whitespace-nowrap shrink-0"
            >
              <ArrowUpRight className="h-4 w-4" />
              Catat Kas Keluar
            </button>
          </div>
        </div>

        <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
          {/* Total Saldo */}
          <div className="rounded-xl bg-[#0B1F3A] p-6 text-white">
            <div className="flex items-center justify-between gap-2 text-slate-300">
              <span className="text-sm font-medium">Total Saldo</span>
              <Wallet className="h-5 w-5 text-emerald-400" />
            </div>
            <p className="mt-3 text-2xl font-bold tracking-tight font-mono-nums sm:text-3xl">
              {formatRupiah(summary.balance)}
            </p>
            <p className="mt-2 text-xs text-slate-300">
              <span>{balanceStatusText}</span>
              <span className="mx-1.5" aria-hidden="true">
                ·
              </span>
              <span className="tabular-nums">{summary.totalCount} total transaksi</span>
            </p>
          </div>

          {/* Total Kas Masuk */}
          <div className="rounded-xl border border-slate-200 bg-white p-6">
            <div className="flex items-center justify-between gap-2 text-slate-600">
              <span className="text-sm font-medium">Total Kas Masuk</span>
              <ArrowDownLeft className="h-5 w-5 text-[#15803D]" />
            </div>
            <p className="mt-3 text-2xl font-bold tracking-tight text-[#15803D] font-mono-nums sm:text-3xl">
              {formatRupiah(summary.totalIncome)}
            </p>
            <p className="mt-2 text-xs text-slate-500">
              <span>Pemasukan tercatat</span>
              <span className="mx-1.5" aria-hidden="true">
                ·
              </span>
              <span className="tabular-nums">{summary.incomeCount} transaksi</span>
            </p>
          </div>

          {/* Total Kas Keluar */}
          <div className="rounded-xl border border-slate-200 bg-white p-6">
            <div className="flex items-center justify-between gap-2 text-slate-600">
              <span className="text-sm font-medium">Total Kas Keluar</span>
              <ArrowUpRight className="h-5 w-5 text-red-600" />
            </div>
            <p className="mt-3 text-2xl font-bold tracking-tight text-slate-900 font-mono-nums sm:text-3xl">
              {formatRupiah(summary.totalExpense)}
            </p>
            <p className="mt-2 text-xs text-slate-500">
              <span>Pengeluaran tercatat</span>
              <span className="mx-1.5" aria-hidden="true">
                ·
              </span>
              <span className="tabular-nums">{summary.expenseCount} transaksi</span>
            </p>
          </div>
        </div>
      </section>

      {/* Daftar Transaksi Terbaru */}
      <section aria-labelledby="transaksi-terbaru-heading">
        <div className="mb-3 flex items-center justify-between gap-4">
          <h2
            id="transaksi-terbaru-heading"
            className="text-base font-semibold text-slate-900"
          >
            Transaksi Terbaru
          </h2>
          {recentTransactions.length > 0 && (
            <button
              type="button"
              onClick={() => onNavigate('history')}
              className="inline-flex min-h-[40px] items-center gap-1.5 text-sm font-medium text-[#0B1F3A] hover:text-[#15803D] transition-colors whitespace-nowrap shrink-0"
            >
              Lihat Semua Riwayat
              <ArrowRight className="h-4 w-4" />
            </button>
          )}
        </div>

        {recentTransactions.length === 0 ? (
          <div className="rounded-xl border border-slate-200 bg-white px-6 py-12 text-center">
            <p className="text-base font-semibold text-slate-900">
              Belum ada transaksi tercatat
            </p>
            <p className="mx-auto mt-1.5 max-w-md text-sm text-slate-600">
              Mulai catat kas masuk dari penjualan atau kas keluar untuk kulakan stok agar saldo usaha Anda langsung terhitung.
            </p>
            <div className="mt-6 flex flex-wrap items-center justify-center gap-3">
              <button
                type="button"
                onClick={() => onNavigate('income')}
                className="min-h-[44px] rounded-lg bg-[#15803D] px-5 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-[#166534] whitespace-nowrap shrink-0"
              >
                Catat Kas Masuk Pertama
              </button>
              <button
                type="button"
                onClick={() => onNavigate('expense')}
                className="min-h-[44px] rounded-lg border border-slate-300 bg-white px-5 py-2.5 text-sm font-semibold text-slate-700 transition-colors hover:bg-slate-50 whitespace-nowrap shrink-0"
              >
                Catat Kas Keluar
              </button>
            </div>
          </div>
        ) : (
          <div className="overflow-hidden rounded-xl border border-slate-200 bg-white">
            {/* Desktop Table */}
            <div className="hidden md:block overflow-x-auto">
              <table className="w-full text-left text-sm">
                <thead className="border-b border-slate-200 bg-slate-50 text-xs font-semibold text-slate-600">
                  <tr>
                    <th className="px-5 py-3.5">Tanggal</th>
                    <th className="px-5 py-3.5">Jenis</th>
                    <th className="px-5 py-3.5">Sumber / Tujuan</th>
                    <th className="px-5 py-3.5">Kategori & Keterangan</th>
                    <th className="px-5 py-3.5 text-right">Nominal</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {recentTransactions.map((tx) => {
                    const isIncome = tx.type === 'income';
                    return (
                      <tr
                        key={tx.id}
                        className="transition-colors hover:bg-slate-50/70"
                      >
                        <td className="px-5 py-3.5 text-slate-600 font-mono-nums whitespace-nowrap">
                          {formatTanggalID(tx.date, true)}
                        </td>
                        <td className="px-5 py-3.5 whitespace-nowrap">
                          <span
                            className={`inline-flex items-center gap-1.5 font-medium ${
                              isIncome ? 'text-[#15803D]' : 'text-red-700'
                            }`}
                          >
                            {isIncome ? (
                              <ArrowDownLeft className="h-4 w-4" />
                            ) : (
                              <ArrowUpRight className="h-4 w-4" />
                            )}
                            {isIncome ? 'Kas Masuk' : 'Kas Keluar'}
                          </span>
                        </td>
                        <td className="px-5 py-3.5 font-medium text-slate-900">
                          {tx.party}
                        </td>
                        <td className="px-5 py-3.5 text-slate-600">
                          <span>{tx.category}</span>
                          {tx.note && (
                            <>
                              <span className="mx-1.5 text-slate-400" aria-hidden="true">
                                ·
                              </span>
                              <span className="text-slate-500">{tx.note}</span>
                            </>
                          )}
                        </td>
                        <td
                          className={`px-5 py-3.5 text-right font-semibold font-mono-nums whitespace-nowrap ${
                            isIncome ? 'text-[#15803D]' : 'text-red-700'
                          }`}
                        >
                          {isIncome ? '+' : '-'}
                          {formatRupiah(tx.amount)}
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>

            {/* Mobile List */}
            <ul className="divide-y divide-slate-100 md:hidden">
              {recentTransactions.map((tx) => {
                const isIncome = tx.type === 'income';
                return (
                  <li key={tx.id} className="px-4 py-3.5">
                    <div className="flex items-start justify-between gap-3">
                      <div className="min-w-0">
                        <p className="truncate font-medium text-slate-900">
                          {tx.party}
                        </p>
                        <p className="mt-0.5 text-xs text-slate-500">
                          <span
                            className={
                              isIncome
                                ? 'font-medium text-[#15803D]'
                                : 'font-medium text-red-700'
                            }
                          >
                            {isIncome ? 'Kas Masuk' : 'Kas Keluar'}
                          </span>
                          <span className="mx-1.5" aria-hidden="true">
                            ·
                          </span>
                          <span>{tx.category}</span>
                          <span className="mx-1.5" aria-hidden="true">
                            ·
                          </span>
                          <span className="font-mono-nums">
                            {formatTanggalID(tx.date, true)}
                          </span>
                        </p>
                        {tx.note && (
                          <p className="mt-1 text-xs text-slate-600">
                            {tx.note}
                          </p>
                        )}
                      </div>
                      <span
                        className={`shrink-0 text-sm font-semibold font-mono-nums ${
                          isIncome ? 'text-[#15803D]' : 'text-red-700'
                        }`}
                      >
                        {isIncome ? '+' : '-'}
                        {formatRupiah(tx.amount)}
                      </span>
                    </div>
                  </li>
                );
              })}
            </ul>
          </div>
        )}
      </section>
    </div>
  );
}
