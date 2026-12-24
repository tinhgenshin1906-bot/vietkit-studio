/**
 * Vietnam Bank Statement PDF Coordinate Clustering Starter (MIT Open Source)
 * Groups PDF.js text spans by Y-coordinate tolerance and parses Vietnamese currency formats.
 *
 * Full Production App (Multi-Bank VCB/MB/TCB/ACB/BIDV/VTB, Multi-Line Narration Merger,
 * Mathematical Running-Balance Reconciliation, 10 Accounting Categories & 3-Sheet Excel .XLSX):
 * -> Live App (100% Offline): https://tinhgenshin1906-bot.github.io/vietkit-studio/vietsaoke-pro/
 */

export function clusterSpansIntoLines(spans, yTolerance = 3.2) {
  const sorted = [...spans].sort((a, b) => b.y - a.y || a.x - b.x);
  const lines = [];
  for (const sp of sorted) {
    const row = lines.find((ln) => Math.abs(ln.y - sp.y) <= yTolerance);
    if (row) row.spans.push(sp);
    else lines.push({ y: sp.y, spans: [sp] });
  }
  return lines.map((ln) => {
    ln.spans.sort((a, b) => a.x - b.x);
    return {
      y: ln.y,
      text: ln.spans.map((s) => s.text).join(' ').replace(/\s+/g, ' ').trim(),
      spans: ln.spans,
    };
  });
}

export function parseVndAmount(raw) {
  const s = String(raw || '').trim().replace(/\s/g, '');
  if (!s) return null;
  const sign = s.startsWith('-') ? -1 : 1;
  let cleaned = s.replace(/^[+-]/, '');
  if (/[.,]\d{2}$/.test(cleaned) && cleaned.length > 6) {
    cleaned = cleaned.slice(0, -3);
  }
  const digits = cleaned.replace(/[.,]/g, '');
  return /^\d+$/.test(digits) ? sign * Number(digits) : null;
}
