// Shared branded email shell used by customer order and quote confirmations.

const LOGO_URL = 'https://www.soteriaservices.net/assets/soteria-logo-email.png';
const LOGO_WIDTH = 220;
const LOGO_HEIGHT = 165;
const TAGLINE = 'Prepared Today. Protected Tomorrow.';
const REPLY_TO = 'josh@soteriaservices.net';

const COLORS = {
  blue: '#093b76',
  blue2: '#0c4f97',
  ink: '#102033',
  muted: '#607287',
  line: '#d9e3ef',
  soft: '#f5faff',
  white: '#ffffff'
};

function supplierPatterns() {
  return [
    /https?:\/\/(?:www\.)?sostor\.com[^\s<>"']*/gi,
    /SOS Emergency Response Technologies|SOS Technologies/gi,
    /(?:www\.)?sostor\.com/gi
  ];
}

function escapeHtml(value) {
  return String(value == null ? '' : value).replace(/[&<>"']/g, (char) => ({
    '&': '&amp;',
    '<': '&lt;',
    '>': '&gt;',
    '"': '&quot;',
    "'": '&#39;'
  }[char]));
}

function headerSafe(value) {
  return String(value || '').replace(/[\r\n]+/g, ' ').trim();
}

function stripSupplier(value) {
  let text = String(value == null ? '' : value);
  for (const pattern of supplierPatterns()) text = text.replace(pattern, '');
  text = text.replace(/https?:\/\/[^\s<>"']+/gi, '');
  return text
    .replace(/\b(?:supplied|sold|distributed|available)\s+by\b/gi, '')
    .replace(/\s{2,}/g, ' ')
    .replace(/\s+([,.;:])/g, '$1')
    .replace(/^[\s,.;:-]+/g, '')
    .replace(/[\s,;:-]+$/g, '')
    .replace(/\b(?:from|via|through)\s*$/i, '')
    .trim();
}

function stripSupplierMarkup(value) {
  let text = String(value == null ? '' : value);
  for (const pattern of supplierPatterns()) text = text.replace(pattern, '');
  return text;
}

function renderBrandedEmail({ subject, preheader, bannerTitle, bannerText, bannerExtra, rows }) {
  return [
    '<!DOCTYPE html>',
    '<html lang="en">',
    '<head>',
    '<meta http-equiv="Content-Type" content="text/html; charset=utf-8">',
    '<meta name="viewport" content="width=device-width, initial-scale=1.0">',
    '<title>' + escapeHtml(subject) + '</title>',
    '</head>',
    '<body style="margin:0;padding:0;background-color:' + COLORS.soft + ';">',
    '<div style="display:none;font-size:1px;line-height:1px;max-height:0;max-width:0;opacity:0;overflow:hidden;mso-hide:all;">' + preheader + '</div>',
    '<table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" bgcolor="' + COLORS.soft + '" style="background-color:' + COLORS.soft + ';margin:0;padding:0;">',
    '<tr><td align="center" style="padding:24px 12px;">',
    '<!--[if mso]><table role="presentation" width="600" cellpadding="0" cellspacing="0" border="0"><tr><td><![endif]-->',
    '<table role="presentation" width="600" cellpadding="0" cellspacing="0" border="0" style="width:100%;max-width:600px;background-color:' + COLORS.white + ';border:1px solid ' + COLORS.line + ';">',
    '<tr><td align="center" style="padding:28px 32px 24px 32px;background-color:' + COLORS.white + ';">',
    '<img src="' + LOGO_URL + '" width="' + LOGO_WIDTH + '" height="' + LOGO_HEIGHT + '" alt="Soteria Services" style="display:block;width:220px;max-width:100%;height:auto;border:0;outline:none;text-decoration:none;">',
    '</td></tr>',
    '<tr><td bgcolor="' + COLORS.blue + '" style="padding:22px 32px;background-color:' + COLORS.blue + ';font-family:Arial,Helvetica,sans-serif;color:' + COLORS.white + ';">',
    '<div style="font-size:24px;line-height:1.3;font-weight:bold;">' + bannerTitle + '</div>',
    '<div style="margin-top:8px;font-size:15px;line-height:1.5;color:#e5f2ff;">' + bannerText + '</div>',
    bannerExtra || '',
    '</td></tr>',
    ...(rows || []),
    '<tr><td bgcolor="' + COLORS.blue + '" align="center" style="padding:22px 32px;background-color:' + COLORS.blue + ';font-family:Arial,Helvetica,sans-serif;color:' + COLORS.white + ';text-align:center;">',
    '<div style="font-size:16px;font-weight:bold;">Soteria Services</div>',
    '<div style="margin-top:6px;font-size:13px;line-height:1.4;color:#dbeeff;">' + escapeHtml(TAGLINE) + '</div>',
    '</td></tr>',
    '</table>',
    '<!--[if mso]></td></tr></table><![endif]-->',
    '</td></tr></table>',
    '</body></html>'
  ].join('');
}

module.exports = {
  COLORS,
  LOGO_URL,
  LOGO_WIDTH,
  LOGO_HEIGHT,
  TAGLINE,
  REPLY_TO,
  escapeHtml,
  headerSafe,
  supplierPatterns,
  stripSupplier,
  stripSupplierMarkup,
  renderBrandedEmail
};
