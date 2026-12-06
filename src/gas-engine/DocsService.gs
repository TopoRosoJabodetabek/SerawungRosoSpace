/**
 * DocsService.gs — Auto-Generate Google Docs saat Artikel Dipublikasikan
 */

function createArticleGoogleDoc(article, imageFileIds) {
  var folderId = getConfigProp('FOLDER_ARTIKEL_GDOCS_ID');
  if (!folderId) {
    throw new Error('FOLDER_ARTIKEL_GDOCS_ID belum diset di Script Properties.');
  }

  var doc = DocumentApp.create('[Artikel] ' + article.judul);
  var body = doc.getBody();

  // Header Livery jika ada
  if (imageFileIds && imageFileIds.liveryId) {
    try {
      var liveryBlob = DriveApp.getFileById(imageFileIds.liveryId).getBlob();
      var img = body.appendImage(liveryBlob);
      img.setWidth(520);
    } catch (err) {
      Logger.log('Gagal insert livery ke GDocs: ' + err.message);
    }
  }

  body.appendParagraph(article.judul).setHeading(DocumentApp.ParagraphHeading.HEADING1);
  body.appendParagraph(
    'Penulis: ' + (article.penulis || 'Admin Toporoso') +
    ' | Tanggal: ' + (article.published_at || new Date().toISOString()) +
    ' | Tags: ' + (article.tags_csv || '-')
  ).setItalic(true);

  body.appendHorizontalRule();

  // Bersihkan tag HTML sederhana untuk isi teks GDocs
  var plainContent = String(article.konten_html || '')
    .replace(/<br\s*\/?>/gi, '\n')
    .replace(/<\/p>/gi, '\n\n')
    .replace(/<[^>]+>/g, '');
  body.appendParagraph(plainContent);

  // Sisipkan hingga 3 foto lampiran artikel
  var photoKeys = ['foto1Id', 'foto2Id', 'foto3Id'];
  photoKeys.forEach(function (key, idx) {
    if (imageFileIds && imageFileIds[key]) {
      try {
        var blob = DriveApp.getFileById(imageFileIds[key]).getBlob();
        body.appendParagraph('Dokumentasi Foto ' + (idx + 1) + ':').setBold(true);
        var pic = body.appendImage(blob);
        pic.setWidth(460);
      } catch (err) {
        Logger.log('Gagal insert ' + key + ': ' + err.message);
      }
    }
  });

  doc.saveAndClose();

  // Pindahkan file GDocs ke folder arsip artikel
  var docFile = DriveApp.getFileById(doc.getId());
  var targetFolder = DriveApp.getFolderById(folderId);
  docFile.moveTo(targetFolder);

  return {
    gdocs_id: doc.getId(),
    gdocs_url: doc.getUrl()
  };
}
