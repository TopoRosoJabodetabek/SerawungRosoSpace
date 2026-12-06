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

  var subject = 'Selamat Datang di Serawung Roso Space, ' + (member.nama_panggilan || member.nama_lengkap) + '!';
  var htmlBody =
    '<div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto; color: #1e293b; line-height: 1.6;">' +
    '  <div style="background: linear-gradient(135deg, #0f172a, #1e293b); color: #f8fafc; padding: 24px; border-radius: 12px 12px 0 0;">' +
    '    <h2 style="margin: 0;">Serawung Roso Space</h2>' +
    '    <p style="margin: 4px 0 0; opacity: 0.85;">Komunitas Serawung Indonesia / Toporoso</p>' +
    '  </div>' +
    '  <div style="padding: 24px; border: 1px solid #e2e8f0; border-top: none; border-radius: 0 0 12px 12px;">' +
    '    <p>Salam Roso, <strong>' + (member.nama_panggilan || member.nama_lengkap) + '</strong>!</p>' +
    '    <p>Terima kasih telah melangkah dan berbagi cerita di <strong>Journey Roso</strong>. Data keanggotaan Sahabat Roso Anda telah kami catat:</p>' +
    '    <table style="width: 100%; border-collapse: collapse; margin: 16px 0; font-size: 14px;">' +
    '      <tr><td style="padding: 6px 0; color: #64748b;">ID Anggota</td><td style="padding: 6px 0;"><strong>' + (member.id || '-') + '</strong></td></tr>' +
    '      <tr><td style="padding: 6px 0; color: #64748b;">Nama Lengkap</td><td style="padding: 6px 0;">' + (member.nama_lengkap || '-') + '</td></tr>' +
    '      <tr><td style="padding: 6px 0; color: #64748b;">Asal Daerah</td><td style="padding: 6px 0;">' + (member.asal_daerah || '-') + '</td></tr>' +
    '      <tr><td style="padding: 6px 0; color: #64748b;">WhatsApp</td><td style="padding: 6px 0;">' + (member.no_whatsapp || '-') + '</td></tr>' +
    '      <tr><td style="padding: 6px 0; color: #64748b;">Kegiatan</td><td style="padding: 6px 0;">' + (member.kategori_kegiatan || '-') + (member.nama_wadah ? ' — ' + member.nama_wadah : '') + '</td></tr>' +
    '    </table>' +
    (member.kartu_anggota_url
      ? '<p><a href="' + member.kartu_anggota_url + '" style="display: inline-block; background: #0f172a; color: #ffffff; padding: 10px 18px; border-radius: 8px; text-decoration: none;">Lihat Kartu Anggota Digital</a></p>'
      : '') +
    '    <p style="font-size: 13px; color: #64748b; margin-top: 24px;">Email ini dikirim otomatis oleh sistem Serawung Roso Space (Toporoso).</p>' +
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
