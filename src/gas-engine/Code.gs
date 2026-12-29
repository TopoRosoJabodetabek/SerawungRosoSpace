/**
 * Code.gs — Entry Point Web App Google Apps Script Engine
 */

function jsonResponse(payload) {
  return ContentService
    .createTextOutput(JSON.stringify(payload))
    .setMimeType(ContentService.MimeType.JSON);
}

function isAuthorized(secret) {
  var expected = getConfigProp('GAS_SECRET_TOKEN');
  return Boolean(expected && secret && secret === expected);
}

function doGet(e) {
  try {
    var params = (e && e.parameter) ? e.parameter : {};

    // Jika dibuka langsung di browser tanpa parameter action, tampilkan Dashboard.html
    if (!params.action) {
      return HtmlService.createHtmlOutputFromFile('Dashboard')
        .setTitle('Serawung Roso Space • GAS Diagnostic Back Panel')
        .setXFrameOptionsMode(HtmlService.XFrameOptionsMode.ALLOWALL);
    }

    if (!isAuthorized(params.secret)) {
      return jsonResponse({ ok: false, error: 'Unauthorized GAS request' });
    }

    var action = params.action || 'ping';

    if (action === 'ping') {
      return jsonResponse({ ok: true, service: 'Serawung Roso GAS Engine', time: new Date().toISOString() });
    }
    if (action === 'get_articles') {
      var articles = readSheetAsObjects('Articles').filter(function (a) {
        return a.status === 'published';
      });
      return jsonResponse({ ok: true, data: articles.reverse() });
    }
    if (action === 'get_all_articles') {
      var allArticles = readSheetAsObjects('Articles');
      return jsonResponse({ ok: true, data: allArticles.reverse() });
    }
    if (action === 'get_members') {
      var members = readSheetAsObjects('Members');
      return jsonResponse({ ok: true, data: members.reverse() });
    }
    if (action === 'get_config') {
      var configs = readSheetAsObjects('Admin_Config');
      return jsonResponse({ ok: true, data: configs });
    }
    if (action === 'get_stats') {
      var stats = readSheetAsObjects('Visitor_Stats');
      return jsonResponse({ ok: true, data: stats });
    }
    if (action === 'get_roles_data') {
      var usersList = readSheetAsObjects('Admin_Users').map(function (u) {
        return {
          id: u.id,
          username: u.username,
          nama_lengkap: u.nama_lengkap,
          role: u.role,
          status: u.status,
          created_at: u.created_at
        };
      });
      var policiesList = readSheetAsObjects('Role_Policies');
      return jsonResponse({ ok: true, data: { users: usersList, policies: policiesList } });
    }
    if (action === 'get_rosofunding_summary' || action === 'get_rosofunding_kpi') {
      return jsonResponse({ ok: true, data: readRosofundingKpiAndRows() });
    }

    return jsonResponse({ ok: false, error: 'Unknown GET action: ' + action });
  } catch (err) {
    return jsonResponse({ ok: false, error: err.message });
  }
}

