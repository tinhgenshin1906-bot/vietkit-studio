/**
 * VietQR SePay -> Google Sheets Starter (MIT Open-Source Lite Edition)
 * Full Production Edition (LockService, Casso dual-support, Idempotency Ledger,
 * Auto HTML Email Delivery, Telegram Bot & Live Checkout Page):
 * -> https://tinhgenshin1906-bot.github.io/vietkit-studio/vietautopay-demo.html
 */
function doPost(e) {
  const secret = (e && e.parameter && e.parameter.secret) || '';
  if (secret !== 'REPLACE_WITH_YOUR_SECRET') {
    return ContentService.createTextOutput(JSON.stringify({ ok: false, error: 'Unauthorized' }))
      .setMimeType(ContentService.MimeType.JSON);
  }
  const payload = JSON.parse((e && e.postData && e.postData.contents) || '{}');
  const sheet = SpreadsheetApp.getActiveSpreadsheet().getActiveSheet();
  sheet.appendRow([
    new Date(),
    payload.id || payload.referenceCode || '',
    Number(payload.transferAmount || 0),
    String(payload.content || payload.description || ''),
  ]);
  return ContentService.createTextOutput(JSON.stringify({ ok: true }))
    .setMimeType(ContentService.MimeType.JSON);
}
