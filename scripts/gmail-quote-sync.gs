/**
 * Google Apps Script: Auto-ingest "Quote of the Day" emails from Gmail into Srila Sripada Vani backend.
 *
 * Setup:
 * 1. Open https://script.google.com -> New Project -> Paste this code.
 * 2. Update BACKEND_URL to your public HTTPS backend URL (e.g., https://your-backend.onrender.com).
 * 3. Add a Time-driven Trigger (Triggers -> Add Trigger -> syncDailyQuoteEmails -> Every 15 minutes or Daily at 8:30 AM).
 */

const BACKEND_URL = 'https://YOUR_BACKEND_URL_HERE';
const ADMIN_EMAIL = 'admin@amrtavani.org';
const ADMIN_PASSWORD = 'AmrtavaniDev2026!';
const GMAIL_QUERY = 'is:unread from:info@tdsingh.org subject:"Quote of the day"';

function syncDailyQuoteEmails() {
  const threads = GmailApp.search(GMAIL_QUERY, 0, 5);
  if (!threads.length) return;

  const token = loginAdmin_();
  if (!token) throw new Error('Admin login failed');

  for (const thread of threads) {
    const messages = thread.getMessages();
    const msg = messages[messages.length - 1];
    const body = msg.getPlainBody() || '';

    // Extract first quoted sentence or first non-empty paragraph
    const quoteMatch = body.match(/[""]([^""\n]{15,500})[""]/);
    const exactQuote = quoteMatch
      ? quoteMatch[1].trim()
      : body.split(/\r?\n/).map(l => l.trim()).filter(l => l.length > 20)[0] || '';

    if (!exactQuote) continue;

    // Upload first image attachment if present
    let photoUrl = null;
    const attachments = msg.getAttachments();
    for (const att of attachments) {
      if ((att.getContentType() || '').startsWith('image/')) {
        photoUrl = uploadMedia_(token, att);
        break;
      }
    }

    // Create & publish quotation
    createQuotation_(token, exactQuote, msg.getDate(), photoUrl);
    msg.markRead();
  }
}

function loginAdmin_() {
  const res = UrlFetchApp.fetch(BACKEND_URL + '/api/v1/admin/auth/login', {
    method: 'post',
    contentType: 'application/json',
    payload: JSON.stringify({ email: ADMIN_EMAIL, password: ADMIN_PASSWORD }),
    muteHttpExceptions: true,
  });
  if (res.getResponseCode() !== 200) return null;
  const data = JSON.parse(res.getContentText());
  return data.token || data.accessToken || null;
}

function uploadMedia_(token, blob) {
  const res = UrlFetchApp.fetch(BACKEND_URL + '/api/v1/admin/media/upload', {
    method: 'post',
    headers: { Authorization: 'Bearer ' + token },
    payload: { file: blob },
    muteHttpExceptions: true,
  });
  if (res.getResponseCode() >= 300) return null;
  const data = JSON.parse(res.getContentText());
  return data.url || data.fileUrl || null;
}

function createQuotation_(token, exactQuote, dateObj, photoUrl) {
  const payload = {
    exactQuote: exactQuote,
    originalLanguage: 'en',
    sourceTitle: 'Daily Email Quote',
    recordedDate: Utilities.formatDate(dateObj, 'Asia/Kolkata', 'MMMM dd, yyyy'),
    attributionText: 'His Divine Grace Bhaktisvarupa Damodara Swami (Dr. T. D. Singh)',
    photoUrl: photoUrl,
    status: 'APPROVED',
  };
  UrlFetchApp.fetch(BACKEND_URL + '/api/v1/admin/quotations', {
    method: 'post',
    contentType: 'application/json',
    headers: { Authorization: 'Bearer ' + token },
    payload: JSON.stringify(payload),
    muteHttpExceptions: true,
  });
}