function doPost(e) {
  try {
    var raw = (e && e.postData && e.postData.contents) ? e.postData.contents : '{}';
    var body = JSON.parse(raw);

    if (!isAuthorized(body.secret)) {
      return jsonResponse({ ok: false, error: 'Unauthorized GAS request' });
    }

    var action = body.action;

    if (action === 'setup_db') {
      return jsonResponse(setupMasterDatabase());
    }

    if (action === 'register_member') {
      var m = body.member || {};
      var now = new Date().toISOString();
      m.id = m.id || Utilities.getUuid();
      m.created_at = now;
      m.status_verifikasi = m.status_verifikasi || 'Terdaftar';

      // Upload Avatar Profil (.webp) ke Drive dan simpan URL ke avatar_seed
      if (body.avatar_webp_base64 && getConfigProp('FOLDER_KARTU_ANGGOTA_ID')) {
        var avSaved = saveBase64ToDrive(
          body.avatar_webp_base64,
          'avatar_' + m.id + '.webp',
          'image/webp',
          'FOLDER_KARTU_ANGGOTA_ID'
        );
        if (avSaved && avSaved.url) {
          m.avatar_seed = avSaved.url;
        }
      }

      // Upload Doodle Kesan (WebP)
      if (body.doodle_kesan_base64) {
        var dk = saveBase64ToDrive(
          body.doodle_kesan_base64,
          'doodle_kesan_' + m.id + '.webp',
          'image/webp',
          'FOLDER_DOODLE_KESAN_ID'
        );
        m.doodle_kesan_url = dk ? dk.url : '';
      }

      // Upload Doodle Tujuan (WebP)
      if (body.doodle_tujuan_base64) {
        var dt = saveBase64ToDrive(
          body.doodle_tujuan_base64,
          'doodle_tujuan_' + m.id + '.webp',
          'image/webp',
          'FOLDER_DOODLE_TUJUAN_ID'
        );
        m.doodle_tujuan_url = dt ? dt.url : '';
      }

      // Upload Voice Spiritual Audio (WebM/Opus)
      if (body.voice_audio_base64) {
        var va = saveBase64ToDrive(
          body.voice_audio_base64,
          'voice_spiritual_' + m.id + '.webm',
          body.voice_mime_type || 'audio/webm',
          'FOLDER_VOICE_AUDIO_ID'
        );
        m.voice_audio_url = va ? va.url : '';
      }

      // Upload & siapkan attachment Kartu Anggota (PNG/WebP) untuk auto-email
      var kartuBlob = null;
      if (body.kartu_anggota_base64) {
        var cleanKartuB64 = body.kartu_anggota_base64.indexOf(',') !== -1
          ? body.kartu_anggota_base64.split(',')[1]
          : body.kartu_anggota_base64;
        kartuBlob = Utilities.newBlob(
          Utilities.base64Decode(cleanKartuB64),
          body.kartu_mime_type || 'image/png',
          'Kartu_Sahabat_Roso_' + (m.nama_panggilan || m.id) + '.png'
        );
        if (getConfigProp('FOLDER_KARTU_ANGGOTA_ID')) {
          var ka = saveBase64ToDrive(
            body.kartu_anggota_base64,
            'kartu_' + m.id + '.png',
            body.kartu_mime_type || 'image/png',
            'FOLDER_KARTU_ANGGOTA_ID'
          );
          m.kartu_anggota_url = ka ? ka.url : '';
        }
      }

      appendRowBySchema('Members', m);

      try { sendNewMemberNotification(m); } catch (mailErr1) { Logger.log('Admin mail skip: ' + mailErr1.message); }
      try { sendMemberWelcomeEmail(m, kartuBlob); } catch (mailErr2) { Logger.log('Member mail skip: ' + mailErr2.message); }

      return jsonResponse({
        ok: true,
        data: {
          id: m.id,
          doodle_kesan_url: m.doodle_kesan_url || '',
          doodle_tujuan_url: m.doodle_tujuan_url || '',
          voice_audio_url: m.voice_audio_url || '',
          kartu_anggota_url: m.kartu_anggota_url || ''
        }
      });
    }

    if (action === 'update_member_transcript') {
      var mId = String(body.id || '');
      var newTranscript = String(body.transkrip_audio || '');
      if (!mId) return jsonResponse({ ok: false, error: 'ID member wajib diisi' });
      var ssMem = getMasterSpreadsheet();
      var shMem = ssMem.getSheetByName('Members');
      var mRows = shMem.getDataRange().getValues();
      var mHeaders = mRows[0] || [];
      var trCol = mHeaders.indexOf('transkrip_audio') + 1;
      if (trCol <= 0) return jsonResponse({ ok: false, error: 'Kolom transkrip_audio tidak ditemukan' });
      for (var mi = 1; mi < mRows.length; mi++) {
        if (String(mRows[mi][0]) === mId) {
          shMem.getRange(mi + 1, trCol).setValue(newTranscript);
          return jsonResponse({ ok: true, data: { id: mId, transkrip_audio: newTranscript } });
        }
      }
      return jsonResponse({ ok: false, error: 'Member tidak ditemukan' });
    }

    if (action === 'upsert_member') {
      var mem = body.member || {};
      var nowMem = new Date().toISOString();
      var isMemUpdate = Boolean(mem.id);
      mem.id = mem.id || 'SRW-' + Date.now().toString(36).toUpperCase();
      mem.created_at = mem.created_at || nowMem;
      mem.status_verifikasi = mem.status_verifikasi || 'TERDATA';

      var ssUm = getMasterSpreadsheet();
      var shUm = ssUm.getSheetByName('Members');
      var umRows = shUm.getDataRange().getValues();
      var schemaMem = SHEET_SCHEMAS['Members'];
      var updatedMem = false;

      if (isMemUpdate) {
        for (var umi = 1; umi < umRows.length; umi++) {
          if (String(umRows[umi][0]) === String(mem.id)) {
            var newMemRow = schemaMem.map(function (col, cIdx) {
              return mem[col] !== undefined && mem[col] !== null ? mem[col] : umRows[umi][cIdx];
            });
            shUm.getRange(umi + 1, 1, 1, schemaMem.length).setValues([newMemRow]);
            updatedMem = true;
            break;
          }
        }
      }

      if (!updatedMem) {
        appendRowBySchema('Members', mem);
      }

      return jsonResponse({ ok: true, data: mem });
    }

    if (action === 'delete_member') {
      var delMemId = String(body.id || '');
      if (!delMemId) return jsonResponse({ ok: false, error: 'ID member wajib diisi' });
      var ssDm = getMasterSpreadsheet();
      var shDm = ssDm.getSheetByName('Members');
      var dmRows = shDm.getDataRange().getValues();
      for (var dmi = 1; dmi < dmRows.length; dmi++) {
        if (String(dmRows[dmi][0]) === delMemId) {
          shDm.deleteRow(dmi + 1);
          return jsonResponse({ ok: true });
        }
      }
      return jsonResponse({ ok: false, error: 'Sahabat Roso tidak ditemukan' });
    }

    if (action === 'publish_article') {
      var art = body.article || {};
      var nowArt = new Date().toISOString();
      var isUpdate = Boolean(art.id);
      art.id = art.id || Utilities.getUuid();
      art.published_at = art.published_at || nowArt;
      art.updated_at = nowArt;
      art.status = art.status || 'published';
      art.views_count = art.views_count || 0;

      var imageFileIds = {};

      if (body.livery_base64) {
        var liv = saveBase64ToDrive(
          body.livery_base64,
          'livery_' + art.id + '.webp',
          'image/webp',
          'FOLDER_ARTIKEL_LIVERY_ID'
        );
        art.livery_url = liv.url;
        imageFileIds.liveryId = liv.fileId;
      }

      var fotoFields = ['foto_1', 'foto_2', 'foto_3'];
      fotoFields.forEach(function (fKey, idx) {
        var b64 = body[fKey + '_base64'];
        if (b64) {
          var saved = saveBase64ToDrive(
            b64,
            fKey + '_' + art.id + '.webp',
            'image/webp',
            'FOLDER_ARTIKEL_FOTO_ID'
          );
          art[fKey + '_url'] = saved.url;
          imageFileIds['foto' + (idx + 1) + 'Id'] = saved.fileId;
        }
      });

      // Selalu generate Google Docs jika belum ada (atau jika artikel baru)
      if (!art.gdocs_url) {
        var gdoc = createArticleGoogleDoc(art, imageFileIds);
        art.gdocs_id = gdoc.gdocs_id;
        art.gdocs_url = gdoc.gdocs_url;
      }

      var ssArt = getMasterSpreadsheet();
      var shArt = ssArt.getSheetByName('Articles');
      var artRows = shArt.getDataRange().getValues();
      var updatedRow = false;

      if (isUpdate) {
        var schemaArt = SHEET_SCHEMAS['Articles'];
        for (var ai = 1; ai < artRows.length; ai++) {
          if (String(artRows[ai][0]) === String(art.id)) {
            var newRow = schemaArt.map(function (col, cIdx) {
              return art[col] !== undefined && art[col] !== null ? art[col] : artRows[ai][cIdx];
            });
            shArt.getRange(ai + 1, 1, 1, schemaArt.length).setValues([newRow]);
            updatedRow = true;
            break;
          }
        }
      }

      if (!updatedRow) {
        appendRowBySchema('Articles', art);
      }

      return jsonResponse({ ok: true, data: art });
    }

    if (action === 'toggle_article_status') {
      var artId = String(body.id || '');
      var nextStatus = String(body.status || 'hidden');
      var ssTog = getMasterSpreadsheet();
      var shTog = ssTog.getSheetByName('Articles');
      var tRows = shTog.getDataRange().getValues();
      var headersTog = tRows[0] || [];
      var statusCol = headersTog.indexOf('status') + 1;
      var updCol = headersTog.indexOf('updated_at') + 1;
      for (var ti = 1; ti < tRows.length; ti++) {
        if (String(tRows[ti][0]) === artId) {
          if (statusCol > 0) shTog.getRange(ti + 1, statusCol).setValue(nextStatus);
          if (updCol > 0) shTog.getRange(ti + 1, updCol).setValue(new Date().toISOString());
          return jsonResponse({ ok: true });
        }
      }
      return jsonResponse({ ok: false, error: 'Artikel tidak ditemukan' });
    }

    if (action === 'delete_article') {
      var delArtId = String(body.id || '');
      var ssDelA = getMasterSpreadsheet();
      var shDelA = ssDelA.getSheetByName('Articles');
      var dArtRows = shDelA.getDataRange().getValues();
      for (var dai = 1; dai < dArtRows.length; dai++) {
        if (String(dArtRows[dai][0]) === delArtId) {
          shDelA.deleteRow(dai + 1);
          return jsonResponse({ ok: true });
        }
      }
      return jsonResponse({ ok: false, error: 'Artikel tidak ditemukan' });
    }

    if (action === 'increment_article_view') {
      var vSlug = String(body.slug || '');
      var ssV = getMasterSpreadsheet();
      var shV = ssV.getSheetByName('Articles');
      var vRows = shV.getDataRange().getValues();
      var hV = vRows[0] || [];
      var slugCol = hV.indexOf('slug');
      var viewCol = hV.indexOf('views_count') + 1;
      for (var vi = 1; vi < vRows.length; vi++) {
        if (String(vRows[vi][slugCol]) === vSlug && viewCol > 0) {
          var curViews = Number(vRows[vi][viewCol - 1] || 0);
          shV.getRange(vi + 1, viewCol).setValue(curViews + 1);
          return jsonResponse({ ok: true, views_count: curViews + 1 });
        }
      }
      return jsonResponse({ ok: false });
    }

    if (action === 'seed_dummy_articles') {
      var dummies = body.articles || [];
      var existingSlugs = readSheetAsObjects('Articles').map(function (a) { return String(a.slug); });
      var added = 0;
      dummies.forEach(function (d) {
        if (existingSlugs.indexOf(String(d.slug)) === -1) {
          d.id = d.id || Utilities.getUuid();
          d.status = d.status || 'published';
          d.views_count = d.views_count || 0;
          d.updated_at = new Date().toISOString();
          var gdocD = createArticleGoogleDoc(d, {});
          d.gdocs_id = gdocD.gdocs_id;
          d.gdocs_url = gdocD.gdocs_url;
          appendRowBySchema('Articles', d);
          added++;
        }
      });
      return jsonResponse({ ok: true, added: added });
    }

    if (action === 'sync_stats') {
      upsertVisitorStats(body.stats || {});
      return jsonResponse({ ok: true });
    }

    if (action === 'upsert_admin_config') {
      var cfgKey = String(body.config_key || '').trim();
      var cfgVal = String(body.config_value || '');
      var cfgDesc = String(body.description || '');
      if (!cfgKey) return jsonResponse({ ok: false, error: 'config_key wajib diisi' });

      var ssCfg = getMasterSpreadsheet();
      var shCfg = ssCfg.getSheetByName('Admin_Config');
      var cfgRows = shCfg.getDataRange().getValues();
      var nowCfg = new Date().toISOString();
      var foundCfg = false;

      for (var ci = 1; ci < cfgRows.length; ci++) {
        if (String(cfgRows[ci][0]) === cfgKey) {
          shCfg.getRange(ci + 1, 2, 1, 3).setValues([[cfgVal, cfgDesc || cfgRows[ci][2], nowCfg]]);
          foundCfg = true;
          break;
        }
      }
      if (!foundCfg) {
        shCfg.appendRow([cfgKey, cfgVal, cfgDesc || 'Konfigurasi sistem', nowCfg]);
      }
      return jsonResponse({ ok: true });
    }

    if (action === 'upload_card_template') {
      var tplBase64 = String(body.image_base64 || '');
      if (!tplBase64) return jsonResponse({ ok: false, error: 'Gambar template wajib diisi' });

      if (!getConfigProp('FOLDER_TEMPLATE_KARTU_ID')) {
        var rootIdTpl = getConfigProp(PROP_KEYS.ROOT_DRIVE_FOLDER_ID) || DEFAULT_ROOT_DRIVE_FOLDER_ID;
        var rootTpl = DriveApp.getFolderById(rootIdTpl);
        var fRegTpl = getOrCreateSubFolder(rootTpl, FOLDER_NAMES.REGISTRASI_ROOT);
        var fTplFolder = getOrCreateSubFolder(fRegTpl, FOLDER_NAMES.TEMPLATE_KARTU);
        PropertiesService.getScriptProperties().setProperty('FOLDER_TEMPLATE_KARTU_ID', fTplFolder.getId());
      }

      var savedTpl = saveBase64ToDrive(
        tplBase64,
        'template_kartu_ksi_' + Date.now() + '.webp',
        body.mime_type || 'image/webp',
        'FOLDER_TEMPLATE_KARTU_ID'
      );
      if (!savedTpl || !savedTpl.url) {
        return jsonResponse({ ok: false, error: 'Gagal menyimpan template ke Google Drive' });
      }

      var ssTpl = getMasterSpreadsheet();
      var shTpl = ssTpl.getSheetByName('Admin_Config');
      var tplRows = shTpl.getDataRange().getValues();
      var nowTpl = new Date().toISOString();
      var foundTpl = false;
      for (var ti = 1; ti < tplRows.length; ti++) {
        if (String(tplRows[ti][0]) === 'card_template_url') {
          shTpl.getRange(ti + 1, 2, 1, 3).setValues([[savedTpl.url, 'URL gambar template Kartu ID Membership KSI di Google Drive', nowTpl]]);
          foundTpl = true;
          break;
        }
      }
      if (!foundTpl) {
        shTpl.appendRow(['card_template_url', savedTpl.url, 'URL gambar template Kartu ID Membership KSI di Google Drive', nowTpl]);
      }

      return jsonResponse({ ok: true, data: { url: savedTpl.url, fileId: savedTpl.fileId } });
    }

    if (action === 'verify_user') {
      var uName = String(body.username || '').trim();
      var uPass = String(body.password || '');
      var users = readSheetAsObjects('Admin_Users');
      for (var uIdx = 0; uIdx < users.length; uIdx++) {
        var u = users[uIdx];
        if (
          String(u.username) === uName &&
          String(u.password) === uPass &&
          String(u.status || 'active').toLowerCase() === 'active'
        ) {
          return jsonResponse({
            ok: true,
            data: {
              id: u.id,
              username: u.username,
              nama_lengkap: u.nama_lengkap,
              role: u.role || 'editor'
            }
          });
        }
      }
      return jsonResponse({ ok: false, error: 'Username atau password tidak cocok' });
    }

    if (action === 'upsert_user') {
      var userIn = body.user || {};
      var ssUser = getMasterSpreadsheet();
      var shUser = ssUser.getSheetByName('Admin_Users');
      var uRows = shUser.getDataRange().getValues();
      var nowU = new Date().toISOString().slice(0, 10);
      var targetId = userIn.id || ('USR-' + Date.now().toString(36).toUpperCase());
      var updatedU = false;

      for (var ui = 1; ui < uRows.length; ui++) {
        if (String(uRows[ui][0]) === String(targetId) || String(uRows[ui][1]) === String(userIn.username)) {
          var keepPass = userIn.password ? userIn.password : uRows[ui][2];
          shUser.getRange(ui + 1, 1, 1, 7).setValues([[
            uRows[ui][0],
            userIn.username || uRows[ui][1],
            keepPass,
            userIn.nama_lengkap || uRows[ui][3],
            userIn.role || uRows[ui][4],
            userIn.status || uRows[ui][5],
            uRows[ui][6] || nowU
          ]]);
          updatedU = true;
          break;
        }
      }
      if (!updatedU) {
        shUser.appendRow([
          targetId,
          userIn.username,
          userIn.password || 'toporoso2026',
          userIn.nama_lengkap || userIn.username,
          userIn.role || 'editor',
          userIn.status || 'active',
          nowU
        ]);
      }
      return jsonResponse({ ok: true, data: { id: targetId } });
    }

    if (action === 'delete_user') {
      var delId = String(body.id || '');
      var ssDel = getMasterSpreadsheet();
      var shDel = ssDel.getSheetByName('Admin_Users');
      var dRows = shDel.getDataRange().getValues();
      for (var di = 1; di < dRows.length; di++) {
        if (String(dRows[di][0]) === delId) {
          shDel.deleteRow(di + 1);
          return jsonResponse({ ok: true });
        }
      }
      return jsonResponse({ ok: false, error: 'User tidak ditemukan' });
    }

    if (action === 'upsert_policy') {
      var pol = body.policy || {};
      var ssPol = getMasterSpreadsheet();
      var shPol = ssPol.getSheetByName('Role_Policies');
      var pRows = shPol.getDataRange().getValues();
      var nowP = new Date().toISOString().slice(0, 10);
      var roleName = String(pol.role || '').trim().toLowerCase();
      if (!roleName) return jsonResponse({ ok: false, error: 'Nama role wajib diisi' });

      var foundP = false;
      for (var pi = 1; pi < pRows.length; pi++) {
        if (String(pRows[pi][0]).toLowerCase() === roleName) {
          shPol.getRange(pi + 1, 1, 1, 6).setValues([[
            roleName,
            String(Boolean(pol.can_view_members)),
            String(Boolean(pol.can_publish_articles)),
            String(Boolean(pol.can_manage_roles)),
            String(Boolean(pol.can_view_rosofunding)),
            nowP
          ]]);
          foundP = true;
          break;
        }
      }
      if (!foundP) {
        shPol.appendRow([
          roleName,
          String(Boolean(pol.can_view_members)),
          String(Boolean(pol.can_publish_articles)),
          String(Boolean(pol.can_manage_roles)),
          String(Boolean(pol.can_view_rosofunding)),
          nowP
        ]);
      }
      return jsonResponse({ ok: true });
    }

    if (action === 'upsert_admin_config') {
      var cfgKey = String(body.config_key || '').trim();
      var cfgVal = String(body.config_value || '');
      var cfgDesc = String(body.description || '');
      if (!cfgKey) return jsonResponse({ ok: false, error: 'config_key wajib diisi' });

      var ssCfg = getMasterSpreadsheet();
      var shCfg = ssCfg.getSheetByName('Admin_Config');
      var cfgRows = shCfg.getDataRange().getValues();
      var nowCfg = new Date().toISOString();
      var foundCfg = false;

      for (var ci = 1; ci < cfgRows.length; ci++) {
        if (String(cfgRows[ci][0]) === cfgKey) {
          shCfg.getRange(ci + 1, 2, 1, 3).setValues([[cfgVal, cfgDesc || cfgRows[ci][2], nowCfg]]);
          foundCfg = true;
          break;
        }
      }
      if (!foundCfg) {
        shCfg.appendRow([cfgKey, cfgVal, cfgDesc || 'Konfigurasi sistem', nowCfg]);
      }
      return jsonResponse({ ok: true });
    }

    return jsonResponse({ ok: false, error: 'Unknown POST action: ' + action });
  } catch (err) {
    return jsonResponse({ ok: false, error: err.message });
  }
}

