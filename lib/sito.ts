export const SITO = {
  nome: 'Titan Pulse',
  motto: 'Il battito dello sport del Titano',
  editore: 'Mediterranean Digital LTD',
  direttore: 'Alex Conti',
  vicedirettore: 'Andrea Forcellini',
  /** l'email della redazione: segnalazioni, rettifiche e privacy (Alex, 08/12; quando sarà pronta redazione@titanpulse.site si cambia qui) */
  email: 'redazione.titanpulse@gmail.com',
  sede: 'Cerasolo (Rimini), Italia',
  descrizione: 'Notizie, risultati, classifiche e rubriche dello sport di San Marino: campionato del Titano, futsal e altri sport.',
  url: (
    process.env.NEXT_PUBLIC_SITE_URL ||
    (process.env.VERCEL_PROJECT_PRODUCTION_URL ? `https://${process.env.VERCEL_PROJECT_PRODUCTION_URL}` : 'http://localhost:3000')
  ).replace(/\/$/, ''),
};
