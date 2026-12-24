'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';

interface AppShellProps {
  children: React.ReactNode;
  accountCount?: number;
  mobileTitle?: string;
  mobileAction?: React.ReactNode;
}

const NAV_ITEMS = [
  { href: '/', label: 'Dashboard', icon: 'space_dashboard' },
  { href: '/trades', label: 'Log Transaksi', icon: 'receipt_long' },
  { href: '/calendar', label: 'Kalender PnL', icon: 'calendar_month' },
  { href: '/accounts', label: 'Akun Prop Firm', icon: 'account_balance_wallet', showCount: true },
  { href: '/analytics', label: 'Evaluasi & Setup', icon: 'psychology' },
];

export default function AppShell({
  children,
  accountCount = 3,
  mobileTitle = 'JurnalProp',
  mobileAction,
}: AppShellProps) {
  const pathname = usePathname();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  function isActive(href: string) {
    if (href === '/') return pathname === '/';
    return pathname === href || pathname.startsWith(`${href}/`);
  }

  return (
    <div className="min-h-screen flex flex-col lg:flex-row bg-dark-surface text-dark-on-surface">
      {/* Persistent Sidebar (Desktop) */}
      <aside className="hidden lg:flex lg:w-60 shrink-0 min-h-screen sticky top-0 h-screen bg-dark-surface-container-low flex-col justify-between p-6 border-r border-dark-surface-container-high">
        <div className="flex flex-col gap-8">
          {/* Brand Mark */}
          <Link href="/" className="flex items-center gap-3 group">
            <div className="w-9 h-9 rounded bg-dark-primary text-dark-on-primary flex items-center justify-center shrink-0">
              <span className="material-symbols-outlined text-title-lg" aria-hidden="true">
                candlestick_chart
              </span>
            </div>
            <div>
              <p className="font-headline text-title-md text-dark-on-surface group-hover:text-dark-primary transition-colors">
                JurnalProp
              </p>
              <p className="font-body text-body-sm text-dark-on-surface-variant">
                Prop Firm Ledger
              </p>
            </div>
          </Link>

          {/* Primary Navigation */}
          <nav aria-label="Navigasi utama" className="flex flex-col gap-1.5">
            {NAV_ITEMS.map((item) => {
              const active = isActive(item.href);
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  aria-current={active ? 'page' : undefined}
                  className={`flex items-center justify-between gap-3 px-3 py-2.5 rounded font-label text-label-lg transition-colors duration-state-change ${
                    active
                      ? 'bg-dark-surface-container-lowest text-dark-on-surface'
                      : 'text-dark-on-surface-variant hover:bg-dark-surface-container hover:text-dark-on-surface'
                  }`}
                >
                  <span className="flex items-center gap-3">
                    <span
                      className={`material-symbols-outlined text-title-lg ${
                        active ? 'text-dark-primary' : ''
                      }`}
                      aria-hidden="true"
                    >
                      {item.icon}
                    </span>
                    <span>{item.label}</span>
                  </span>
                  {item.showCount && (
                    <span
                      role="status"
                      className="inline-flex items-center justify-center min-w-6 h-6 px-1.5 rounded-full bg-dark-surface-container-high text-dark-on-surface font-mono text-label-sm tabular-nums"
                    >
                      {accountCount}
                    </span>
                  )}
                </Link>
              );
            })}
          </nav>
        </div>

        {/* Trader Profile / Session Footer */}
        <div className="pt-4 border-t border-dark-surface-container-high flex items-center gap-3">
          <div className="w-9 h-9 rounded-full bg-dark-secondary-container text-dark-on-secondary-container flex items-center justify-center font-label text-label-md shrink-0">
            RP
          </div>
          <div className="min-w-0">
            <p className="font-label text-label-md text-dark-on-surface truncate">
              Raka Pratama
            </p>
            <div className="flex items-center gap-1.5">
              <span
                role="status"
                aria-label="Sesi aktif"
                className="inline-block w-2 h-2 rounded-full bg-dark-primary shrink-0"
              />
              <span className="font-body text-body-sm text-dark-on-surface-variant truncate">
                Sesi London Aktif
              </span>
            </div>
          </div>
        </div>
      </aside>

      {/* Mobile Header */}
      <header className="lg:hidden sticky top-0 z-30 flex items-center justify-between px-4 py-3 bg-dark-surface-container-low border-b border-dark-surface-container-high">
        <div className="flex items-center gap-2.5">
          <button
            type="button"
            onClick={() => setMobileMenuOpen((v) => !v)}
            aria-label="Buka menu navigasi"
            className="w-9 h-9 rounded bg-dark-surface-container flex items-center justify-center text-dark-on-surface"
          >
            <span className="material-symbols-outlined text-title-lg" aria-hidden="true">
              {mobileMenuOpen ? 'close' : 'menu'}
            </span>
          </button>
          <div className="flex items-center gap-2">
            <div className="w-7 h-7 rounded bg-dark-primary text-dark-on-primary flex items-center justify-center">
              <span className="material-symbols-outlined text-title-md" aria-hidden="true">
                candlestick_chart
              </span>
            </div>
            <span className="font-headline text-title-md text-dark-on-surface">
              {mobileTitle}
            </span>
          </div>
        </div>

        {mobileAction || (
          <Link
            href="/trades/new"
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded bg-dark-primary text-dark-on-primary font-label text-label-md"
          >
            <span className="material-symbols-outlined text-title-md" aria-hidden="true">
              add
            </span>
            <span>Catat</span>
          </Link>
        )}
      </header>

      {/* Mobile Drawer Navigation */}
      {mobileMenuOpen && (
        <div
          className="lg:hidden fixed inset-0 z-40 bg-dark-surface-container-lowest/80"
          onClick={() => setMobileMenuOpen(false)}
        >
          <nav
            aria-label="Navigasi mobile"
            className="w-64 h-full bg-dark-surface-container-low p-6 border-r border-dark-surface-container-high flex flex-col gap-6"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between">
              <span className="font-headline text-title-md text-dark-on-surface">
                JurnalProp
              </span>
              <button
                type="button"
                onClick={() => setMobileMenuOpen(false)}
                className="w-8 h-8 rounded bg-dark-surface-container flex items-center justify-center text-dark-on-surface-variant"
              >
                <span className="material-symbols-outlined" aria-hidden="true">
                  close
                </span>
              </button>
            </div>
            <div className="flex flex-col gap-1.5">
              {NAV_ITEMS.map((item) => {
                const active = isActive(item.href);
                return (
                  <Link
                    key={item.href}
                    href={item.href}
                    onClick={() => setMobileMenuOpen(false)}
                    className={`flex items-center justify-between gap-3 px-3 py-2.5 rounded font-label text-label-lg ${
                      active
                        ? 'bg-dark-surface-container-lowest text-dark-on-surface'
                        : 'text-dark-on-surface-variant hover:bg-dark-surface-container'
                    }`}
                  >
                    <span className="flex items-center gap-3">
                      <span
                        className={`material-symbols-outlined text-title-lg ${
                          active ? 'text-dark-primary' : ''
                        }`}
                        aria-hidden="true"
                      >
                        {item.icon}
                      </span>
                      <span>{item.label}</span>
                    </span>
                    {item.showCount && (
                      <span className="inline-flex items-center justify-center min-w-6 h-6 px-1.5 rounded-full bg-dark-surface-container-high text-dark-on-surface font-mono text-label-sm">
                        {accountCount}
                      </span>
                    )}
                  </Link>
                );
              })}
            </div>
          </nav>
        </div>
      )}

      {/* Main Workspace */}
      <main className="flex-1 min-w-0 px-gutter-md py-gutter-lg lg:px-gutter-xl lg:py-gutter-xl max-w-[1440px]">
        {children}
      </main>
    </div>
  );
}