/**
 * ============================================================================
 * SERVER-SIDE FUNCTIONS UNTUK Dashboard.html (google.script.run)
 * ============================================================================
 */

function diagLogin(username, password) {
  var uName = String(username || '').trim();
  var uPass = String(password || '');
  var users = readSheetAsObjects('Admin_Users');
  for (var i = 0; i < users.length; i++) {
    var u = users[i];
    if (
      String(u.username) === uName &&
      String(u.password) === uPass &&
      String(u.status || 'active').toLowerCase() === 'active'
    ) {
      return {
        ok: true,
        user: {
          id: u.id,
          username: u.username,
          nama_lengkap: u.nama_lengkap,
          role: u.role || 'editor'
        }
      };
    }
  }
  return { ok: false, error: 'Username atau password tidak cocok di tab Admin_Users.' };
}

function probeUrlLatency(label, url) {
  var start = Date.now();
  try {
    var res = UrlFetchApp.fetch(url, { muteHttpExceptions: true });
    var ms = Date.now() - start;
    var code = res.getResponseCode();
    return {
      label: label,
      url: url,
      ok: code >= 200 && code < 400,
      status: code,
      latencyMs: ms,
      snippet: res.getContentText().slice(0, 140)
    };
  } catch (err) {
    return {
      label: label,
      url: url,
      ok: false,
      status: 0,
      latencyMs: Date.now() - start,
      snippet: err.message
    };
  }
}

