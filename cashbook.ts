export type TransactionType = 'income' | 'expense';

export type ActiveView =
  | 'dashboard'
  | 'income'
  | 'expense'
  | 'history'
  | 'report';

export interface Transaction {
  id: string;
  type: TransactionType;
  date: string; // YYYY-MM-DD
  amount: number; // Nominal dalam Rupiah (bilangan bulat > 0)
  party: string; // Sumber pemasukan atau tujuan pengeluaran
  category: string;
  note: string; // Keterangan
  createdAt: string;
  updatedAt?: string;
}

export interface CashSummary {
  totalIncome: number;
  totalExpense: number;
  balance: number;
  incomeCount: number;
  expenseCount: number;
  totalCount: number;
}

export const INCOME_CATEGORIES: readonly string[] = [
  'Penjualan Tunai',
  'Penjualan Online',
  'Pelunasan Piutang',
  'Tambahan Modal',
  'Pemasukan Lainnya',
];

export const EXPENSE_CATEGORIES: readonly string[] = [
  'Kulakan / Beli Stok',
  'Operasional Toko',
  'Ongkos Kirim & Kemasan',
  'Gaji / Upah Karyawan',
  'Sewa Tempat',
  'Pengeluaran Lainnya',
];
