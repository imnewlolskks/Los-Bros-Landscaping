// Write-only website lead receiver. The actual spreadsheet is private.
const TAB = "Website Leads";
const SITE = "https://losbroslandscaping.com";
const PREVIEW = "https://los-bros-landscaping-preview-2027.cuppedbard128.chatgpt.site";
const HEADERS = ["Received","Request ID","Name","Phone","Property","Service","Frequency","Details","Source","Campaign","Status"];
function setupLeadSheet() {
  const book = SpreadsheetApp.getActiveSpreadsheet();
  if (!book) throw new Error("Run this from the spreadsheet-bound script.");
  const sheet = book.getSheetByName(TAB) || book.insertSheet(TAB);
  if (sheet.getLastRow() === 0) {
    sheet.appendRow(HEADERS);
    sheet.setFrozenRows(1);
    sheet.getRange("A1:K1").setFontWeight("bold").setBackground("#245c30").setFontColor("#ffffff");
    sheet.setColumnWidths(1,11,150);
  }
  if (sheet.getRange(1,1,1,HEADERS.length).getValues()[0].join("|") !== HEADERS.join("|")) throw new Error("Unexpected lead-sheet headers.");
  PropertiesService.getScriptProperties().setProperty("LEAD_SHEET_ID",book.getId());
}
function receipt_(id, ok, target) {
  const data = JSON.stringify({type:"los-bros-lead",requestId:id,ok:!!ok}).replace(/</g,"\\u003c");
  return HtmlService.createHtmlOutput("<!doctype html><script>var data="+data+", target="+JSON.stringify(target)+"; var w=window.parent; for(var i=0;i<8;i++){w.postMessage(data,target);if(w===w.parent)break;w=w.parent;}</script>")
    .setXFrameOptionsMode(HtmlService.XFrameOptionsMode.ALLOWALL);
}
function text_(value,max) {
  const text = String(value || "").trim().slice(0,max);
  return /^[=+@\-]/.test(text) ? "'" + text : text;
}
function doPost(e) {
  const q = e && e.parameter || {};
  const id = String(q.requestId || "").slice(0,64);
  const isPreview = q.origin === PREVIEW;
  const target = isPreview ? PREVIEW : SITE;
  const respond = ok => receipt_(id,ok,target);
  if (!/^[A-Za-z0-9-]{8,64}$/.test(id) || q.website) return respond(false);
  const name = text_(q.name,100), phone = text_(q.phone,25), property = text_(q.address,250), service = text_(q.service,100);
  if (!name || !property || !service || String(q.phone||"").replace(/\D/g,"").length<7) return respond(false);
  const lock = LockService.getScriptLock();
  try {
    lock.waitLock(8000);
    const sheetId = PropertiesService.getScriptProperties().getProperty("LEAD_SHEET_ID");
    if (!sheetId) return respond(false);
    const sheet = SpreadsheetApp.openById(sheetId).getSheetByName(TAB);
    if (!sheet) return respond(false);
    const rows = sheet.getLastRow();
    if (rows>1 && sheet.getRange(2,2,rows-1,1).createTextFinder(id).matchEntireCell(true).findNext()) return respond(true);
    const cache = CacheService.getScriptCache();
    const count = Number(cache.get("lead-minute-count") || 0);
    if (count>=30) return respond(false);
    cache.put("lead-minute-count",String(count+1),60);
    sheet.appendRow([new Date(),id,name,phone,property,service,text_(q.frequency,60),text_(q.details,1000),isPreview ? "preview-test" : text_(q.source,100),text_(q.campaign,100),isPreview ? "Test" : "New"]);
    SpreadsheetApp.flush();
    return respond(true);
  } catch (_) {
    return respond(false);
  } finally {
    try { lock.releaseLock(); } catch (_) {}
  }
}