function runFullDiagnostics() {
  var endpoints = [
    probeUrlLatency('Cloudflare Workers Root', 'https://serawung-roso-backend.toporoso-jabodetabek-hq.workers.dev/'),
    probeUrlLatency('Workers -> GAS (/api/articles)', 'https://serawung-roso-backend.toporoso-jabodetabek-hq.workers.dev/api/articles'),
    probeUrlLatency('Workers KV (/api/stats)', 'https://serawung-roso-backend.toporoso-jabodetabek-hq.workers.dev/api/stats'),
    probeUrlLatency('Cloudflare Pages Frontend', 'https://s-roso-space.pages.dev/')
  ];

  var ss = getMasterSpreadsheet();
  var sheetsInfo = Object.keys(SHEET_SCHEMAS).map(function (name) {
    var sh = ss.getSheetByName(name);
    return {
      name: name,
      exists: Boolean(sh),
      rows: sh ? Math.max(0, sh.getLastRow() - 1) : 0
    };
  });

  var props = PropertiesService.getScriptProperties().getProperties();
  var propKeys = [
    'GAS_SECRET_TOKEN',
    'MASTER_SHEET_ID',
    'ROOT_DRIVE_FOLDER_ID',
    'FOLDER_DOODLE_KESAN_ID',
    'FOLDER_VOICE_AUDIO_ID',
    'FOLDER_ARTIKEL_GDOCS_ID',
    'ADMIN_NOTIFY_EMAIL'
  ];
  var propsStatus = propKeys.map(function (k) {
    return { key: k, configured: Boolean(props[k]) };
  });

  var changelog = readSheetAsObjects('Changelog').slice(-10).reverse();

  return {
    ok: true,
    checkedAt: new Date().toISOString(),
    endpoints: endpoints,
    sheets: sheetsInfo,
    props: propsStatus,
    changelog: changelog
  };
}

