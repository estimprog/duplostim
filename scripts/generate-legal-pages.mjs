import { readFile, writeFile } from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { LEGAL_DOCS } from '../src/legal/documents.js';
import { renderLegalDocument } from '../src/legal/render.js';
import { escapeHtml } from '../src/core/utils.js';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const outDir = path.join(root, 'public');

const NAV = [
  ['privacy', 'Privacidad', 'Privacy'],
  ['cookies', 'Cookies', 'Cookies'],
  ['terms', 'Términos', 'Terms'],
  ['legal', 'Aviso legal', 'Legal notice'],
];

const STYLE = `
:root{color-scheme:light;--cream:#fff7e9;--paper:#fffdf8;--ink:#352a3d;--soft:#6f6378;--faint:#9b8fa3;--pink:#ff5d8f;--orange:#ff9f43;--teal:#5cc8a1;--line:rgba(53,42,61,.12)}
*{box-sizing:border-box}html{scroll-behavior:smooth}body{margin:0;background:radial-gradient(circle at 12% 8%,#fff2c8 0,transparent 28%),radial-gradient(circle at 88% 12%,#dfe9ff 0,transparent 30%),var(--cream);color:var(--ink);font:16px/1.6 ui-rounded,"Segoe UI",system-ui,-apple-system,sans-serif}
a{color:#9b3f76;text-underline-offset:3px}
.legal-header{display:flex;align-items:center;justify-content:space-between;gap:16px;max-width:920px;margin:0 auto;padding:22px 20px 0;flex-wrap:wrap}
.brand{display:flex;align-items:center;gap:9px;color:var(--ink);font-weight:900;text-decoration:none;font-size:18px;letter-spacing:-.03em}.brand img{width:34px;height:34px;border-radius:11px;box-shadow:0 4px 12px rgba(53,42,61,.14)}
.home-link{font-size:13px;font-weight:800;text-decoration:none;background:#fff;border:1.5px solid var(--line);padding:8px 13px;border-radius:999px}
.legal-nav{display:flex;gap:6px;flex-wrap:wrap;max-width:920px;margin:18px auto 0;padding:0 20px}.legal-nav a{font-size:12px;font-weight:800;text-decoration:none;color:var(--soft);background:rgba(255,255,255,.65);padding:6px 11px;border-radius:999px;border:1px solid var(--line)}.legal-nav a[aria-current=page]{background:var(--ink);color:#fff}
main{max-width:920px;margin:18px auto 48px;padding:0 20px}
.legal-card{background:var(--paper);border:2px solid rgba(255,255,255,.8);border-radius:28px;box-shadow:0 20px 60px rgba(53,42,61,.12);padding:clamp(20px,5vw,48px);overflow:hidden}
.lang-switch{display:flex;gap:8px;margin-bottom:20px}.lang-switch a{font-size:12px;font-weight:900;text-decoration:none;padding:5px 10px;border-radius:999px;background:#fff2c8;color:#7a5600}.lang-switch a:nth-child(2){background:#e0f2ff;color:#135b8f}
.legal-document{max-width:760px;margin:0 auto}.legal-document+.legal-document{margin-top:42px;padding-top:34px;border-top:2px dashed var(--line)}
.legal-document-header h2{font-size:clamp(27px,5vw,42px);line-height:1.05;margin:0 0 8px;letter-spacing:-.045em}.legal-updated{color:var(--faint);font-size:12px;font-weight:800;text-transform:uppercase;letter-spacing:.06em}.legal-intro{color:var(--soft);font-size:17px;max-width:65ch}
.legal-section{margin-top:27px}.legal-section h3{font-size:19px;line-height:1.2;margin:0 0 9px;letter-spacing:-.025em}.legal-section p,.legal-section li{color:#4f4358;font-size:15px}.legal-section ul{padding-left:22px}.legal-section li+li{margin-top:5px}
.legal-links{display:flex;flex-wrap:wrap;gap:7px;margin-top:10px}.legal-links a{font-size:12px;font-weight:800;text-decoration:none;background:#ece7ff;color:#5f42cc;padding:5px 10px;border-radius:999px}
.legal-note{margin-top:10px;padding:11px 14px;border-radius:13px;background:#fff2c8;color:#6f4f00;font-size:13px}
.legal-table-wrap{overflow-x:auto;margin-top:10px;border:1px solid var(--line);border-radius:14px}table{width:100%;border-collapse:collapse;font-size:12px;min-width:560px}th,td{padding:8px 10px;text-align:left;border-bottom:1px solid var(--line);vertical-align:top}th{background:#fff2c8;font-size:11px;text-transform:uppercase;letter-spacing:.04em}tr:last-child td{border-bottom:0}td:first-child{font-family:ui-monospace,SFMono-Regular,Consolas,monospace;font-size:11px}
.legal-footer{max-width:920px;margin:0 auto 40px;padding:0 20px;color:var(--faint);font-size:11px;display:flex;justify-content:space-between;gap:12px;flex-wrap:wrap}
@media (max-width:560px){.legal-header{padding-top:14px}main{padding:0 10px}.legal-card{border-radius:20px;padding:18px}.legal-section h3{font-size:17px}.legal-document-header h2{font-size:27px}}
`;

async function writeIfChanged(file, content) {
  try {
    const existing = await readFile(file, 'utf8');
    if (existing === content) return false;
  } catch {
    // File does not exist yet.
  }
  await writeFile(file, content, 'utf8');
  return true;
}

let changed = 0;
for (const doc of LEGAL_DOCS) {
  const fileName = `${doc.id}.html`;
  const nav = NAV.map(
    ([id, es, en]) =>
      `<a href="./${id}.html" ${id === doc.id ? 'aria-current="page"' : ''}>${escapeHtml(es)} / ${escapeHtml(en)}</a>`,
  ).join('');
  const html = `<!doctype html>
<html lang="es">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1" />
  <meta name="theme-color" content="#ff5d8f" />
  <meta name="robots" content="index,follow" />
  <meta name="description" content="${escapeHtml(doc.es.intro)}" />
  <link rel="icon" href="./favicon.svg" type="image/svg+xml" />
  <title>${escapeHtml(doc.es.title)} · DuploStim!</title>
  <style>${STYLE}</style>
</head>
<body>
  <header class="legal-header">
    <a class="brand" href="./"><img src="./favicon.svg" alt="" />DuploStim!</a>
    <a class="home-link" href="./">Volver al juego / Back to game</a>
  </header>
  <nav class="legal-nav" aria-label="Legal">${nav}</nav>
  <main>
    <article class="legal-card">
      <div class="lang-switch"><a href="#es">Español</a><a href="#en">English</a></div>
      <section id="es" lang="es">${renderLegalDocument(doc, 'es')}</section>
      <section id="en" lang="en">${renderLegalDocument(doc, 'en')}</section>
    </article>
  </main>
  <footer class="legal-footer">
    <span>DuploStim! · estimprog · estimprog@gmail.com</span>
    <span>https://estimprog.github.io/web-personal/</span>
  </footer>
</body>
</html>
`;
  if (await writeIfChanged(path.join(outDir, fileName), html)) changed += 1;
  console.log(`✓ public/${fileName}`);
}
console.log(`Legal pages ready (${changed} updated).`);
