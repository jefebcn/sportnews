export const SITO = {
  nome: 'Titan Pulse',
  motto: 'Il battito dello sport del Titano',
  descrizione: 'Notizie, risultati, classifiche e rubriche dello sport di San Marino: campionato del Titano, futsal e altri sport.',
  url: (
    process.env.NEXT_PUBLIC_SITE_URL ||
    (process.env.VERCEL_PROJECT_PRODUCTION_URL ? `https://${process.env.VERCEL_PROJECT_PRODUCTION_URL}` : 'http://localhost:3000')
  ).replace(/\/$/, ''),
};
