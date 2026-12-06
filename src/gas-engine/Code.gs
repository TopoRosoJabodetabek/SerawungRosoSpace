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
      sendNewMemberNotification(m);
      sendMemberWelcomeEmail(m, kartuBlob);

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

    if (action === 'publish_article') {
      var art = body.article || {};
      var nowArt = new Date().toISOString();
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

      var gdoc = createArticleGoogleDoc(art, imageFileIds);
      art.gdocs_id = gdoc.gdocs_id;
      art.gdocs_url = gdoc.gdocs_url;

      appendRowBySchema('Articles', art);

      return jsonResponse({ ok: true, data: art });
    }

    if (action === 'sync_stats') {
      upsertVisitorStats(body.stats || {});
      return jsonResponse({ ok: true });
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
