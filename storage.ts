import type { CashSummary, Transaction } from '../types/cashbook';

const STORAGE_KEY = 'nexcash_transactions_v1';

function isValidTransaction(item: unknown): item is Transaction {
  if (!item || typeof item !== 'object') return false;
  const record = item as Record<string, unknown>;
  return (
    typeof record.id === 'string' &&
    (record.type === 'income' || record.type === 'expense') &&
    typeof record.date === 'string' &&
    typeof record.amount === 'number' &&
    Number.isFinite(record.amount) &&
    record.amount > 0 &&
    typeof record.party === 'string' &&
    typeof record.category === 'string' &&
    typeof record.note === 'string' &&
    typeof record.createdAt === 'string'
  );
}

export function loadTransactions(): Transaction[] {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return [];
    const parsed: unknown = JSON.parse(raw);
    if (!Array.isArray(parsed)) return [];
    return sortTransactions(parsed.filter(isValidTransaction));
  } catch {
    return [];
  }
}

export function saveTransactions(transactions: Transaction[]): boolean {
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(transactions));
    return true;
  } catch {
    return false;
  }
}

export function sortTransactions(transactions: Transaction[]): Transaction[] {
  return [...transactions].sort((a, b) => {
    if (a.date !== b.date) {
      return b.date.localeCompare(a.date);
    }
    return b.createdAt.localeCompare(a.createdAt);
  });
}

export function calculateCashSummary(transactions: Transaction[]): CashSummary {
  let totalIncome = 0;
  let totalExpense = 0;
  let incomeCount = 0;
  let expenseCount = 0;

  for (const tx of transactions) {
    if (tx.type === 'income') {
      totalIncome += tx.amount;
      incomeCount += 1;
    } else {
      totalExpense += tx.amount;
      expenseCount += 1;
    }
  }

  return {
    totalIncome,
    totalExpense,
    balance: totalIncome - totalExpense,
    incomeCount,
    expenseCount,
    totalCount: transactions.length,
  };
}

export function generateTransactionId(): string {
  if (typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function') {
    return crypto.randomUUID();
  }
  return `tx_${Date.now()}_${Math.random().toString(36).slice(2, 9)}`;
}
