const rupiahFormatter = new Intl.NumberFormat('id-ID', {
  maximumFractionDigits: 0,
});

export function formatRupiah(amount: number): string {
  const safeValue = Number.isFinite(amount) ? Math.round(amount) : 0;
  if (safeValue < 0) {
    return `-Rp ${rupiahFormatter.format(Math.abs(safeValue))}`;
  }
  return `Rp ${rupiahFormatter.format(safeValue)}`;
}

export function formatThousandInput(rawDigits: string): string {
  const cleaned = rawDigits.replace(/\D/g, '');
  if (!cleaned) return '';
  const num = Number.parseInt(cleaned, 10);
  if (!Number.isFinite(num) || num <= 0) return '';
  return rupiahFormatter.format(num);
}

export function parseRupiahInput(formatted: string): number {
  const cleaned = formatted.replace(/\D/g, '');
  if (!cleaned) return 0;
  const parsed = Number.parseInt(cleaned, 10);
  return Number.isFinite(parsed) ? parsed : 0;
}

export function getTodayDateString(): string {
  const now = new Date();
  const year = now.getFullYear();
  const month = String(now.getMonth() + 1).padStart(2, '0');
  const day = String(now.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}

export function getCurrentMonthString(): string {
  return getTodayDateString().slice(0, 7);
}

const MONTH_NAMES_ID = [
  'Januari',
  'Februari',
  'Maret',
  'April',
  'Mei',
  'Juni',
  'Juli',
  'Agustus',
  'September',
  'Oktober',
  'November',
  'Desember',
];

const SHORT_MONTH_NAMES_ID = [
  'Jan',
  'Feb',
  'Mar',
  'Apr',
  'Mei',
  'Jun',
  'Jul',
  'Agu',
  'Sep',
  'Okt',
  'Nov',
  'Des',
];

export function formatTanggalID(dateStr: string, shortMonth = false): string {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(dateStr)) {
    return dateStr;
  }
  const [year, monthStr, dayStr] = dateStr.split('-');
  const monthIndex = Number.parseInt(monthStr, 10) - 1;
  const day = Number.parseInt(dayStr, 10);
  const monthList = shortMonth ? SHORT_MONTH_NAMES_ID : MONTH_NAMES_ID;
  const monthName = monthList[monthIndex] ?? monthStr;
  return `${day} ${monthName} ${year}`;
}

export function formatBulanID(monthStr: string): string {
  if (!/^\d{4}-\d{2}$/.test(monthStr)) {
    return monthStr;
  }
  const [year, m] = monthStr.split('-');
  const monthIndex = Number.parseInt(m, 10) - 1;
  const monthName = MONTH_NAMES_ID[monthIndex] ?? m;
  return `${monthName} ${year}`;
}
