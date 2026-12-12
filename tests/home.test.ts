import fs from 'node:fs';
import matter from 'gray-matter';
import { describe, expect, it } from 'vitest';
import { schemaArticolo } from '@/lib/contenuti/schema';

const base = matter(fs.readFileSync('content/articoli/juvenes-academy-tredicesima.mdx', 'utf8')).data;

describe('articoli fuori dalla home (Alex, 12/12)', () => {
  it('di norma un articolo va anche in home', () => {
    expect(schemaArticolo.parse(base).home).toBe(true);
  });
  it('con «home: false» resta solo nella sua sezione', () => {
    expect(schemaArticolo.parse({ ...base, home: false }).home).toBe(false);
  });
});
