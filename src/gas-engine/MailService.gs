/**
 * MailService.gs — Notifikasi Email via Gmail Toporoso
 */

function sendNewMemberNotification(member) {
  var adminEmail = getConfigProp('ADMIN_NOTIFY_EMAIL');
  if (!adminEmail) return;

  var subject = '[Serawung Roso Space] Sahabat Roso Baru: ' + member.nama_lengkap;
  var body =
    'Salam Roso,\n\n' +
    'Ada pendaftaran Sahabat Roso baru melalui Serawung Roso Space:\n' +
    '- Nama Lengkap: ' + member.nama_lengkap + '\n' +
    '- Panggilan: ' + member.nama_panggilan + '\n' +
    '- Email: ' + (member.email || '-') + '\n' +
    '- Asal Daerah: ' + member.asal_daerah + '\n' +
    '- WhatsApp: ' + member.no_whatsapp + '\n' +
    '- Kegiatan: ' + member.kategori_kegiatan + ' (' + member.nama_wadah + ')\n' +
    '- Sumber Kenal: ' + member.sumber_kenal + '\n\n' +
    'Silakan cek Master Google Sheets atau Admin Dashboard untuk melihat detail, doodle, dan rekaman suara.\n';

  MailApp.sendEmail(adminEmail, subject, body);
}

/**
 * Mengirim email konfirmasi otomatis ke pendaftar berisi ringkasan data
 * dan lampiran Kartu Anggota Digital (jika tersedia).
 */
