
/* 
================================================================================
  INTOSAI WGEA - BACKEND SCRIPT (Google Apps Script)
================================================================================

  คู่มือการติดตั้ง (Setup Guide):
  1. ไปที่ https://sheets.google.com สร้าง Sheet ใหม่ (หรือใช้ที่มีอยู่)
  2. ไปที่เมนู Extensions > Apps Script
  3. ลบโค้ดเดิมทั้งหมด และวางโค้ดนี้ลงไป
  4. สร้างโฟลเดอร์ใน Google Drive 2 โฟลเดอร์:
     - โฟลเดอร์สำหรับเอกสาร (Documents) -> นำ ID มาใส่ที่ตัวแปร FOLDER_ID_DOCUMENTS ด้านล่าง
     - โฟลเดอร์สำหรับรูปหลักฐาน (Evidence Images) -> นำ ID มาใส่ที่ตัวแปร FOLDER_ID_EVIDENCE ด้านล่าง
     (วิธีหา ID: เปิดโฟลเดอร์ใน Browser, ID คือข้อความหลัง folders/...)
  5. กดปุ่ม Deploy (การทำให้ใช้งานได้) -> New Deployment (การทำให้ใช้งานได้รายการใหม่)
  6. เลือกประเภท: Web App
  7. ตั้งค่า:
     - Execute as (ดำเนินการในฐานะ): Me (ฉัน)
     - Who has access (ผู้มีสิทธิ์เข้าถึง): Anyone (ทุกคน) **สำคัญมาก**
  8. กด Deploy -> Copy URL ที่ได้
  9. นำ URL ไปวางในหน้าเว็บแอพ ตรงเมนู "จัดการข้อมูล > Settings"

================================================================================
*/

// --- CONFIGURATION: กรุณาใส่ Folder ID ของคุณตรงนี้ ---
var FOLDER_ID_DOCUMENTS = "YOUR_DOCUMENTS_FOLDER_ID_HERE"; // เช่น "1xYz-AbCd..." สำหรับเก็บไฟล์ PDF/Doc
var FOLDER_ID_EVIDENCE = "YOUR_EVIDENCE_FOLDER_ID_HERE";   // เช่น "1pQr-StUv..." สำหรับเก็บรูปจาก Chat

function doGet(e) {
  var ss = SpreadsheetApp.getActiveSpreadsheet();
  var sheet = ss.getSheetByName("Records") || ss.insertSheet("Records");
  var knowledgeSheet = ss.getSheetByName("Knowledge") || ss.insertSheet("Knowledge");
  var highlightSheet = ss.getSheetByName("Highlights") || ss.insertSheet("Highlights");
  var docSheet = ss.getSheetByName("Documents") || ss.insertSheet("Documents"); // New Sheet
  
  var recordsData = sheet.getDataRange().getValues();
  var records = dataToJson(recordsData);

  var knowledgeData = knowledgeSheet.getDataRange().getValues();
  var knowledge = dataToJson(knowledgeData);

  var highlightData = highlightSheet.getDataRange().getValues();
  var highlights = dataToJson(highlightData);
  
  var docData = docSheet.getDataRange().getValues();
  var documents = dataToJson(docData);
  
  var result = {
    records: records,
    knowledge: knowledge,
    highlights: highlights,
    documents: documents
  };
  
  return ContentService.createTextOutput(JSON.stringify(result))
    .setMimeType(ContentService.MimeType.JSON);
}

function dataToJson(data) {
  if (data.length <= 1) return [];
  var headers = data[0];
  return data.slice(1).map(function(row) {
    var obj = {};
    headers.forEach(function(h, i) { 
      var key = h.toLowerCase();
      if (key === 'imageurl') key = 'imageUrl';
      if (key === 'galleryurl') key = 'galleryUrl';
      obj[key] = row[i]; 
    });
    return obj;
  });
}

function doPost(e) {
  try {
    var ss = SpreadsheetApp.getActiveSpreadsheet();
    var payload = JSON.parse(e.postData.contents);
    
    // --- CASE 1: UPLOAD FILE (Action: 'upload') ---
    if (payload.action === 'upload') {
      var folderId = payload.folderType === 'evidence' ? FOLDER_ID_EVIDENCE : FOLDER_ID_DOCUMENTS;
      
      // Fallback if user didn't set ID, save to root (not recommended but prevents error)
      var folder;
      try {
        folder = folderId && folderId !== "YOUR_DOCUMENTS_FOLDER_ID_HERE" && folderId !== "YOUR_EVIDENCE_FOLDER_ID_HERE" ? DriveApp.getFolderById(folderId) : DriveApp.getRootFolder();
      } catch(e) {
        folder = DriveApp.getRootFolder();
      }

      var data = Utilities.base64Decode(payload.fileData);
      var blob = Utilities.newBlob(data, payload.mimeType, payload.fileName);
      var file = folder.createFile(blob);
      file.setSharing(DriveApp.Access.ANYONE_WITH_LINK, DriveApp.Permission.VIEW);
      
      return ContentService.createTextOutput(JSON.stringify({
        status: "success", 
        fileUrl: file.getDownloadUrl(), // Or file.getUrl() for preview link
        fileId: file.getId()
      })).setMimeType(ContentService.MimeType.JSON);
    }

    // --- CASE 2: SYNC DATA (Default) ---
    
    // 1. Records
    if (payload.records) {
      saveToSheet(ss, "Records", payload.records, ["id", "date", "department", "description", "amount", "status", "category"]);
    }
    
    // 2. Knowledge
    if (payload.knowledgeBase) {
      saveToSheet(ss, "Knowledge", payload.knowledgeBase, ["id", "topic", "content"]);
    }

    // 3. Highlights
    if (payload.highlights) {
      saveToSheet(ss, "Highlights", payload.highlights, ["id", "title", "description", "imageUrl", "details", "galleryUrl"]);
    }

    // 4. Documents (New)
    if (payload.documents) {
      saveToSheet(ss, "Documents", payload.documents, ["id", "title", "type", "size", "date", "category", "url"]); // Added URL
    }

    // 5. ChatLogs
    if (payload.chatLogs) {
      // Append only logic for ChatLogs to create history
      var cSheet = ss.getSheetByName("ChatLogs") || ss.insertSheet("ChatLogs");
      if (cSheet.getLastRow() === 0) cSheet.appendRow(["id", "timestamp", "sender", "message", "evidenceUrl"]); // Added evidenceUrl
      
      // We assume payload.chatLogs contains ONLY NEW logs or we replace all. 
      // For simplicity in this sync model, we replace all (careful with large data)
      // Or better: Client sends full state, we overwrite.
      cSheet.clear();
      cSheet.appendRow(["id", "timestamp", "sender", "message", "evidenceUrl"]);
      payload.chatLogs.forEach(function(c) {
        cSheet.appendRow([c.id, c.timestamp, c.sender, c.message, c.evidenceUrl || ""]);
      });
    }
    
    return ContentService.createTextOutput(JSON.stringify({status: "success"}))
      .setMimeType(ContentService.MimeType.JSON);

  } catch (err) {
    return ContentService.createTextOutput(JSON.stringify({status: "error", message: err.toString()}))
      .setMimeType(ContentService.MimeType.JSON);
  }
}

function saveToSheet(ss, sheetName, data, headers) {
  var sheet = ss.getSheetByName(sheetName) || ss.insertSheet(sheetName);
  sheet.clear();
  sheet.appendRow(headers);
  data.forEach(function(item) {
    var row = headers.map(function(h) { return item[h] || ""; });
    sheet.appendRow(row);
  });
}
