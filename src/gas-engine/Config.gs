/**
 * Config.gs — Fungsi Helper ScriptProperties, Setup Folder Drive, & Setup Master Database
 * Konstanta utama didefinisikan di Constants.gs.
 */

function getConfigProp(key) {
  return PropertiesService.getScriptProperties().getProperty(key) || '';
}

function getMasterSpreadsheet() {
  var sheetId = getConfigProp(PROP_KEYS.MASTER_SHEET_ID) || DEFAULT_MASTER_SHEET_ID;
  return SpreadsheetApp.openById(sheetId);
}

function getOrCreateSubFolder(parentFolder, name) {
  var iter = parentFolder.getFoldersByName(name);
  if (iter.hasNext()) {
    return iter.next();
  }
  return parentFolder.createFolder(name);
}

/**
 * Membuat seluruh Folder Tree di Google Drive Storage_Toporoso_Space
 * dan langsung menyimpan Folder ID-nya ke Script Properties.
 */
function setupDriveFolders() {
  var rootId = getConfigProp(PROP_KEYS.ROOT_DRIVE_FOLDER_ID) || DEFAULT_ROOT_DRIVE_FOLDER_ID;
  var root = DriveApp.getFolderById(rootId);

  var fReg = getOrCreateSubFolder(root, FOLDER_NAMES.REGISTRASI_ROOT);
  var fDoodleKesan = getOrCreateSubFolder(fReg, FOLDER_NAMES.DOODLE_KESAN);
  var fDoodleTujuan = getOrCreateSubFolder(fReg, FOLDER_NAMES.DOODLE_TUJUAN);
  var fVoice = getOrCreateSubFolder(fReg, FOLDER_NAMES.VOICE_AUDIO);
  var fKartu = getOrCreateSubFolder(fReg, FOLDER_NAMES.KARTU_ANGGOTA);
  var fTemplateKartu = getOrCreateSubFolder(fReg, FOLDER_NAMES.TEMPLATE_KARTU);

  var fArt = getOrCreateSubFolder(root, FOLDER_NAMES.ARTIKEL_ROOT);
  var fGDocs = getOrCreateSubFolder(fArt, FOLDER_NAMES.ARTIKEL_GDOCS);
  var fLivery = getOrCreateSubFolder(fArt, FOLDER_NAMES.ARTIKEL_LIVERY);
  var fFoto = getOrCreateSubFolder(fArt, FOLDER_NAMES.ARTIKEL_FOTO);

  var fRoso = getOrCreateSubFolder(root, FOLDER_NAMES.ROSOFUNDING);
  var fBackup = getOrCreateSubFolder(root, FOLDER_NAMES.BACKUPS);

  PropertiesService.getScriptProperties().setProperties({
    ROOT_DRIVE_FOLDER_ID: rootId,
    MASTER_SHEET_ID: getConfigProp(PROP_KEYS.MASTER_SHEET_ID) || DEFAULT_MASTER_SHEET_ID,
    FOLDER_DOODLE_KESAN_ID: fDoodleKesan.getId(),
    FOLDER_DOODLE_TUJUAN_ID: fDoodleTujuan.getId(),
    FOLDER_VOICE_AUDIO_ID: fVoice.getId(),
    FOLDER_KARTU_ANGGOTA_ID: fKartu.getId(),
    FOLDER_TEMPLATE_KARTU_ID: fTemplateKartu.getId(),
    FOLDER_ARTIKEL_GDOCS_ID: fGDocs.getId(),
    FOLDER_ARTIKEL_LIVERY_ID: fLivery.getId(),
    FOLDER_ARTIKEL_FOTO_ID: fFoto.getId(),
    FOLDER_ROSOFUNDING_ID: fRoso.getId(),
    FOLDER_BACKUPS_ID: fBackup.getId()
  });

  Logger.log('Seluruh Folder Tree Drive berhasil disinkronkan ke Script Properties.');
  return {
    status: 'ok',
    folders: {
      DOODLE_KESAN: fDoodleKesan.getId(),
      DOODLE_TUJUAN: fDoodleTujuan.getId(),
      VOICE_AUDIO: fVoice.getId(),
      KARTU_ANGGOTA: fKartu.getId(),
      TEMPLATE_KARTU: fTemplateKartu.getId(),
      ARTIKEL_GDOCS: fGDocs.getId(),
      ARTIKEL_LIVERY: fLivery.getId(),
      ARTIKEL_FOTO: fFoto.getId(),
      ROSOFUNDING: fRoso.getId(),
      BACKUPS: fBackup.getId()
    }
  };
}

/**
 * Membuat seluruh Tab, Header, Styling, dan Default Admin_Config di Google Sheets.
 */
function setupMasterDatabase() {
  var ss = getMasterSpreadsheet();
  var now = new Date().toISOString();

  Object.keys(SHEET_SCHEMAS).forEach(function (sheetName) {
    var headers = SHEET_SCHEMAS[sheetName];
    var sheet = ss.getSheetByName(sheetName);
    if (!sheet) {
      sheet = ss.insertSheet(sheetName);
    }

    var headerRange = sheet.getRange(1, 1, 1, headers.length);
    headerRange.setValues([headers]);
    headerRange
      .setFontWeight('bold')
      .setBackground('#0f172a')
      .setFontColor('#f8fafc')
      .setHorizontalAlignment('center');
    sheet.setFrozenRows(1);

    for (var i = 1; i <= headers.length; i++) {
      sheet.autoResizeColumn(i);
    }
  });

  var configSheet = ss.getSheetByName('Admin_Config');
  if (configSheet.getLastRow() <= 1) {
    var rows = DEFAULT_ADMIN_CONFIG.map(function (item) {
      return [item[0], item[1], item[2], now];
    });
    configSheet.getRange(2, 1, rows.length, 4).setValues(rows);
  } else {
    // Pastikan key baru seperti Rosofunding_Dbase ikut ditambahkan jika belum ada
    var existingKeys = configSheet.getRange(2, 1, configSheet.getLastRow() - 1, 1).getValues().map(function (r) {
      return String(r[0]);
    });
    DEFAULT_ADMIN_CONFIG.forEach(function (item) {
      if (existingKeys.indexOf(item[0]) === -1) {
        configSheet.appendRow([item[0], item[1], item[2], now]);
      }
    });
  }

  var usersSheet = ss.getSheetByName('Admin_Users');
  if (usersSheet && usersSheet.getLastRow() <= 1) {
    usersSheet.getRange(2, 1, DEFAULT_ADMIN_USERS.length, 7).setValues(DEFAULT_ADMIN_USERS);
  }

  var policiesSheet = ss.getSheetByName('Role_Policies');
  if (policiesSheet && policiesSheet.getLastRow() <= 1) {
    policiesSheet.getRange(2, 1, DEFAULT_ROLE_POLICIES.length, 6).setValues(DEFAULT_ROLE_POLICIES);
  }

  var changelogSheet = ss.getSheetByName('Changelog');
  if (changelogSheet && changelogSheet.getLastRow() <= 1) {
    changelogSheet.getRange(2, 1, DEFAULT_CHANGELOG.length, 5).setValues(DEFAULT_CHANGELOG);
  }

  Logger.log('Setup Master Database Serawung Roso Space selesai.');
  return { status: 'ok', message: 'Master Database & Headers berhasil disiapkan.' };
}

function setupAll() {
  var foldersRes = setupDriveFolders();
  var dbRes = setupMasterDatabase();
  return { folders: foldersRes, database: dbRes };
}