function sendMemberWelcomeEmail(member, kartuBlob) {
  if (!member || !member.email) return;

  var displayName = member.nama_panggilan || member.nama_lengkap || 'Sahabat Roso';
  var subject = 'Selamat Datang di Serawung Roso Space, ' + displayName + '!';
  var logoUrl = 'https://s-roso-space.pages.dev/favicon-emblem.png';
  var portalUrl = 'https://s-roso-space.pages.dev';

  var fortuneRow = '';
  if (member.hero_archetype || member.relic_name) {
    fortuneRow =
      '<tr>' +
      '  <td style="padding: 10px 12px; color: #0F4C81; font-weight: 700; border-bottom: 1px solid #E2E8F0;">Hero &amp; Relic</td>' +
      '  <td style="padding: 10px 12px; color: #062B48; font-weight: 700; border-bottom: 1px solid #E2E8F0;">' +
           (member.hero_archetype || '-') + (member.relic_name ? ' &bull; ' + member.relic_name : '') +
      '  </td>' +
      '</tr>';
  }

  var htmlBody =
    '<div style="background-color: #EAF1F8; padding: 28px 14px; font-family: \'Plus Jakarta Sans\', Arial, sans-serif; color: #062B48;">' +
    '  <div style="max-width: 620px; margin: 0 auto; background-color: #FFFFFF; border-radius: 20px; overflow: hidden; border: 2px solid #FFB61B; box-shadow: 0 12px 32px rgba(11, 39, 70, 0.14);">' +
    '    <!-- Header Full Color Nusantara Ocean Gradient -->' +
    '    <div style="background-color: #0F4C81; background: linear-gradient(135deg, #062B48 0%, #0F4C81 55%, #155E8A 100%); padding: 24px 26px; color: #FFF4D9;">' +
    '      <table role="presentation" style="width: 100%; border-collapse: collapse;">' +
    '        <tr>' +
    '          <td style="width: 64px; vertical-align: middle;">' +
    '            <div style="width: 54px; height: 54px; background-color: #FFFFFF; border-radius: 14px; border: 2px solid #FFB61B; padding: 4px; text-align: center;">' +
    '              <img src="' + logoUrl + '" alt="Logo KSI" width="46" height="46" style="display: block; width: 46px; height: 46px; object-fit: contain; margin: 0 auto;" />' +
    '            </div>' +
    '          </td>' +
    '          <td style="vertical-align: middle; padding-left: 12px;">' +
    '            <span style="display: inline-block; background-color: rgba(255, 182, 27, 0.2); border: 1px solid #FFB61B; color: #FFD447; font-size: 10px; font-weight: 800; letter-spacing: 1.2px; padding: 3px 10px; border-radius: 999px; text-transform: uppercase;">KOMUNITAS SERAWUNG INDONESIA</span>' +
    '            <h2 style="margin: 6px 0 2px; font-size: 20px; font-weight: 800; color: #FFFFFF;">Serawung Roso Space</h2>' +
    '            <p style="margin: 0; font-size: 12px; color: #CBE4F9;">Ruang Bertemu, Berbagi Rasa, dan Bertumbuh Bersama</p>' +
    '          </td>' +
    '        </tr>' +
    '      </table>' +
    '    </div>' +
    '    <!-- Gold Accent Strip -->' +
    '    <div style="height: 4px; background: linear-gradient(90deg, #FFB61B, #FFD447, #20C9C3);"></div>' +
    '    <!-- Body Content -->' +
    '    <div style="padding: 26px; background: linear-gradient(180deg, #FFFFFF 0%, #F8FBFF 100%);">' +
    '      <p style="margin: 0 0 12px; font-size: 16px; color: #062B48;">Salam Roso, <strong style="color: #0F4C81;">' + displayName + '</strong>! &#10024;</p>' +
    '      <p style="margin: 0 0 18px; font-size: 14px; line-height: 1.65; color: #334155;">Terima kasih telah melangkah dan berbagi cerita di <strong>Journey Roso</strong>. Data keanggotaan <strong>Sahabat Roso</strong> Anda telah kami catat bersama Kartu Anggota Digital terlampir:</p>' +
    '      <div style="background-color: #F1F6FC; border: 1px solid #CBD5E1; border-radius: 14px; overflow: hidden; margin-bottom: 20px;">' +
    '        <table style="width: 100%; border-collapse: collapse; font-size: 13px;">' +
    '          <tr><td style="padding: 10px 12px; color: #0F4C81; font-weight: 700; width: 34%; border-bottom: 1px solid #E2E8F0;">ID Anggota</td><td style="padding: 10px 12px; font-family: monospace; font-weight: 800; color: #062B48; border-bottom: 1px solid #E2E8F0;">' + (member.id || '-') + '</td></tr>' +
    '          <tr><td style="padding: 10px 12px; color: #0F4C81; font-weight: 700; border-bottom: 1px solid #E2E8F0;">Nama Lengkap</td><td style="padding: 10px 12px; color: #062B48; font-weight: 600; border-bottom: 1px solid #E2E8F0;">' + (member.nama_lengkap || '-') + '</td></tr>' +
    '          <tr><td style="padding: 10px 12px; color: #0F4C81; font-weight: 700; border-bottom: 1px solid #E2E8F0;">Asal Daerah</td><td style="padding: 10px 12px; color: #062B48; border-bottom: 1px solid #E2E8F0;">' + (member.asal_daerah || '-') + '</td></tr>' +
    '          <tr><td style="padding: 10px 12px; color: #0F4C81; font-weight: 700; border-bottom: 1px solid #E2E8F0;">WhatsApp</td><td style="padding: 10px 12px; color: #0F766E; font-weight: 700; border-bottom: 1px solid #E2E8F0;">' + (member.no_whatsapp || '-') + '</td></tr>' +
    '          <tr><td style="padding: 10px 12px; color: #0F4C81; font-weight: 700; border-bottom: 1px solid #E2E8F0;">Kegiatan</td><td style="padding: 10px 12px; color: #062B48; border-bottom: 1px solid #E2E8F0;">' + (member.kategori_kegiatan || '-') + (member.nama_wadah ? ' &mdash; ' + member.nama_wadah : '') + '</td></tr>' +
               fortuneRow +
    '        </table>' +
    '      </div>' +
    '      <div style="text-align: center; margin: 22px 0 18px;">' +
    (member.kartu_anggota_url
      ? '      <a href="' + member.kartu_anggota_url + '" style="display: inline-block; background-color: #FFB61B; background: linear-gradient(90deg, #FFB61B, #FFD447); color: #062B48; font-weight: 800; font-size: 13px; padding: 12px 22px; border-radius: 12px; text-decoration: none; margin: 4px; box-shadow: 0 4px 12px rgba(255, 182, 27, 0.35);">Lihat Kartu Anggota Digital</a>'
      : '') +
    '        <a href="' + portalUrl + '" style="display: inline-block; background-color: #0F4C81; background: linear-gradient(90deg, #062B48, #124E78); color: #FFFFFF; font-weight: 700; font-size: 13px; padding: 12px 22px; border-radius: 12px; text-decoration: none; margin: 4px;">Kunjungi Portal KSI</a>' +
    '      </div>' +
    '      <div style="border-top: 1px solid #E2E8F0; padding-top: 14px; text-align: center;">' +
    '        <p style="margin: 0; font-size: 12px; font-weight: 700; color: #0F4C81;">Connect. Grow. Belong. &bull; A Community That Grows Together.</p>' +
    '        <p style="margin: 4px 0 0; font-size: 11px; color: #64748B;">Email ini dikirim otomatis oleh sistem Serawung Roso Space (Toporoso).</p>' +
    '      </div>' +
    '    </div>' +
    '  </div>' +
    '</div>';

  var options = {
    htmlBody: htmlBody,
    name: 'Serawung Roso Space (Toporoso)'
  };

  if (kartuBlob) {
    options.attachments = [kartuBlob];
  }

  MailApp.sendEmail(
    member.email,
    subject,
    'Selamat datang di Serawung Roso Space! Data Sahabat Roso Anda telah tersimpan.',
    options
  );
}
