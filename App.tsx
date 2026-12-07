import { useEffect, useMemo, useState } from 'react';
import {
  ArrowDownLeft,
  ArrowUpRight,
  BarChart3,
  BookOpen,
  History,
  LayoutDashboard,
  Menu,
  X,
} from 'lucide-react';
import { DashboardView } from './components/DashboardView';
import { HistoryView } from './components/HistoryView';
import { ReportView } from './components/ReportView';
import {
  TransactionForm,
  type TransactionFormValues,
} from './components/TransactionForm';
import type { ActiveView, Transaction } from './types/cashbook';
import { formatRupiah } from './utils/format';
import {
  calculateCashSummary,
  generateTransactionId,
  loadTransactions,
  saveTransactions,
  sortTransactions,
} from './utils/storage';

interface NavItem {
  id: ActiveView;
  label: string;
  icon: typeof LayoutDashboard;
}

const NAV_ITEMS: NavItem[] = [
  { id: 'dashboard', label: 'Dashboard', icon: LayoutDashboard },
  { id: 'income', label: 'Kas Masuk', icon: ArrowDownLeft },
  { id: 'expense', label: 'Kas Keluar', icon: ArrowUpRight },
  { id: 'history', label: 'Riwayat Transaksi', icon: History },
  { id: 'report', label: 'Laporan', icon: BarChart3 },
];

const VIEW_TITLES: Record<ActiveView, string> = {
  dashboard: 'Dashboard',
  income: 'Catat Kas Masuk',
  expense: 'Catat Kas Keluar',
  history: 'Riwayat Transaksi',
  report: 'Laporan Keuangan',
};

