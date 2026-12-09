import { LEVELS } from '../src/core/levels.js';
import { computeBoardMetrics } from '../src/core/layout.js';
import { clamp } from '../src/core/utils.js';

const VIEWPORTS = [
  { label: 'iPhone SE landscape', width: 667, height: 375 },
  { label: 'iPhone 12 landscape', width: 844, height: 390 },
  { label: 'iPad landscape', width: 1024, height: 768 },
];

let failures = 0;
const rows = [];

for (const viewport of VIEWPORTS) {
  const controlSize = clamp(38, viewport.height * 0.072, 48);
  // Conservative stage estimate: screen padding, HUD, gaps and stage padding.
  const availableWidth = viewport.width - 10;
  const availableHeight = viewport.height - controlSize - 14;
  for (const level of LEVELS) {
    const metrics = computeBoardMetrics({
      availableWidth,
      availableHeight,
      rows: level.rows,
      cols: level.cols,
    });
    const ok = metrics.fitsWidth && metrics.fitsHeight;
    if (!ok) failures += 1;
    if (!ok || level.id === 1 || level.id === LEVELS.length) {
      rows.push({
        viewport: viewport.label,
        level: level.id,
        grid: `${level.rows}x${level.cols}`,
        card: `${metrics.cardWidth}x${metrics.cardHeight}`,
        board: `${Math.round(metrics.boardWidth)}x${Math.round(metrics.boardHeight)}`,
        available: `${availableWidth}x${Math.round(availableHeight)}`,
        fits: ok ? 'PASS' : 'FAIL',
      });
    }
  }
}

console.log('DuploStim! board-fit audit (all 30 levels × 3 viewports)');
console.table(rows);
if (failures > 0) {
  console.error(`${failures} layout combinations overflow.`);
  process.exit(1);
}
console.log('✓ Every level fits without scrolling on all audited viewports.');
