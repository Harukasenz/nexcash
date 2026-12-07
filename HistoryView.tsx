import { useMemo, useState } from 'react';
import {
  ArrowDownLeft,
  ArrowUpRight,
  Pencil,
  Search,
  Trash2,
  X,
} from 'lucide-react';
import type { ActiveView, Transaction, TransactionType } from '../types/cashbook';
import { formatRupiah, formatTanggalID } from '../utils/format';
import {
  TransactionForm,
  type TransactionFormValues,
} from './TransactionForm';

interface HistoryViewProps {
  transactions: Transaction[];
  onUpdate: (id: string, values: TransactionFormValues) => void;
  onDelete: (id: string) => void;
  onNavigate: (view: ActiveView) => void;
}

type TypeFilter = 'all' | TransactionType;

export function HistoryView({
  transactions,
  onUpdate,
  onDelete,
  onNavigate,
}: HistoryViewProps) {
  const [typeFilter, setTypeFilter] = useState<TypeFilter>('all');
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [editingTx, setEditingTx] = useState<Transaction | null>(null);
  const [deletingTx, setDeletingTx] = useState<Transaction | null>(null);

  const filteredTransactions = useMemo(() => {
    const query = searchQuery.trim().toLowerCase();
    return transactions.filter((tx) => {
      if (typeFilter !== 'all' && tx.type !== typeFilter) {
        return false;
      }
      if (!query) return true;
      return (
        tx.party.toLowerCase().includes(query) ||
        tx.category.toLowerCase().includes(query) ||
        tx.note.toLowerCase().includes(query) ||
        tx.date.includes(query)
      );
    });
  }, [transactions, typeFilter, searchQuery]);

  const handleConfirmEdit = (values: TransactionFormValues) => {
    if (!editingTx) return;
    onUpdate(editingTx.id, values);
    setEditingTx(null);
  };

  const handleConfirmDelete = () => {
    if (!deletingTx) return;
    onDelete(deletingTx.id);
    setDeletingTx(null);
  };

  return (
    <div className="space-y-6">
      {/* Filter & Pencarian */}
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div
          className="inline-flex rounded-lg bg-slate-200/70 p-1"
          role="group"
          aria-label="Filter jenis transaksi"
        >
          <button
            type="button"
            onClick={() => setTypeFilter('all')}
            className={`min-h-[38px] rounded-md px-3.5 py-1.5 text-sm font-medium transition-colors whitespace-nowrap shrink-0 ${
              typeFilter === 'all'
                ? 'bg-white text-slate-900 shadow-xs'
                : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            Semua
          </button>
          <button
            type="button"
            onClick={() => setTypeFilter('income')}
            className={`min-h-[38px] rounded-md px-3.5 py-1.5 text-sm font-medium transition-colors whitespace-nowrap shrink-0 ${
              typeFilter === 'income'
                ? 'bg-white text-[#15803D] shadow-xs'
                : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            Kas Masuk
          </button>
          <button
            type="button"
            onClick={() => setTypeFilter('expense')}
            className={`min-h-[38px] rounded-md px-3.5 py-1.5 text-sm font-medium transition-colors whitespace-nowrap shrink-0 ${
              typeFilter === 'expense'
                ? 'bg-white text-red-700 shadow-xs'
                : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            Kas Keluar
          </button>
        </div>

        <div className="relative w-full sm:max-w-xs">
          <Search className="pointer-events-none absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 text-slate-400" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Cari sumber, tujuan, kategori..."
            aria-label="Cari transaksi"
            className="w-full rounded-lg border border-slate-300 bg-white py-2.5 pr-9 pl-9 text-sm text-slate-900 placeholder:text-slate-400 focus:border-[#0B1F3A] focus:outline-none focus:ring-2 focus:ring-[#0B1F3A]/15"
          />
          {searchQuery && (
            <button
              type="button"
              onClick={() => setSearchQuery('')}
              aria-label="Hapus pencarian"
              className="absolute top-1/2 right-2 -translate-y-1/2 rounded p-1 text-slate-400 hover:text-slate-700"
            >
              <X className="h-4 w-4" />
            </button>
          )}
        </div>
      </div>

      {/* Info Jumlah Transaksi */}
      <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-slate-500">
        <span className="tabular-nums">
          Menampilkan {filteredTransactions.length} dari {transactions.length}{' '}
          transaksi
        </span>
      </div>

      {/* Tabel & Daftar Transaksi */}
      {transactions.length === 0 ? (
        <div className="rounded-xl border border-slate-200 bg-white px-6 py-12 text-center">
          <p className="text-base font-semibold text-slate-900">
            Riwayat transaksi masih kosong
          </p>
          <p className="mx-auto mt-1.5 max-w-md text-sm text-slate-600">
            Semua pemasukan dan pengeluaran yang Anda catat akan muncul di sini dan dapat diedit atau dihapus kapan saja.
          </p>
          <div className="mt-6 flex flex-wrap items-center justify-center gap-3">
            <button
              type="button"
              onClick={() => onNavigate('income')}
              className="min-h-[44px] rounded-lg bg-[#15803D] px-5 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-[#166534] whitespace-nowrap shrink-0"
            >
              Catat Kas Masuk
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
      ) : filteredTransactions.length === 0 ? (
        <div className="rounded-xl border border-slate-200 bg-white px-6 py-12 text-center">
          <p className="text-base font-semibold text-slate-900">
            Tidak ada transaksi yang cocok
          </p>
          <p className="mt-1.5 text-sm text-slate-600">
            Ubah kata kunci pencarian atau pilih filter jenis transaksi lain.
          </p>
          <button
            type="button"
            onClick={() => {
              setTypeFilter('all');
              setSearchQuery('');
            }}
            className="mt-5 min-h-[40px] rounded-lg border border-slate-300 bg-white px-4 py-2 text-sm font-medium text-slate-700 hover:bg-slate-50"
          >
            Tampilkan Semua Transaksi
          </button>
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
                  <th className="px-5 py-3.5 text-right">Aksi</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {filteredTransactions.map((tx) => {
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
                            <span
                              className="mx-1.5 text-slate-400"
                              aria-hidden="true"
                            >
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
                      <td className="px-5 py-3.5 text-right whitespace-nowrap">
                        <div className="inline-flex items-center justify-end gap-1.5">
                          <button
                            type="button"
                            onClick={() => setEditingTx(tx)}
                            className="inline-flex min-h-[36px] items-center gap-1 rounded-md border border-slate-200 bg-white px-2.5 py-1.5 text-xs font-medium text-slate-700 transition-colors hover:border-slate-300 hover:bg-slate-50"
                          >
                            <Pencil className="h-3.5 w-3.5" />
                            Edit
                          </button>
                          <button
                            type="button"
                            onClick={() => setDeletingTx(tx)}
                            className="inline-flex min-h-[36px] items-center gap-1 rounded-md border border-red-200 bg-white px-2.5 py-1.5 text-xs font-medium text-red-700 transition-colors hover:bg-red-50"
                          >
                            <Trash2 className="h-3.5 w-3.5" />
                            Hapus
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>

          {/* Mobile Card Rows */}
          <ul className="divide-y divide-slate-100 md:hidden">
            {filteredTransactions.map((tx) => {
              const isIncome = tx.type === 'income';
              return (
                <li key={tx.id} className="px-4 py-4">
                  <div className="flex items-start justify-between gap-3">
                    <div className="min-w-0">
                      <p className="font-semibold text-slate-900">{tx.party}</p>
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
                        <p className="mt-1.5 text-xs text-slate-600">
                          {tx.note}
                        </p>
                      )}
                    </div>
                    <span
                      className={`shrink-0 text-sm font-bold font-mono-nums ${
                        isIncome ? 'text-[#15803D]' : 'text-red-700'
                      }`}
                    >
                      {isIncome ? '+' : '-'}
                      {formatRupiah(tx.amount)}
                    </span>
                  </div>

                  <div className="mt-3 flex items-center justify-end gap-2">
                    <button
                      type="button"
                      onClick={() => setEditingTx(tx)}
                      className="inline-flex min-h-[40px] items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3.5 py-2 text-xs font-medium text-slate-700 hover:bg-slate-50"
                    >
                      <Pencil className="h-3.5 w-3.5" />
                      Edit
                    </button>
                    <button
                      type="button"
                      onClick={() => setDeletingTx(tx)}
                      className="inline-flex min-h-[40px] items-center gap-1.5 rounded-lg border border-red-200 bg-white px-3.5 py-2 text-xs font-medium text-red-700 hover:bg-red-50"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                      Hapus
                    </button>
                  </div>
                </li>
              );
            })}
          </ul>
        </div>
      )}

      {/* Modal Edit Transaksi */}
      {editingTx && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 p-4"
          role="dialog"
          aria-modal="true"
          aria-labelledby="modal-edit-title"
        >
          <div className="max-h-[90vh] w-full max-w-lg overflow-y-auto rounded-xl border border-slate-200 bg-white p-6 shadow-xl">
            <div className="mb-5 flex items-center justify-between gap-4 border-b border-slate-100 pb-4">
              <h3
                id="modal-edit-title"
                className="text-base font-semibold text-slate-900"
              >
                Edit Transaksi
              </h3>
              <button
                type="button"
                onClick={() => setEditingTx(null)}
                aria-label="Tutup modal edit"
                className="rounded-lg p-1.5 text-slate-400 hover:bg-slate-100 hover:text-slate-700"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <TransactionForm
              mode="edit"
              initialType={editingTx.type}
              initialData={editingTx}
              allowTypeSwitch
              onSubmit={handleConfirmEdit}
              onCancel={() => setEditingTx(null)}
            />
          </div>
        </div>
      )}

      {/* Modal Konfirmasi Hapus */}
      {deletingTx && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 p-4"
          role="dialog"
          aria-modal="true"
          aria-labelledby="modal-delete-title"
        >
          <div className="w-full max-w-md rounded-xl border border-slate-200 bg-white p-6 shadow-xl">
            <h3
              id="modal-delete-title"
              className="text-base font-semibold text-slate-900"
            >
              Hapus Transaksi Ini?
            </h3>
            <p className="mt-2 text-sm text-slate-600">
              Transaksi yang dihapus akan langsung memperbarui total saldo kas Anda.
            </p>

            <div className="mt-4 rounded-lg border border-slate-200 bg-slate-50 p-4 text-sm">
              <p className="font-semibold text-slate-900">{deletingTx.party}</p>
              <p className="mt-1 text-xs text-slate-600">
                <span>
                  {deletingTx.type === 'income' ? 'Kas Masuk' : 'Kas Keluar'}
                </span>
                <span className="mx-1.5" aria-hidden="true">
                  ·
                </span>
                <span>{deletingTx.category}</span>
                <span className="mx-1.5" aria-hidden="true">
                  ·
                </span>
                <span className="font-mono-nums">
                  {formatTanggalID(deletingTx.date)}
                </span>
              </p>
              <p
                className={`mt-2 text-base font-bold font-mono-nums ${
                  deletingTx.type === 'income'
                    ? 'text-[#15803D]'
                    : 'text-red-700'
                }`}
              >
                {formatRupiah(deletingTx.amount)}
              </p>
            </div>

            <div className="mt-6 flex items-center justify-end gap-3">
              <button
                type="button"
                onClick={() => setDeletingTx(null)}
                className="min-h-[44px] rounded-lg border border-slate-300 bg-white px-4 py-2 text-sm font-medium text-slate-700 hover:bg-slate-50"
              >
                Batal
              </button>
              <button
                type="button"
                onClick={handleConfirmDelete}
                className="min-h-[44px] rounded-lg bg-red-600 px-5 py-2 text-sm font-semibold text-white hover:bg-red-700"
              >
                Ya, Hapus
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
