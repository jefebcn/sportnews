/**
 * Legge le costanti esportate da un file JavaScript generato (es. src/calendario-dati.js
 * di FantaTitano) senza eseguirlo: si analizza il testo e si accettano soltanto valori
 * letterali (numeri, testi, null, true/false, elenchi, oggetti). Qualunque altra cosa
 * (funzioni, chiamate, variabili) viene ignorata per quella costante.
 *
 * Così un file cambiato a monte non può far girare codice sul sito.
 */
import { parse } from 'acorn';

type Nodo = { type: string; [k: string]: unknown };

class NonLetterale extends Error {}

function valore(n: Nodo): unknown {
  switch (n.type) {
    case 'Literal': {
      const v = n.value;
      if (v instanceof RegExp || typeof v === 'bigint') throw new NonLetterale();
      return v;
    }
    case 'ArrayExpression':
      return (n.elements as (Nodo | null)[]).map((e) => {
        if (!e || e.type === 'SpreadElement') throw new NonLetterale();
        return valore(e);
      });
    case 'ObjectExpression': {
      const o: Record<string, unknown> = {};
      for (const p of n.properties as Nodo[]) {
        if (p.type !== 'Property' || p.computed || p.kind !== 'init' || p.method) throw new NonLetterale();
        const k = p.key as Nodo;
        const chiave = k.type === 'Identifier' ? (k.name as string) : k.type === 'Literal' ? String(k.value) : null;
        if (chiave === null || chiave === '__proto__') throw new NonLetterale();
        o[chiave] = valore(p.value as Nodo);
      }
      return o;
    }
    case 'UnaryExpression': {
      const arg = n.argument as Nodo;
      if (n.operator === '-' && arg.type === 'Literal' && typeof arg.value === 'number') return -arg.value;
      throw new NonLetterale();
    }
    case 'TemplateLiteral': {
      if ((n.expressions as unknown[]).length) throw new NonLetterale();
      return ((n.quasis as { value: { cooked: string } }[])[0]?.value.cooked) ?? '';
    }
    default:
      throw new NonLetterale();
  }
}

/** Tutte le `export const NOME = <letterale>` del file. Le costanti non letterali si saltano. */
export function esportazioniLetterali(sorgente: string): Record<string, unknown> {
  const ast = parse(sorgente, { ecmaVersion: 'latest', sourceType: 'module' }) as unknown as { body: Nodo[] };
  const out: Record<string, unknown> = {};
  for (const st of ast.body) {
    if (st.type !== 'ExportNamedDeclaration') continue;
    const decl = st.declaration as Nodo | null;
    if (!decl || decl.type !== 'VariableDeclaration' || decl.kind !== 'const') continue;
    for (const d of decl.declarations as Nodo[]) {
      const id = d.id as Nodo;
      if (id.type !== 'Identifier' || !d.init) continue;
      try {
        out[id.name as string] = valore(d.init as Nodo);
      } catch (e) {
        if (!(e instanceof NonLetterale)) throw e;
      }
    }
  }
  return out;
}