function appendBacklogEntry(modul, perubahan, oleh) {
  logSheetChange('v0.9.3-diag', modul || 'BACKLOG', perubahan, oleh || 'BackPanel');
  return { ok: true };
}

function runSetupAllFromPanel() {
  return setupAll();
}

function parseNumericIdr(val) {
  if (typeof val === 'number') return val;
  var cleaned = String(val || '').replace(/[^0-9,-]/g, '').replace(',', '.');
  var num = parseFloat(cleaned);
  return isNaN(num) ? 0 : num;
}

function getRosofundingSheetIdFromConfig() {
  var configs = readSheetAsObjects('Admin_Config');
  for (var i = 0; i < configs.length; i++) {
    if (String(configs[i].config_key) === 'Rosofunding_Dbase' && configs[i].config_value) {
      var raw = String(configs[i].config_value);
      var m = raw.match(/\/d\/([a-zA-Z0-9-_]+)/);
      return m ? m[1] : raw;
    }
  }
  return getConfigProp('ROSOFUNDING_SHEET_ID') || '1SI8ZrOj9gdY5qrhTohzu0kyFb6VO5k4c5KpTxhWV7YM';
}

function readRosofundingKpiAndRows() {
  var rfId = getRosofundingSheetIdFromConfig();
  var rfSs = SpreadsheetApp.openById(rfId);
  var allSheets = rfSs.getSheets();
  var cashflowSheet = rfSs.getSheetByName('Cashflow') || allSheets[0];
  var journalSheet = rfSs.getSheetByName('Main_Journal');

  for (var s = 0; s < allSheets.length; s++) {
    if (String(allSheets[s].getSheetId()) === '1740867194') {
      cashflowSheet = allSheets[s];
      break;
    }
  }

  var vals = cashflowSheet ? cashflowSheet.getDataRange().getValues() : [];
  var headers = vals.length > 0 ? vals[0] : [];
  var rows = [];
  var totalDonasi = 0;
  var saldoKas = 0;

  for (var r = 1; r < vals.length; r++) {
    var obj = {};
    var rowHasData = false;
    for (var c = 0; c < headers.length; c++) {
      var h = String(headers[c] || 'col_' + c).trim();
      var cellVal = vals[r][c];
      if (cellVal !== '' && cellVal !== null && cellVal !== undefined) rowHasData = true;
      obj[h] = cellVal;
    }
    if (!rowHasData) continue;
    rows.push(obj);

    var kat = String(obj['Kategori'] || '').toLowerCase();
    var nom = parseNumericIdr(obj['Nominal']);
    if (kat.indexOf('pemasukan') !== -1 && nom > 0) {
      totalDonasi += nom;
    }
    if (obj['Saldo'] !== '' && obj['Saldo'] !== null && obj['Saldo'] !== undefined) {
      saldoKas = parseNumericIdr(obj['Saldo']);
    }
  }

  // Hitung jumlah donatur dari tab Main_Journal (baris data non-kosong)
  var jumlahDonatur = 0;
  if (journalSheet) {
    var jVals = journalSheet.getDataRange().getValues();
    for (var jr = 1; jr < jVals.length; jr++) {
      if (jVals[jr][0] !== '' && jVals[jr][0] !== null) {
        jumlahDonatur++;
      }
    }
  }

  return {
    connected: true,
    sheetId: rfId,
    sheetName: cashflowSheet ? cashflowSheet.getName() : '-',
    totalDonasi: totalDonasi,
    saldoKas: saldoKas,
    jumlahDonatur: jumlahDonatur || rows.length,
    totalTransaksi: rows.length,
    recentRows: rows.slice(-20).reverse()
  };
}
