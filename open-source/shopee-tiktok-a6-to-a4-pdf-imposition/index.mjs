/**
 * Vector-Preserving 4-Up / 2-Up / 6-Up Shipping Label PDF Imposition (MIT Open Source)
 * Works identically in Browser (with window.PDFLib) and Node.js (with pdf-lib).
 *
 * Live 100% Offline App: https://tinhgenshin1906-bot.github.io/vietkit-studio/ghep-4-tem-van-don-a6-len-a4.html
 * Companion 30fps SHA-256 Packing Recorder: https://tinhgenshin1906-bot.github.io/vietkit-studio/vietpack-cam/
 */

export const MM_TO_PT = 2.83464567;
export const A4_PORTRAIT = { width: 595.28, height: 841.89 };
export const A4_LANDSCAPE = { width: 841.89, height: 595.28 };
export const A6_PORTRAIT = { width: 297.64, height: 419.53 };

export function sanitizeToWinAnsiAscii(text) {
  return String(text || '')
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/đ/g, 'd')
    .replace(/Đ/g, 'D')
    .replace(/[^\x20-\x7E]/g, ' ')
    .trim();
}

export async function imposeLabelsToA4(
  PDFLib,
  pdfByteArrays,
  {
    layout = '4up', // '4up' | '2up' | '6up' | 'a6'
    marginMm = 6,
    drawCutLines = true,
    drawOrderNumbers = true,
    footerStamp = 'LUU Y: VUI LONG QUAY VIDEO KHI MO HANG DE DUOC HO TRO DOI TRA',
  } = {}
) {
  const { PDFDocument, StandardFonts, rgb } = PDFLib;
  let pageW = A4_PORTRAIT.width;
  let pageH = A4_PORTRAIT.height;
  let cols = 2;
  let rows = 2;

  if (layout === '2up') {
    pageW = A4_LANDSCAPE.width;
    pageH = A4_LANDSCAPE.height;
    cols = 2;
    rows = 1;
  } else if (layout === '6up') {
    cols = 2;
    rows = 3;
  } else if (layout === 'a6') {
    pageW = A6_PORTRAIT.width;
    pageH = A6_PORTRAIT.height;
    cols = 1;
    rows = 1;
  }

  const outDoc = await PDFDocument.create();
  const fontBold = await outDoc.embedFont(StandardFonts.HelveticaBold);

  const embeddedPages = [];
  for (const bytes of pdfByteArrays) {
    const srcDoc = await PDFDocument.load(bytes, { ignoreEncryption: true });
    const pages = await outDoc.embedPdf(srcDoc, srcDoc.getPageIndices());
    embeddedPages.push(...pages);
  }

  const perSheet = cols * rows;
  const sheetCount = Math.ceil(embeddedPages.length / perSheet);
  const margin = (Number(marginMm) || 0) * MM_TO_PT;
  const cellW = (pageW - margin * 2) / cols;
  const cellH = (pageH - margin * 2) / rows;
  const innerPad = layout === 'a6' ? 2 : 5;
  const stampText = footerStamp ? sanitizeToWinAnsiAscii(footerStamp) : '';
  const stampReserve = stampText ? 14 : 0;

  for (let s = 0; s < sheetCount; s++) {
    const page = outDoc.addPage([pageW, pageH]);

    if (drawCutLines && perSheet > 1) {
      for (let c = 1; c < cols; c++) {
        const x = margin + c * cellW;
        page.drawLine({
          start: { x, y: margin },
          end: { x, y: pageH - margin },
          thickness: 0.7,
          color: rgb(0.55, 0.55, 0.55),
          dashArray: [4, 4],
        });
      }
      for (let r = 1; r < rows; r++) {
        const y = margin + r * cellH;
        page.drawLine({
          start: { x: margin, y },
          end: { x: pageW - margin, y },
          thickness: 0.7,
          color: rgb(0.55, 0.55, 0.55),
          dashArray: [4, 4],
        });
      }
    }

    for (let slot = 0; slot < perSheet; slot++) {
      const idx = s * perSheet + slot;
      if (idx >= embeddedPages.length) break;

      const ep = embeddedPages[idx];
      const col = slot % cols;
      const rowFromTop = Math.floor(slot / cols);
      const cellX = margin + col * cellW;
      const cellY = pageH - margin - (rowFromTop + 1) * cellH;

      const availW = cellW - innerPad * 2;
      const availH = cellH - innerPad * 2 - stampReserve;
      const scale = Math.min(availW / ep.width, availH / ep.height);
      const drawW = ep.width * scale;
      const drawH = ep.height * scale;

      page.drawPage(ep, {
        x: cellX + (cellW - drawW) / 2,
        y: cellY + stampReserve + innerPad + (availH - drawH) / 2,
        width: drawW,
        height: drawH,
      });

      if (drawOrderNumbers) {
        const tag = `#${String(idx + 1).padStart(2, '0')}/${String(embeddedPages.length).padStart(2, '0')}`;
        page.drawText(tag, {
          x: cellX + cellW - 41,
          y: cellY + cellH - 12.5,
          size: 7.5,
          font: fontBold,
          color: rgb(0.05, 0.05, 0.05),
        });
      }

      if (stampText) {
        const fontSize = layout === '6up' ? 5.6 : 6.6;
        const clipped = stampText.slice(0, layout === '6up' ? 48 : 66);
        const textW = fontBold.widthOfTextAtSize(clipped, fontSize);
        page.drawText(clipped, {
          x: cellX + Math.max(innerPad + 2, (cellW - textW) / 2),
          y: cellY + 5,
          size: fontSize,
          font: fontBold,
          color: rgb(0.06, 0.42, 0.38),
        });
      }
    }
  }

  const pdfBytes = await outDoc.save();
  const paperSavedPct = perSheet > 1 && embeddedPages.length > 0 ? Math.round((1 - sheetCount / embeddedPages.length) * 100) : 0;
  return {
    pdfBytes,
    inputLabels: embeddedPages.length,
    outputSheets: sheetCount,
    paperSavedPct,
  };
}
