import { escapeHtml } from '../core/utils.js';
import { LEGAL_UPDATED } from './documents.js';

export function formatLegalDate(locale = 'es') {
  const date = new Date(`${LEGAL_UPDATED}T00:00:00Z`);
  try {
    return new Intl.DateTimeFormat(locale, { dateStyle: 'long', timeZone: 'UTC' }).format(date);
  } catch {
    return LEGAL_UPDATED;
  }
}

function renderBlock(block) {
  if (!block) return '';
  if (block.type === 'p') return `<p>${escapeHtml(block.text)}</p>`;
  if (block.type === 'note') return `<aside class="legal-note">${escapeHtml(block.text)}</aside>`;
  if (block.type === 'ul') {
    return `<ul>${block.items.map((item) => `<li>${escapeHtml(item)}</li>`).join('')}</ul>`;
  }
  if (block.type === 'links') {
    return `<div class="legal-links">${block.items
      .map(
        (link) =>
          `<a href="${escapeHtml(link.href)}" target="_blank" rel="noopener noreferrer">${escapeHtml(link.label)} ↗</a>`,
      )
      .join('')}</div>`;
  }
  if (block.type === 'table') {
    return `<div class="legal-table-wrap"><table><thead><tr>${block.headers
      .map((header) => `<th>${escapeHtml(header)}</th>`)
      .join('')}</tr></thead><tbody>${block.rows
      .map((row) => `<tr>${row.map((cell) => `<td>${escapeHtml(cell)}</td>`).join('')}</tr>`)
      .join('')}</tbody></table></div>`;
  }
  return '';
}

export function renderLegalSections(doc, locale = 'es') {
  const localized = doc[locale] ?? doc.es;
  return localized.sections
    .map(
      (section) => `<section class="legal-section">
        <h3>${escapeHtml(section.heading)}</h3>
        ${section.blocks.map(renderBlock).join('')}
      </section>`,
    )
    .join('');
}

export function renderLegalDocument(doc, locale = 'es') {
  const localized = doc[locale] ?? doc.es;
  return `<article class="legal-document" lang="${locale}">
    <header class="legal-document-header">
      <h2>${escapeHtml(localized.title)}</h2>
      <p class="legal-updated">${escapeHtml(locale === 'en' ? 'Last updated' : 'Última actualización')}: ${escapeHtml(formatLegalDate(locale))}</p>
      <p class="legal-intro">${escapeHtml(localized.intro)}</p>
    </header>
    ${renderLegalSections(doc, locale)}
  </article>`;
}
