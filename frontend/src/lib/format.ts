export function formatUsd(amount: number, showSign = false): string {
  const num = Number(amount) || 0;
  const abs = Math.abs(num).toLocaleString('en-US', {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  });
  if (num < 0) return `-$${abs}`;
  if (showSign && num > 0) return `+$${abs}`;
  return `$${abs}`;
}

export function formatUsdCompact(amount: number, showSign = false): string {
  const num = Number(amount) || 0;
  const abs = Math.abs(num).toLocaleString('en-US', {
    minimumFractionDigits: 0,
    maximumFractionDigits: Math.abs(num) % 1 !== 0 ? 2 : 0,
  });
  if (num < 0) return `-$${abs}`;
  if (showSign && num > 0) return `+$${abs}`;
  return `$${abs}`;
}

export function formatPercent(val: number, showSign = false): string {
  const num = Number(val) || 0;
  const fixed = Math.abs(num).toFixed(2);
  if (num < 0) return `-${fixed}%`;
  if (showSign && num > 0) return `+${fixed}%`;
  return `${fixed}%`;
}

export function formatRR(rr: number): string {
  const num = Number(rr) || 0;
  if (num < 0) return `${num.toFixed(1)} R`;
  if (num === 0) return 'BE';
  return `1 : ${num.toFixed(1)}`;
}

export function formatPrice(price: number, pair = ''): string {
  const num = Number(price) || 0;
  const upper = pair.toUpperCase();
  if (upper.includes('EUR') || upper.includes('GBP') || upper.includes('AUD')) {
    return num.toLocaleString('en-US', { minimumFractionDigits: 4, maximumFractionDigits: 5 });
  }
  if (upper.includes('JPY')) {
    return num.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 3 });
  }
  return num.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
}

const MONTHS_ID_SHORT = ['Jan', 'Feb', 'Mar', 'Apr', 'Mei', 'Jun', 'Jul', 'Agu', 'Sep', 'Okt', 'Nov', 'Des'];
const MONTHS_ID_FULL = [
  'Januari', 'Februari', 'Maret', 'April', 'Mei', 'Juni',
  'Juli', 'Agustus', 'September', 'Oktober', 'November', 'Desember',
];

export function formatMonthYear(year: number, month: number): string {
  return `${MONTHS_ID_FULL[month - 1] || ''} ${year}`;
}

export function formatShortDate(isoDate: string): string {
  if (!isoDate) return '-';
  const d = new Date(isoDate.length === 10 ? `${isoDate}T12:00:00Z` : isoDate);
  const wib = new Date(d.getTime() + (isoDate.length === 10 ? 0 : 7 * 3600 * 1000));
  const day = String(wib.getUTCDate()).padStart(2, '0');
  const mon = MONTHS_ID_SHORT[wib.getUTCMonth()];
  return `${day} ${mon}`;
}

export function formatTradeDateTime(isoString: string): string {
  if (!isoString) return '-';
  const d = new Date(isoString);
  const wib = new Date(d.getTime() + 7 * 3600 * 1000);
  const day = String(wib.getUTCDate()).padStart(2, '0');
  const mon = MONTHS_ID_SHORT[wib.getUTCMonth()];
  const hh = String(wib.getUTCHours()).padStart(2, '0');
  const mm = String(wib.getUTCMinutes()).padStart(2, '0');
  return `${day} ${mon}, ${hh}:${mm}`;
}

export function formatFullDateTimeRange(entryIso: string, exitIso: string | null): string {
  if (!entryIso) return '-';
  const d = new Date(entryIso);
  const wib = new Date(d.getTime() + 7 * 3600 * 1000);
  const day = String(wib.getUTCDate()).padStart(2, '0');
  const mon = MONTHS_ID_SHORT[wib.getUTCMonth()];
  const year = wib.getUTCFullYear();
  const hh = String(wib.getUTCHours()).padStart(2, '0');
  const mm = String(wib.getUTCMinutes()).padStart(2, '0');

  if (!exitIso) return `${day} ${mon} ${year}, ${hh}:${mm} WIB (Berjalan)`;
  const de = new Date(exitIso);
  const wibe = new Date(de.getTime() + 7 * 3600 * 1000);
  const ehh = String(wibe.getUTCHours()).padStart(2, '0');
  const emm = String(wibe.getUTCMinutes()).padStart(2, '0');
  return `${day} ${mon} ${year}, ${hh}:${mm} – ${ehh}:${emm} WIB`;
}

export function formatDuration(entryIso: string, exitIso: string | null): string {
  if (!entryIso || !exitIso) return 'Berjalan';
  const mins = Math.max(
    1,
    Math.round((new Date(exitIso).getTime() - new Date(entryIso).getTime()) / 60000)
  );
  return formatMinutes(mins);
}

export function formatMinutes(mins: number): string {
  if (!mins || mins <= 0) return '-';
  const h = Math.floor(mins / 60);
  const m = mins % 60;
  if (h === 0) return `${m}m`;
  if (m === 0) return `${h}j`;
  return `${h}j ${m}m`;
}

/** Mengembalikan tanggal & jam saat ini dalam format `YYYY-MM-DDTHH:mm` (WIB / zona lokal). */
export function getCurrentDateTimeLocal(): string {
  const now = new Date();
  const y = now.getFullYear();
  const m = String(now.getMonth() + 1).padStart(2, '0');
  const d = String(now.getDate()).padStart(2, '0');
  const hh = String(now.getHours()).padStart(2, '0');
  const mm = String(now.getMinutes()).padStart(2, '0');
  return `${y}-${m}-${d}T${hh}:${mm}`;
}

/** Mengubah ISO string ke `YYYY-MM-DDTHH:mm` zona waktu lokal agar cocok dengan `<input type="datetime-local">`. */
export function toDateTimeLocal(isoString: string | null | undefined): string {
  if (!isoString) return getCurrentDateTimeLocal();
  const date = new Date(isoString);
  if (Number.isNaN(date.getTime())) return getCurrentDateTimeLocal();
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, '0');
  const d = String(date.getDate()).padStart(2, '0');
  const hh = String(date.getHours()).padStart(2, '0');
  const mm = String(date.getMinutes()).padStart(2, '0');
  return `${y}-${m}-${d}T${hh}:${mm}`;
}
