/**
 * Vietnam 2026 E-Commerce & Tax Utility SDK (MIT Open Source — Zero Dependencies)
 * - Vietnam 2026 Personal Income Tax (Law 109/2025/QH15: 5 brackets 5/10/20/30/35%, 15.5M/6.2M deductions)
 * - Shopee / TikTok Shop 2026 Net Profit & Break-even ROAS calculator
 * - Vietnam Carrier Waybill Parser (SPX, TikTok, Lazada LEX, GHN, GHTK, J&T, ViettelPost)
 *
 * Full Visual Tools & VietPack Cam Pro: https://tinhgenshin1906-bot.github.io/vietkit-studio/
 */

export const PIT_2026_BRACKETS = [
  { upTo: 10_000_000, rate: 0.05 },
  { upTo: 30_000_000, rate: 0.10 },
  { upTo: 60_000_000, rate: 0.20 },
  { upTo: 100_000_000, rate: 0.30 },
  { upTo: Infinity, rate: 0.35 },
];

export function calculatePit2026(taxableIncomeVnd) {
  if (taxableIncomeVnd <= 0) return 0;
  let remaining = taxableIncomeVnd;
  let prevCap = 0;
  let tax = 0;
  for (const b of PIT_2026_BRACKETS) {
    const band = Math.min(remaining, b.upTo - prevCap);
    if (band <= 0) break;
    tax += band * b.rate;
    remaining -= band;
    prevCap = b.upTo;
  }
  return Math.round(tax);
}

export function calculateShopeeNetProfit2026({
  sellPrice,
  costPrice,
  platformFeePct = 15.91,
  taxPct = 1.5,
  adsPerOrder = 0,
}) {
  const platformFee = Math.round((sellPrice * platformFeePct) / 100);
  const tax = Math.round((sellPrice * taxPct) / 100);
  const preAdsNet = sellPrice - costPrice - platformFee - tax;
  const netProfit = preAdsNet - adsPerOrder;
  return {
    platformFee,
    tax,
    netProfit,
    marginPct: sellPrice > 0 ? Number(((netProfit / sellPrice) * 100).toFixed(2)) : 0,
    breakEvenRoas: preAdsNet > 0 ? Number((sellPrice / preAdsNet).toFixed(2)) : Infinity,
  };
}

export function detectVnCarrier(waybill) {
  const code = String(waybill || '').trim().toUpperCase();
  if (/^(SPXVN|VN2[4-9])/.test(code)) return 'SPX';
  if (/^(TT|TTS|57\d{14,}|58\d{14,})/.test(code)) return 'TIKTOK';
  if (/^(LEX|LZD|VNMP)/.test(code)) return 'LAZADA';
  if (/^(GHN|G[A-Z0-9]{7}|L(?!EX|ZD)[A-Z0-9]{7})/.test(code)) return 'GHN';
  if (/^(S\d{7,}|84\d{9,}|GHTK)/.test(code)) return 'GHTK';
  if (/^(8\d{11}|JT)/.test(code)) return 'JT';
  if (/^(VTP|1\d{12}|2\d{12})/.test(code)) return 'VTP';
  return 'OTHER';
}
