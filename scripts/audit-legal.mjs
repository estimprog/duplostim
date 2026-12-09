import { readFile, access } from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { LEGAL_DOCS, LEGAL_UPDATED } from '../src/legal/documents.js';
import { ConsentService } from '../src/services/consent.js';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const errors = [];

const expected = ['privacy', 'cookies', 'terms', 'legal'];
for (const id of expected) {
  const doc = LEGAL_DOCS.find((entry) => entry.id === id);
  if (!doc) {
    errors.push(`missing legal document ${id}`);
    continue;
  }
  for (const locale of ['es', 'en']) {
    if (!doc[locale]?.title || !doc[locale]?.intro) errors.push(`${id}.${locale}: missing title/intro`);
    if (!Array.isArray(doc[locale]?.sections) || doc[locale].sections.length < 4) {
      errors.push(`${id}.${locale}: expected at least 4 sections`);
    }
  }
  try {
    const html = await readFile(path.join(root, 'public', `${id}.html`), 'utf8');
    if (!html.includes('lang="es"') || !html.includes('lang="en"')) errors.push(`${id}.html: missing bilingual sections`);
    if (html.includes('<script')) errors.push(`${id}.html: legal pages must not load scripts`);
    if (!html.includes(doc.es.title) || !html.includes(doc.en.title)) errors.push(`${id}.html: titles out of date`);
    if (!html.includes(LEGAL_UPDATED) && !html.includes('2026')) errors.push(`${id}.html: update date missing`);
  } catch {
    errors.push(`${id}.html: run "npm run legal" to generate it`);
  }
}

const privacy = LEGAL_DOCS.find((doc) => doc.id === 'privacy');
const cookies = LEGAL_DOCS.find((doc) => doc.id === 'cookies');
if (!JSON.stringify(privacy).includes('Limited Use')) errors.push('privacy: Google Limited Use statement missing');
for (const term of ['AdSense', 'Drive', 'Abacus']) {
  if (!JSON.stringify(cookies).includes(term)) errors.push(`cookies: ${term} disclosure missing`);
}

if (typeof window === 'undefined') {
  const consent = new ConsentService();
  if (!consent.needsDecision()) errors.push('consent: a fresh visit must ask for a decision');
  if (consent.has('analytics') || consent.has('ads')) errors.push('consent: optional categories must default to off');
}

try {
  await access(path.join(root, 'public', 'privacy.html'));
  await access(path.join(root, 'public', 'cookies.html'));
  await access(path.join(root, 'public', 'terms.html'));
  await access(path.join(root, 'public', 'legal.html'));
} catch {
  // Already reported above with more context.
}

if (errors.length) {
  console.error('DuploStim! legal audit failed:');
  for (const error of errors) console.error(` - ${error}`);
  process.exit(1);
}
console.log(`✓ legal: ${LEGAL_DOCS.length} bilingual documents, consent defaults off, static pages generated`);
