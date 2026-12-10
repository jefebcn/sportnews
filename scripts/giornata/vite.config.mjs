// Per lanciare scripts/giornata/dati.ts con vite-node: «@» è la radice del repo, «server-only» un modulo vuoto
// (fuori da Next non serve: lo script gira solo sul computer di chi lo lancia).
import path from 'node:path';
const qui = path.dirname(new URL(import.meta.url).pathname);
export default { resolve: { alias: { '@': path.resolve(qui, '../..'), 'server-only': path.join(qui, 'vuoto.mjs') } } };
