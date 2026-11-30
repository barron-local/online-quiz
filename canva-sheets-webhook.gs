/**
 * Google Apps Script / Canva Sheets Webhook Receiver
 * นำโค้ดนี้ไปวางใน Google Apps Script (Extensions -> Apps Script ใน Google Sheets หรือ Canva Sheets Integration)
 * แล้วกด Deploy -> New deployment -> Web app -> Anyone has access
 */

function doPost(e) {
  var lock = LockService.getScriptLock();
  lock.tryLock(10000);

  try {
    var sheet = SpreadsheetApp.getActiveSpreadsheet().getActiveSheet();
    var data = JSON.parse(e.postData.contents);

    // เช็คว่ามีแถวหัวตารางหรือยัง หากยังไม่มีให้สร้าง Header อัตโนมัติ
    if (sheet.getLastRow() === 0) {
      sheet.appendRow([
        "วันที่และเวลาที่ส่งข้อสอบ",      // A
        "ชื่อ - นามสกุล",               // B
        "รหัสนักเรียน",                 // C
        "ระดับชั้น",                    // D
        "ห้องเรียน",                   // E
        "คะแนนรวม (เต็ม 50)",           // F
        "คะแนนเปอร์เซ็นต์ (%)",          // G
        "จำนวนข้อที่ตอบถูก",             // H
        "จำนวนข้อที่ตอบผิด",             // I
        "คะแนนหน่วยที่ 1 (เต็ม 10)",     // J
        "คะแนนหน่วยที่ 2 (เต็ม 10)",     // K
        "คะแนนหน่วยที่ 3 (เต็ม 10)",     // L
        "คะแนนหน่วยที่ 4 (เต็ม 10)",     // M
        "คะแนนหน่วยที่ 5 (เต็ม 10)",     // N
        "รายละเอียดคำตอบทั้ง 50 ข้อ"     // O
      ]);
    }

    // เพิ่มแถวผลสอบใหม่ของนักเรียน (ห้ามเขียนทับคนอื่น)
    sheet.appendRow([
      data.timestamp,
      data.fullName,
      data.studentId,
      data.gradeLevel,
      data.room,
      data.totalScore,
      data.percentage + "%",
      data.correctCount,
      data.wrongCount,
      data.unitScores.unit1,
      data.unitScores.unit2,
      data.unitScores.unit3,
      data.unitScores.unit4,
      data.unitScores.unit5,
      data.answersDetail
    ]);

    return ContentService.createTextOutput(JSON.stringify({ "result": "success" }))
      .setMimeType(ContentService.MimeType.JSON);

  } catch (err) {
    return ContentService.createTextOutput(JSON.stringify({ "result": "error", "error": err.toString() }))
      .setMimeType(ContentService.MimeType.JSON);
  } finally {
    lock.releaseLock();
  }
}
