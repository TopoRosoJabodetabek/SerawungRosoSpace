/**
 * SheetService.gs — Operasi CRUD berbasis Skema ke Google Sheets
 */

function appendRowBySchema(sheetName, dataObj) {
  var ss = getMasterSpreadsheet();
  var sheet = ss.getSheetByName(sheetName);
  if (!sheet) {
    throw new Error('Sheet tidak ditemukan: ' + sheetName);
  }

  var schema = SHEET_SCHEMAS[sheetName];
  // Auto-sinkronkan kolom header baru jika sheet sudah ada sebelumnya
  var lastCol = sheet.getLastColumn();
  if (lastCol > 0 && lastCol < schema.length) {
    var missingHeaders = schema.slice(lastCol);
    sheet.getRange(1, lastCol + 1, 1, missingHeaders.length).setValues([missingHeaders]);
  }
  var row = schema.map(function (col) {
    return dataObj[col] !== undefined && dataObj[col] !== null ? dataObj[col] : '';
  });

  sheet.appendRow(row);
  return true;
}

function readSheetAsObjects(sheetName) {
  var ss = getMasterSpreadsheet();
  var sheet = ss.getSheetByName(sheetName);
  if (!sheet) return [];

  var values = sheet.getDataRange().getValues();
  if (values.length <= 1) return [];

  var headers = values[0];
  var result = [];

  for (var i = 1; i < values.length; i++) {
    var rowObj = {};
    for (var j = 0; j < headers.length; j++) {
      rowObj[headers[j]] = values[i][j];
    }
    result.push(rowObj);
  }
  return result;
}

function upsertVisitorStats(statsPayload) {
  var ss = getMasterSpreadsheet();
  var sheet = ss.getSheetByName('Visitor_Stats');
  if (!sheet) return false;

  var tanggal = statsPayload.tanggal || new Date().toISOString().slice(0, 10);
  var values = sheet.getDataRange().getValues();
  var now = new Date().toISOString();

  for (var i = 1; i < values.length; i++) {
    if (String(values[i][0]) === tanggal) {
      sheet.getRange(i + 1, 2, 1, 4).setValues([[
        Number(statsPayload.page_views || 0),
        Number(statsPayload.unique_visitors || 0),
        statsPayload.top_route || '/',
        now
      ]]);
      return true;
    }
  }

  sheet.appendRow([
    tanggal,
    Number(statsPayload.page_views || 0),
    Number(statsPayload.unique_visitors || 0),
    statsPayload.top_route || '/',
    now
  ]);
  return true;
}

function logSheetChange(version, modul, perubahan, oleh) {
  return appendRowBySchema('Changelog', {
    version: version || 'v0.9.1',
    tanggal: new Date().toISOString().slice(0, 10),
    modul: modul || 'SYSTEM',
    perubahan: perubahan || '',
    oleh: oleh || 'System'
  });
}
