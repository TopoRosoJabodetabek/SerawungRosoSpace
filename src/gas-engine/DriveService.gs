/**
 * DriveService.gs — Manajemen Upload Media ke Google Drive
 */

function saveBase64ToDrive(base64Data, fileName, mimeType, folderPropKey) {
  if (!base64Data) return null;

  var folderId = getConfigProp(folderPropKey);
  if (!folderId) {
    throw new Error('Folder ID belum diset untuk property: ' + folderPropKey);
  }

  // Bersihkan prefix data URI jika ada (mis. data:image/webp;base64,...)
  var cleanBase64 = base64Data.indexOf(',') !== -1
    ? base64Data.split(',')[1]
    : base64Data;

  var decoded = Utilities.base64Decode(cleanBase64);
  var blob = Utilities.newBlob(decoded, mimeType, fileName);
  var folder = DriveApp.getFolderById(folderId);
  var file = folder.createFile(blob);

  // Izinkan akses baca publik via link agar bisa dirender di frontend/GDocs
  file.setSharing(DriveApp.Access.ANYONE_WITH_LINK, DriveApp.Permission.VIEW);

  var fileId = file.getId();
  return {
    fileId: fileId,
    url: 'https://drive.google.com/uc?export=view&id=' + fileId,
    webViewUrl: file.getUrl()
  };
}
