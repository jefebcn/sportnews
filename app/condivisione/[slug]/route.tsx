import { readFile } from 'node:fs/promises';
import path from 'node:path';
import { ImageResponse } from 'next/og';
import { coloreCopertina, copertina } from '@/components/CopertinaGrafica';
import { articoli, articolo } from '@/lib/contenuti/articoli';
import { SPORT, type Sport } from '@/lib/sport';

/**
 * L'immagine di condivisione (WhatsApp, Instagram, X…) degli articoli senza foto: 1200×630,
 * la copertina dello sport (public/copertine) con sopra sport e titolo, e il logo della testata.
 * Si crea alla build, una per articolo.
 */
export const dynamic = 'force-static';
export const generateStaticParams = () => articoli().filter((a) => !a.foto).map((a) => ({ slug: a.slug }));


export async function GET(_: Request, { params }: { params: Promise<{ slug: string }> }) {
  const a = articolo((await params).slug);
  if (!a) return new Response('Non trovato', { status: 404 });
  const sport = (a.sport as Sport | undefined) ?? 'altro';
  const [titoli, testo, logo, fondo] = await Promise.all([
    readFile(path.join(process.cwd(), 'assets', 'font', 'barlow-condensed-latin-800-italic.woff')),
    readFile(path.join(process.cwd(), 'assets', 'font', 'montserrat-latin-600-normal.woff')),
    readFile(path.join(process.cwd(), 'public', 'brand', 'logo-chiaro.png')),
    readFile(path.join(process.cwd(), 'public', copertina(sport))),
  ]);
  const t = a.titolo.toUpperCase();
  const corpo = t.length <= 38 ? 88 : t.length <= 64 ? 72 : t.length <= 90 ? 60 : 52;

  return new ImageResponse(
    (
      <div style={{ width: 1200, height: 630, display: 'flex', flexDirection: 'column', backgroundColor: '#0a1430', backgroundImage: 'radial-gradient(circle at 85% 10%, #1c2b57 0%, #0a1430 62%)' }}>
        <div style={{ position: 'relative', flex: 1, display: 'flex', flexDirection: 'column', justifyContent: 'flex-end', padding: '48px 64px 40px' }}>
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={`data:image/jpeg;base64,${fondo.toString('base64')}`} width={1200} height={675} alt="" style={{ position: 'absolute', left: 0, top: -60 }} />
          <div style={{ position: 'absolute', left: 0, top: 0, width: 1200, height: 510, display: 'flex', backgroundImage: 'linear-gradient(90deg, rgba(10,20,48,0.96) 0%, rgba(10,20,48,0.82) 45%, rgba(10,20,48,0.1) 80%)' }} />
          <div style={{ position: 'absolute', left: 0, top: 0, width: 1200, height: 510, display: 'flex', backgroundImage: 'linear-gradient(0deg, rgba(10,20,48,0.9) 0%, rgba(10,20,48,0) 55%)' }} />
          <div style={{ display: 'flex', alignItems: 'center', gap: 14, fontFamily: 'Montserrat', fontSize: 24, letterSpacing: 4, color: 'rgba(255,255,255,0.9)' }}>
            <div style={{ width: 16, height: 16, borderRadius: 8, backgroundColor: coloreCopertina(sport) }} />
            {SPORT[sport].nome.toUpperCase()}
          </div>
          <div style={{ marginTop: 14, fontFamily: 'Barlow', fontSize: corpo, lineHeight: 0.95, color: 'white', display: 'block', maxWidth: 880 }}>{t}</div>
          <div style={{ position: 'absolute', left: 0, bottom: 0, width: 1200, height: 10, backgroundColor: coloreCopertina(sport) }} />
        </div>
        <div style={{ height: 120, backgroundColor: 'white', display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '0 64px' }}>
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={`data:image/png;base64,${logo.toString('base64')}`} height={78} width={242} alt="" />
          <div style={{ fontFamily: 'Montserrat', fontSize: 26, color: '#0a1430', display: 'flex' }}>titanpulse.site</div>
        </div>
      </div>
    ),
    {
      width: 1200,
      height: 630,
      fonts: [
        { name: 'Barlow', data: titoli, weight: 800, style: 'italic' },
        { name: 'Montserrat', data: testo, weight: 600, style: 'normal' },
      ],
    },
  );
}
