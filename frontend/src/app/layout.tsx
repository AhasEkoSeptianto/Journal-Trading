import type { Metadata } from 'next';
import './globals.css';

export const metadata: Metadata = {
  title: 'JurnalProp — Prop Firm Trading Journal',
  description:
    'Pantau ekuitas gabungan, progres target profit, sisa drawdown harian, kalender PnL, dan evaluasi setup seluruh akun prop firm Anda.',
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="id" className="dark">
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link
          rel="preconnect"
          href="https://fonts.gstatic.com"
          crossOrigin="anonymous"
        />
        <link
          href="https://fonts.googleapis.com/css2?family=Plus+Jakarta+Sans:wght@500;600;700&display=swap"
          rel="stylesheet"
        />
        <link
          href="https://fonts.googleapis.com/css2?family=Lato:wght@400;700&display=swap"
          rel="stylesheet"
        />
        <link
          href="https://fonts.googleapis.com/css2?family=Red+Hat+Mono:wght@500;600&display=swap"
          rel="stylesheet"
        />
        <link
          href="https://fonts.googleapis.com/css2?family=Material+Symbols+Outlined:wght,FILL@100..700,0..1&display=block"
          rel="stylesheet"
        />
      </head>
      <body className="bg-dark-surface text-dark-on-surface font-body antialiased selection:bg-dark-primary/30 selection:text-dark-on-surface">
        {children}
      </body>
    </html>
  );
}