export default function App() {
  const [transactions, setTransactions] = useState<Transaction[]>(() =>
    loadTransactions()
  );
  const [activeView, setActiveView] = useState<ActiveView>('dashboard');
  const [mobileMenuOpen, setMobileMenuOpen] = useState<boolean>(false);
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  useEffect(() => {
    const handleStorageSync = () => {
      setTransactions(loadTransactions());
    };
    window.addEventListener('storage', handleStorageSync);
    return () => window.removeEventListener('storage', handleStorageSync);
  }, []);

  useEffect(() => {
    if (!toastMessage) return;
    const timer = window.setTimeout(() => setToastMessage(null), 3500);
    return () => window.clearTimeout(timer);
  }, [toastMessage]);

  const summary = useMemo(
    () => calculateCashSummary(transactions),
    [transactions]
  );

  const recentTransactions = useMemo(
    () => transactions.slice(0, 5),
    [transactions]
  );

  const commitTransactions = (nextList: Transaction[]) => {
    const sorted = sortTransactions(nextList);
    setTransactions(sorted);
    saveTransactions(sorted);
  };

  const handleAddTransaction = (values: TransactionFormValues) => {
    const newTx: Transaction = {
      id: generateTransactionId(),
      type: values.type,
      date: values.date,
      amount: values.amount,
      party: values.party,
      category: values.category,
      note: values.note,
      createdAt: new Date().toISOString(),
    };
    commitTransactions([newTx, ...transactions]);
  };

  const handleUpdateTransaction = (
    id: string,
    values: TransactionFormValues
  ) => {
    const updated = transactions.map((tx) =>
      tx.id === id
        ? {
            ...tx,
            type: values.type,
            date: values.date,
            amount: values.amount,
            party: values.party,
            category: values.category,
            note: values.note,
            updatedAt: new Date().toISOString(),
          }
        : tx
    );
    commitTransactions(updated);
    setToastMessage('Perubahan transaksi berhasil disimpan.');
  };

  const handleDeleteTransaction = (id: string) => {
    const remaining = transactions.filter((tx) => tx.id !== id);
    commitTransactions(remaining);
    setToastMessage('Transaksi berhasil dihapus.');
  };

  const handleSelectView = (view: ActiveView) => {
    setActiveView(view);
    setMobileMenuOpen(false);
  };

  return (
    <div className="min-h-screen bg-[#F8FAFC] text-[#0F172A]">
      {/* Sidebar Desktop */}
      <aside className="hidden lg:fixed lg:inset-y-0 lg:left-0 lg:z-30 lg:flex lg:w-64 lg:flex-col bg-[#0B1F3A] text-white">
        <div className="flex h-16 items-center gap-2.5 border-b border-white/10 px-6">
          <BookOpen className="h-5 w-5 text-emerald-400 shrink-0" />
          <span className="text-lg font-bold tracking-tight whitespace-nowrap shrink-0">
            NEXCASH
          </span>
        </div>

        <nav
          aria-label="Navigasi utama"
          className="flex-1 space-y-1 px-3 py-5"
        >
          {NAV_ITEMS.map((item) => {
            const Icon = item.icon;
            const isActive = activeView === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => handleSelectView(item.id)}
                className={`flex w-full min-h-[44px] items-center gap-3 rounded-lg px-3.5 py-2.5 text-sm font-medium transition-colors whitespace-nowrap ${
                  isActive
                    ? 'bg-[#15803D] text-white'
                    : 'text-slate-300 hover:bg-white/10 hover:text-white'
                }`}
              >
                <Icon className="h-4 w-4 shrink-0" />
                <span>{item.label}</span>
              </button>
            );
          })}
        </nav>

        <div className="border-t border-white/10 px-5 py-4">
          <p className="text-xs text-slate-400">Saldo Kas Saat Ini</p>
          <p className="mt-1 text-base font-bold text-white font-mono-nums">
            {formatRupiah(summary.balance)}
          </p>
        </div>
      </aside>

      {/* Header Mobile (Sticky compact 56px) */}
      <header className="sticky top-0 z-30 flex h-14 items-center justify-between gap-4 bg-[#0B1F3A] px-4 text-white lg:hidden">
        <div className="flex items-center gap-3">
          <button
            type="button"
            onClick={() => setMobileMenuOpen(true)}
            aria-label="Buka menu navigasi"
            className="inline-flex h-10 w-10 items-center justify-center rounded-lg text-slate-200 hover:bg-white/10"
          >
            <Menu className="h-5 w-5" />
          </button>
          <button
            type="button"
            onClick={() => handleSelectView('dashboard')}
            className="text-base font-bold tracking-tight whitespace-nowrap shrink-0"
          >
            NEXCASH
          </button>
        </div>

        <button
          type="button"
          onClick={() => handleSelectView('income')}
          className="inline-flex min-h-[38px] items-center gap-1.5 rounded-lg bg-[#15803D] px-3 py-1.5 text-xs font-semibold text-white hover:bg-[#166534] whitespace-nowrap shrink-0"
        >
          <ArrowDownLeft className="h-3.5 w-3.5" />
          Kas Masuk
        </button>
      </header>

      {/* Drawer Navigasi Mobile */}
      {mobileMenuOpen && (
        <div className="fixed inset-0 z-50 lg:hidden">
          <div
            className="fixed inset-0 bg-slate-900/60"
            onClick={() => setMobileMenuOpen(false)}
            aria-hidden="true"
          />
          <aside className="fixed inset-y-0 left-0 flex w-72 max-w-[82vw] flex-col bg-[#0B1F3A] text-white shadow-xl">
            <div className="flex h-14 items-center justify-between border-b border-white/10 px-4">
              <div className="flex items-center gap-2">
                <BookOpen className="h-5 w-5 text-emerald-400" />
                <span className="text-base font-bold tracking-tight">
                  NEXCASH
                </span>
              </div>
              <button
                type="button"
                onClick={() => setMobileMenuOpen(false)}
                aria-label="Tutup menu navigasi"
                className="inline-flex h-10 w-10 items-center justify-center rounded-lg text-slate-300 hover:bg-white/10"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <nav aria-label="Menu mobile" className="flex-1 space-y-1 p-3">
              {NAV_ITEMS.map((item) => {
                const Icon = item.icon;
                const isActive = activeView === item.id;
                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => handleSelectView(item.id)}
                    className={`flex w-full min-h-[44px] items-center gap-3 rounded-lg px-3.5 py-2.5 text-sm font-medium transition-colors whitespace-nowrap ${
                      isActive
                        ? 'bg-[#15803D] text-white'
                        : 'text-slate-300 hover:bg-white/10 hover:text-white'
                    }`}
                  >
                    <Icon className="h-4 w-4 shrink-0" />
                    <span>{item.label}</span>
                  </button>
                );
              })}
            </nav>

            <div className="border-t border-white/10 px-4 py-4">
              <p className="text-xs text-slate-400">Saldo Kas Saat Ini</p>
              <p className="mt-1 text-base font-bold text-white font-mono-nums">
                {formatRupiah(summary.balance)}
              </p>
            </div>
          </aside>
        </div>
      )}

      {/* Main Content Area */}
      <div className="lg:pl-64">
        {/* Desktop Top Bar */}
        <header className="hidden lg:flex h-16 items-center justify-between gap-8 border-b border-slate-200 bg-white px-8">
          <h1 className="text-lg font-semibold text-slate-900 whitespace-nowrap shrink-0">
            {VIEW_TITLES[activeView]}
          </h1>

          <div className="flex items-center gap-3 shrink-0">
            <button
              type="button"
              onClick={() => handleSelectView('income')}
              className="inline-flex min-h-[40px] items-center gap-1.5 rounded-lg bg-[#15803D] px-4 py-2 text-sm font-semibold text-white transition-colors hover:bg-[#166534] whitespace-nowrap shrink-0"
            >
              <ArrowDownLeft className="h-4 w-4" />
              Kas Masuk
            </button>
            <button
              type="button"
              onClick={() => handleSelectView('expense')}
              className="inline-flex min-h-[40px] items-center gap-1.5 rounded-lg border border-slate-300 bg-white px-4 py-2 text-sm font-semibold text-[#0B1F3A] transition-colors hover:bg-slate-50 whitespace-nowrap shrink-0"
            >
              <ArrowUpRight className="h-4 w-4" />
              Kas Keluar
            </button>
          </div>
        </header>

        <main className="mx-auto max-w-6xl px-4 py-6 sm:px-6 lg:px-8 lg:py-8">
          {/* Mobile Section Heading */}
          <div className="mb-5 lg:hidden">
            <h1 className="text-xl font-bold text-slate-900">
              {VIEW_TITLES[activeView]}
            </h1>
          </div>

          {toastMessage && (
            <div
              role="status"
              className="mb-6 flex items-center justify-between gap-3 rounded-lg border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm font-medium text-[#15803D]"
            >
              <span>{toastMessage}</span>
              <button
                type="button"
                onClick={() => setToastMessage(null)}
                aria-label="Tutup notifikasi"
                className="rounded p-1 hover:bg-emerald-100"
              >
                <X className="h-4 w-4" />
              </button>
            </div>
          )}

          {activeView === 'dashboard' && (
            <DashboardView
              summary={summary}
              recentTransactions={recentTransactions}
              onNavigate={handleSelectView}
            />
          )}

          {activeView === 'income' && (
            <div className="mx-auto max-w-2xl rounded-xl border border-slate-200 bg-white p-6 sm:p-8">
              <div className="mb-6 border-b border-slate-100 pb-4">
                <h2 className="text-lg font-semibold text-slate-900">
                  Form Kas Masuk
                </h2>
                <p className="mt-1 text-sm text-slate-600">
                  Catat uang masuk dari penjualan tunai, online, atau sumber pemasukan lain. Saldo akan bertambah otomatis.
                </p>
              </div>
              <TransactionForm
                mode="create"
                initialType="income"
                onSubmit={handleAddTransaction}
              />
            </div>
          )}

          {activeView === 'expense' && (
            <div className="mx-auto max-w-2xl rounded-xl border border-slate-200 bg-white p-6 sm:p-8">
              <div className="mb-6 border-b border-slate-100 pb-4">
                <h2 className="text-lg font-semibold text-slate-900">
                  Form Kas Keluar
                </h2>
                <p className="mt-1 text-sm text-slate-600">
                  Catat pengeluaran untuk kulakan stok, operasional toko, atau biaya lainnya. Saldo akan berkurang otomatis.
                </p>
              </div>
              <TransactionForm
                mode="create"
                initialType="expense"
                onSubmit={handleAddTransaction}
              />
            </div>
          )}

          {activeView === 'history' && (
            <HistoryView
              transactions={transactions}
              onUpdate={handleUpdateTransaction}
              onDelete={handleDeleteTransaction}
              onNavigate={handleSelectView}
            />
          )}

          {activeView === 'report' && (
            <ReportView transactions={transactions} />
          )}
        </main>
      </div>
    </div>
  );
}
