import { NextResponse, type NextRequest } from 'next/server';
import { accessoAdmin } from '@/lib/admin/accesso';

/** Protegge /admin con utente e password (HTTP Basic). Senza ADMIN_PASSWORD la sezione non esiste (404). */
export function proxy(request: NextRequest) {
  const esito = accessoAdmin(request.headers.get('authorization'), process.env.ADMIN_PASSWORD, process.env.ADMIN_UTENTE || 'admin');
  if (esito === 'ok') {
    const risposta = NextResponse.next();
    risposta.headers.set('Cache-Control', 'no-store');
    risposta.headers.set('X-Robots-Tag', 'noindex, nofollow');
    return risposta;
  }
  if (esito === 'spento') return new NextResponse(null, { status: 404 });
  return new NextResponse('Accesso riservato alla redazione.', {
    status: 401,
    headers: { 'WWW-Authenticate': 'Basic realm="Titan Pulse admin", charset="UTF-8"', 'Cache-Control': 'no-store' },
  });
}

export const config = { matcher: ['/admin', '/admin/:path*'] };
