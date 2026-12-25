import type {
  AnalyticsResponse,
  CalendarResponse,
  DashboardSummary,
  PropAccount,
  Trade,
} from './types';

export const API_BASE_URL = (
  process.env.NEXT_PUBLIC_API_URL || 'http://localhost:5000'
).replace(/\/$/, '');

async function request<T>(path: string, init?: RequestInit): Promise<T> {
  const res = await fetch(`${API_BASE_URL}${path}`, {
    ...init,
    headers: {
      'Content-Type': 'application/json',
      ...(init?.headers || {}),
    },
    cache: 'no-store',
  });

  if (!res.ok) {
    let message = `Permintaan gagal (${res.status})`;
    try {
      const data = await res.json();
      if (data?.error) message = data.error;
    } catch {
      // ignore json parse error
    }
    throw new Error(message);
  }
  return res.json() as Promise<T>;
}

export const api = {
  getDashboard(phase: 'all' | 'challenge' | 'funded' = 'all') {
    return request<DashboardSummary>(`/api/dashboard?phase=${phase}`);
  },
  getAccounts() {
    return request<{ accounts: PropAccount[]; data_source?: string }>('/api/accounts');
  },
  getAccount(idOrSlug: string) {
    return request<{ account: PropAccount; trades: Trade[]; data_source?: string }>(
      `/api/accounts/${encodeURIComponent(idOrSlug)}`
    );
  },
  createAccount(payload: Record<string, unknown>) {
    return request<{ account: PropAccount }>('/api/accounts', {
      method: 'POST',
      body: JSON.stringify(payload),
    });
  },
  updateAccount(idOrSlug: string, payload: Record<string, unknown>) {
    return request<{ account: PropAccount }>(
      `/api/accounts/${encodeURIComponent(idOrSlug)}`,
      {
        method: 'PATCH',
        body: JSON.stringify(payload),
      }
    );
  },
  deleteAccount(idOrSlug: string) {
    return request<{ deleted: boolean; id: string; name: string }>(
      `/api/accounts/${encodeURIComponent(idOrSlug)}`,
      {
        method: 'DELETE',
      }
    );
  },
  getTrades(params?: Record<string, string | undefined>) {
    const qs = new URLSearchParams();
    if (params) {
      for (const [k, v] of Object.entries(params)) {
        if (v) qs.set(k, v);
      }
    }
    const suffix = qs.toString() ? `?${qs.toString()}` : '';
    return request<{ trades: Trade[]; total: number; data_source?: string }>(
      `/api/trades${suffix}`
    );
  },
  getTrade(id: string) {
    return request<{ trade: Trade; data_source?: string }>(
      `/api/trades/${encodeURIComponent(id)}`
    );
  },
  createTrade(payload: Record<string, unknown>) {
    return request<{ trade: Trade }>('/api/trades', {
      method: 'POST',
      body: JSON.stringify(payload),
    });
  },
  updateTrade(id: string, payload: Record<string, unknown>) {
    return request<{ trade: Trade }>(`/api/trades/${encodeURIComponent(id)}`, {
      method: 'PATCH',
      body: JSON.stringify(payload),
    });
  },
  deleteTrade(id: string) {
    return request<{ deleted: boolean }>(`/api/trades/${encodeURIComponent(id)}`, {
      method: 'DELETE',
    });
  },
  getExportCsvUrl(params?: Record<string, string | undefined>) {
    const qs = new URLSearchParams();
    if (params) {
      for (const [k, v] of Object.entries(params)) {
        if (v) qs.set(k, v);
      }
    }
    const suffix = qs.toString() ? `?${qs.toString()}` : '';
    return `${API_BASE_URL}/api/trades/export/csv${suffix}`;
  },
  getCalendar(year: number, month: number, account = 'all') {
    return request<CalendarResponse>(
      `/api/calendar?year=${year}&month=${month}&account=${encodeURIComponent(account)}`
    );
  },
  getAnalytics(account = 'all') {
    return request<AnalyticsResponse>(
      `/api/analytics?account=${encodeURIComponent(account)}`
    );
  },
  getUploadStatus() {
    return request<{
      configured: boolean;
      provider: string;
      max_file_size_mb: number;
      folder: string;
    }>('/api/uploads/status');
  },
  async uploadImage(file: File) {
    const formData = new FormData();
    formData.append('file', file);
    const res = await fetch(`${API_BASE_URL}/api/uploads/image`, {
      method: 'POST',
      body: formData,
    });
    if (!res.ok) {
      let message = `Gagal mengunggah gambar (${res.status})`;
      try {
        const data = await res.json();
        if (data?.error) message = data.error;
      } catch {
        // ignore json parse error
      }
      throw new Error(message);
    }
    return res.json() as Promise<{
      url: string;
      public_id: string;
      width: number;
      height: number;
      format: string;
      bytes: number;
    }>;
  },
};
