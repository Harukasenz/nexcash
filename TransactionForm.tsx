import React, { useState, useEffect } from 'react';
import { ArrowDownLeft, ArrowUpRight, CheckCircle2 } from 'lucide-react';
import {
  EXPENSE_CATEGORIES,
  INCOME_CATEGORIES,
  type Transaction,
  type TransactionType,
} from '../types/cashbook';
import {
  formatRupiah,
  formatThousandInput,
  getTodayDateString,
  parseRupiahInput,
} from '../utils/format';

export interface TransactionFormValues {
  type: TransactionType;
  date: string;
  amount: number;
  party: string;
  category: string;
  note: string;
}

interface TransactionFormProps {
  mode: 'create' | 'edit';
  initialType: TransactionType;
  initialData?: Transaction;
  allowTypeSwitch?: boolean;
  onSubmit: (values: TransactionFormValues) => void;
  onCancel?: () => void;
}

export function TransactionForm({
  mode,
  initialType,
  initialData,
  allowTypeSwitch = false,
  onSubmit,
  onCancel,
}: TransactionFormProps) {
  const [type, setType] = useState<TransactionType>(
    initialData ? initialData.type : initialType
  );
  const [date, setDate] = useState<string>(
    initialData ? initialData.date : getTodayDateString()
  );
  const [amountText, setAmountText] = useState<string>(
    initialData ? formatThousandInput(String(initialData.amount)) : ''
  );
  const [party, setParty] = useState<string>(
    initialData ? initialData.party : ''
  );
  const [category, setCategory] = useState<string>(
    initialData
      ? initialData.category
      : initialType === 'income'
        ? INCOME_CATEGORIES[0]
        : EXPENSE_CATEGORIES[0]
  );
  const [note, setNote] = useState<string>(initialData ? initialData.note : '');
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [justSaved, setJustSaved] = useState<string | null>(null);

  useEffect(() => {
    if (mode === 'create' && !initialData) {
      setType(initialType);
      setDate(getTodayDateString());
      setAmountText('');
      setParty('');
      setCategory(
        initialType === 'income' ? INCOME_CATEGORIES[0] : EXPENSE_CATEGORIES[0]
      );
      setNote('');
      setErrors({});
      setJustSaved(null);
    }
  }, [initialType, mode, initialData]);

  const categories =
    type === 'income' ? INCOME_CATEGORIES : EXPENSE_CATEGORIES;

  const handleTypeChange = (nextType: TransactionType) => {
    setType(nextType);
    const nextCategories =
      nextType === 'income' ? INCOME_CATEGORIES : EXPENSE_CATEGORIES;
    if (!nextCategories.includes(category)) {
      setCategory(nextCategories[0]);
    }
    setErrors((prev) => ({ ...prev, party: '' }));
  };

  const handleAmountChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const formatted = formatThousandInput(e.target.value);
    setAmountText(formatted);
    if (errors.amount) {
      setErrors((prev) => ({ ...prev, amount: '' }));
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const numericAmount = parseRupiahInput(amountText);
    const nextErrors: Record<string, string> = {};

    if (!date) {
      nextErrors.date = 'Tanggal wajib diisi.';
    }
    if (numericAmount <= 0) {
      nextErrors.amount = 'Nominal harus lebih dari Rp 0.';
    }
    if (!party.trim()) {
      nextErrors.party =
        type === 'income'
          ? 'Sumber pemasukan wajib diisi.'
          : 'Tujuan pengeluaran wajib diisi.';
    }
    if (!category) {
      nextErrors.category = 'Kategori wajib dipilih.';
    }

    if (Object.keys(nextErrors).length > 0) {
      setErrors(nextErrors);
      return;
    }

    onSubmit({
      type,
      date,
      amount: numericAmount,
      party: party.trim(),
      category,
      note: note.trim(),
    });

    if (mode === 'create') {
      const savedLabel =
        type === 'income'
          ? `Kas masuk sebesar ${formatRupiah(numericAmount)} berhasil dicatat.`
          : `Kas keluar sebesar ${formatRupiah(numericAmount)} berhasil dicatat.`;
      setJustSaved(savedLabel);
      setAmountText('');
      setParty('');
      setNote('');
      setErrors({});
    }
  };

  const isIncome = type === 'income';
  const partyLabel = isIncome ? 'Sumber Pemasukan' : 'Tujuan Pengeluaran';
  const partyPlaceholder = isIncome
    ? 'Contoh: Penjualan Harian Toko, Ibu Siti, Shopee'
    : 'Contoh: Supplier Sembako Jaya, Tagihan Listrik PLN';

  return (
    <form onSubmit={handleSubmit} noValidate className="space-y-5">
      {justSaved && mode === 'create' && (
        <div
          role="status"
          className="flex items-start gap-3 rounded-lg border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm text-[#15803D]"
        >
          <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0" />
          <span>{justSaved}</span>
        </div>
      )}

      {allowTypeSwitch && (
        <div>
          <label className="mb-2 block text-sm font-medium text-slate-700">
            Jenis Transaksi
          </label>
          <div className="grid grid-cols-2 gap-2 rounded-lg bg-slate-100 p-1">
            <button
              type="button"
              onClick={() => handleTypeChange('income')}
              className={`flex items-center justify-center gap-2 rounded-md px-3 py-2.5 text-sm font-semibold transition-colors whitespace-nowrap shrink-0 ${
                isIncome
                  ? 'bg-[#15803D] text-white shadow-xs'
                  : 'text-slate-700 hover:text-slate-900'
              }`}
            >
              <ArrowDownLeft className="h-4 w-4" />
              Kas Masuk
            </button>
            <button
              type="button"
              onClick={() => handleTypeChange('expense')}
              className={`flex items-center justify-center gap-2 rounded-md px-3 py-2.5 text-sm font-semibold transition-colors whitespace-nowrap shrink-0 ${
                !isIncome
                  ? 'bg-[#0B1F3A] text-white shadow-xs'
                  : 'text-slate-700 hover:text-slate-900'
              }`}
            >
              <ArrowUpRight className="h-4 w-4" />
              Kas Keluar
            </button>
          </div>
        </div>
      )}

      <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
        <div>
          <label
            htmlFor={`tx-date-${mode}`}
            className="mb-1.5 block text-sm font-medium text-slate-700"
          >
            Tanggal
          </label>
          <input
            id={`tx-date-${mode}`}
            type="date"
            value={date}
            onChange={(e) => {
              setDate(e.target.value);
              if (errors.date) setErrors((prev) => ({ ...prev, date: '' }));
            }}
            className={`w-full rounded-lg border bg-white px-3.5 py-2.5 text-sm text-slate-900 font-mono-nums transition-colors focus:outline-none focus:ring-2 ${
              errors.date
                ? 'border-red-500 focus:ring-red-200'
                : 'border-slate-300 focus:border-[#0B1F3A] focus:ring-[#0B1F3A]/15'
            }`}
            required
          />
          {errors.date && (
            <p className="mt-1.5 text-xs text-red-600">{errors.date}</p>
          )}
        </div>

        <div>
          <label
            htmlFor={`tx-amount-${mode}`}
            className="mb-1.5 block text-sm font-medium text-slate-700"
          >
            Nominal (Rupiah)
          </label>
          <div className="relative">
            <span className="pointer-events-none absolute inset-y-0 left-0 flex items-center pl-3.5 text-sm font-semibold text-slate-500">
              Rp
            </span>
            <input
              id={`tx-amount-${mode}`}
              type="text"
              inputMode="numeric"
              value={amountText}
              onChange={handleAmountChange}
              placeholder="0"
              className={`w-full rounded-lg border bg-white py-2.5 pr-3.5 pl-10 text-sm font-semibold text-slate-900 font-mono-nums transition-colors focus:outline-none focus:ring-2 ${
                errors.amount
                  ? 'border-red-500 focus:ring-red-200'
                  : 'border-slate-300 focus:border-[#0B1F3A] focus:ring-[#0B1F3A]/15'
              }`}
              required
            />
          </div>
          {errors.amount && (
            <p className="mt-1.5 text-xs text-red-600">{errors.amount}</p>
          )}
        </div>
      </div>

      <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
        <div>
          <label
            htmlFor={`tx-party-${mode}`}
            className="mb-1.5 block text-sm font-medium text-slate-700"
          >
            {partyLabel}
          </label>
          <input
            id={`tx-party-${mode}`}
            type="text"
            value={party}
            onChange={(e) => {
              setParty(e.target.value);
              if (errors.party) setErrors((prev) => ({ ...prev, party: '' }));
            }}
            placeholder={partyPlaceholder}
            maxLength={100}
            className={`w-full rounded-lg border bg-white px-3.5 py-2.5 text-sm text-slate-900 placeholder:text-slate-400 transition-colors focus:outline-none focus:ring-2 ${
              errors.party
                ? 'border-red-500 focus:ring-red-200'
                : 'border-slate-300 focus:border-[#0B1F3A] focus:ring-[#0B1F3A]/15'
            }`}
            required
          />
          {errors.party && (
            <p className="mt-1.5 text-xs text-red-600">{errors.party}</p>
          )}
        </div>

        <div>
          <label
            htmlFor={`tx-category-${mode}`}
            className="mb-1.5 block text-sm font-medium text-slate-700"
          >
            Kategori
          </label>
          <select
            id={`tx-category-${mode}`}
            value={category}
            onChange={(e) => {
              setCategory(e.target.value);
              if (errors.category)
                setErrors((prev) => ({ ...prev, category: '' }));
            }}
            className="w-full rounded-lg border border-slate-300 bg-white px-3.5 py-2.5 text-sm text-slate-900 transition-colors focus:border-[#0B1F3A] focus:outline-none focus:ring-2 focus:ring-[#0B1F3A]/15"
          >
            {categories.map((cat) => (
              <option key={cat} value={cat}>
                {cat}
              </option>
            ))}
          </select>
          {errors.category && (
            <p className="mt-1.5 text-xs text-red-600">{errors.category}</p>
          )}
        </div>
      </div>

      <div>
        <label
          htmlFor={`tx-note-${mode}`}
          className="mb-1.5 block text-sm font-medium text-slate-700"
        >
          Keterangan <span className="font-normal text-slate-400">(opsional)</span>
        </label>
        <textarea
          id={`tx-note-${mode}`}
          rows={3}
          value={note}
          onChange={(e) => setNote(e.target.value)}
          placeholder="Catatan tambahan transaksi, misalnya nomor nota atau rincian barang"
          maxLength={250}
          className="w-full resize-none rounded-lg border border-slate-300 bg-white px-3.5 py-2.5 text-sm text-slate-900 placeholder:text-slate-400 transition-colors focus:border-[#0B1F3A] focus:outline-none focus:ring-2 focus:ring-[#0B1F3A]/15"
        />
      </div>

      <div className="flex flex-wrap items-center justify-end gap-3 pt-2">
        {onCancel && (
          <button
            type="button"
            onClick={onCancel}
            className="min-h-[44px] rounded-lg border border-slate-300 bg-white px-5 py-2.5 text-sm font-medium text-slate-700 transition-colors hover:bg-slate-50 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#0B1F3A] whitespace-nowrap shrink-0"
          >
            Batal
          </button>
        )}
        <button
          type="submit"
          className={`min-h-[44px] rounded-lg px-6 py-2.5 text-sm font-semibold text-white transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 whitespace-nowrap shrink-0 ${
            isIncome
              ? 'bg-[#15803D] hover:bg-[#166534] focus-visible:outline-[#15803D]'
              : 'bg-[#0B1F3A] hover:bg-[#15315B] focus-visible:outline-[#0B1F3A]'
          }`}
        >
          {mode === 'edit'
            ? 'Simpan Perubahan'
            : isIncome
              ? 'Simpan Kas Masuk'
              : 'Simpan Kas Keluar'}
        </button>
      </div>
    </form>
  );
}
