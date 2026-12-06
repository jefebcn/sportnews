/** Date e ore all'italiana, sempre sul fuso di San Marino. */
const TZ = 'Europe/Rome';

export const dataLunga = (d: Date | string) =>
  new Intl.DateTimeFormat('it-IT', { timeZone: TZ, weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' }).format(new Date(d));

export const dataBreve = (d: Date | string) =>
  new Intl.DateTimeFormat('it-IT', { timeZone: TZ, day: 'numeric', month: 'long' }).format(new Date(d));

export const giornoEOra = (d: Date | string) =>
  new Intl.DateTimeFormat('it-IT', { timeZone: TZ, weekday: 'short', day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit' }).format(new Date(d));

export const ora = (d: Date | string) =>
  new Intl.DateTimeFormat('it-IT', { timeZone: TZ, hour: '2-digit', minute: '2-digit' }).format(new Date(d));

export const dataIso = (d: Date) => d.toISOString();
