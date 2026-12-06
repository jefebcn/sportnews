/**
 * Accesso alla sezione /admin. La password sta solo nella variabile d'ambiente ADMIN_PASSWORD
 * (Vercel → Settings → Environment Variables), mai nel repo. Senza la variabile la sezione è spenta.
 */
export type EsitoAccesso = 'spento' | 'ok' | 'negato';

/** confronto a tempo costante, per non far indovinare la password un carattere alla volta */
function uguali(a: string, b: string): boolean {
  let diverso = a.length ^ b.length;
  const n = Math.max(a.length, b.length);
  for (let i = 0; i < n; i++) diverso |= (a.charCodeAt(i) || 0) ^ (b.charCodeAt(i) || 0);
  return diverso === 0;
}

/**
 * Controlla l'intestazione Authorization (HTTP Basic).
 * Utente: ADMIN_UTENTE, se c'è; altrimenti «admin».
 */
export function accessoAdmin(authorization: string | null, password: string | undefined, utente = 'admin'): EsitoAccesso {
  if (!password) return 'spento';
  if (!authorization?.startsWith('Basic ')) return 'negato';
  let credenziali: string;
  try {
    credenziali = new TextDecoder().decode(Uint8Array.from(atob(authorization.slice(6).trim()), (c) => c.charCodeAt(0)));
  } catch {
    return 'negato';
  }
  const due = credenziali.indexOf(':');
  if (due < 0) return 'negato';
  const okUtente = uguali(credenziali.slice(0, due), utente);
  const okPassword = uguali(credenziali.slice(due + 1), password);
  return okUtente && okPassword ? 'ok' : 'negato';
}
