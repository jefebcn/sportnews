import type { Metadata, Viewport } from 'next';
import { Barlow_Condensed, Montserrat } from 'next/font/google';
import Script from 'next/script';
import { AvvisoCookie } from '@/components/AvvisoCookie';
import { Intestazione } from '@/components/Intestazione';
import { PiePagina } from '@/components/PiePagina';
import { SITO } from '@/lib/sito';
import './globals.css';

const barlow = Barlow_Condensed({ subsets: ['latin'], weight: ['800', '900'], style: ['italic'], variable: '--font-barlow', display: 'swap' });
const montserrat = Montserrat({ subsets: ['latin'], weight: ['400', '500', '600', '700'], variable: '--font-montserrat', display: 'swap' });

export const metadata: Metadata = {
  metadataBase: new URL(SITO.url),
  title: { default: `${SITO.nome} – ${SITO.motto}`, template: `%s – ${SITO.nome}` },
  description: SITO.descrizione,
  openGraph: { siteName: SITO.nome, locale: 'it_IT', type: 'website' },
  alternates: { canonical: '/' },
};

export const viewport: Viewport = { themeColor: '#0A1430', width: 'device-width', initialScale: 1 };

export default function Layout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="it" className={`${barlow.variable} ${montserrat.variable}`}>
      <body className="flex min-h-screen flex-col">
        <a href="#contenuto" className="sr-only focus:not-sr-only focus:absolute focus:left-2 focus:top-2 focus:z-50 focus:rounded focus:bg-white focus:px-3 focus:py-2">
          Vai al contenuto
        </a>
        <Intestazione />
        <main id="contenuto" className="flex-1">
          {children}
        </main>
        <PiePagina />
        <AvvisoCookie />
        {/* Vercel Web Analytics: conta visite e pagine viste, senza cookie e senza dati che identificano chi legge */}
        <Script id="va" strategy="afterInteractive">{'window.va = window.va || function () { (window.vaq = window.vaq || []).push(arguments); };'}</Script>
        <Script src="/_vercel/insights/script.js" strategy="afterInteractive" />
      </body>
    </html>
  );
}
