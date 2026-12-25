// In a PRIVATE Google spreadsheet, open Extensions > Apps Script, paste this file,
// then run setupLeadSheet once before deploying as a web app.
const TAB = "Website Leads";
const SITE = "https://losbroslandscaping.com";
const HEADERS = ["Received","Request ID","Name","Phone","Property","Service","Frequency","Details","Source","Campaign","Status"];
function setupLeadSheet() {
  const book = SpreadsheetApp.getActiveSpreadsheet();
  if (!book) throw new Error("Run this from the spreadsheet-bound script.");
  PropertiesService.getScriptProperties().setProperty("LEAD_SHEET_ID",book.getId());
  const sheet = book.getSheetByName(TAB) || book.insertSheet(TAB);
  if (sheet.getLastRow() === 0) {
    sheet.appendRow(HEADERS);
    sheet.setFrozenRows(1);
    sheet.getRange("A1:K1").setFontWeight("bold").setBackground("#245c30").setFontColor("#ffffff");
    sheet.setColumnWidths(1,11,150);
  }
}
function receipt_(id, ok) {
  // Do not return any customer information. Escape "<" to prevent script injection.
  const data = JSON.stringify({type:"los-bros-lead",requestId:id,ok:!!ok}).replace(/</g,"\\u003c");
  return HtmlService.createHtmlOutput("<!doctype html><script>window.top.postMessage("+data+","+JSON.stringify(SITE)+");</script>")
    .setXFrameOptionsMode(HtmlService.XFrameOptionsMode.ALLOWALL);
}
function text_(value,max) {
  const text = String(value || "").trim().slice(0,max);
  // Spreadsheet formula injection guard.
  return /^[=+@\-]/.test(text) ? "'" + text : text;
}
function doPost(e) {
  const q = e && e.parameter || {};
  const id = String(q.requestId || "").slice(0,64);
  if (!/^[A-Za-z0-9-]{8,64}$/.test(id) || q.website) return receipt_(id,false);
  const name = text_(q.name,100), phone = text_(q.phone,25), property = text_(q.address,250), service = text_(q.service,100);
  if (!name || !property || !service || String(q.phone||"").replace(/\D/g,"").length<7) return receipt_(id,false);
  const lock = LockService.getScriptLock();
  try {
    lock.waitLock(8000);
    const sheetId = PropertiesService.getScriptProperties().getProperty("LEAD_SHEET_ID");
    if (!sheetId) return receipt_(id,false);
    const sheet = SpreadsheetApp.openById(sheetId).getSheetByName(TAB);
    if (!sheet) return receipt_(id,false);
    const rows = sheet.getLastRow();
    if (rows>1 && sheet.getRange(2,2,rows-1,1).createTextFinder(id).matchEntireCell(true).findNext()) return receipt_(id,true);
    // Basic throttling protects the shared write-only endpoint against bursts.
    const cache = CacheService.getScriptCache();
    const count = Number(cache.get("lead-minute-count") || 0);
    if (count>=30) return receipt_(id,false);
    cache.put("lead-minute-count",String(count+1),60);
    sheet.appendRow([new Date(),id,name,phone,property,service,text_(q.frequency,60),text_(q.details,1000),text_(q.source,100),text_(q.campaign,100),"New"]);
    return receipt_(id,true);
  } catch (_) {
    return receipt_(id,false);
  } finally {
    try { lock.releaseLock(); } catch (_) {}
  }
}
