/**
 * Google Apps Script Web App for Creator Research Assistant
 *
 * Setup:
 * 1) Open your Google Sheet and copy the Spreadsheet ID from the URL.
 * 2) Replace SPREADSHEET_ID below. Keep SHEET_NAME as sourcing_queue unless you rename the tab.
 * 3) Deploy as Web App (Execute as: Me, Access: Anyone with the link).
 * 4) Paste the deployed /exec URL into the extension options.
 */

const SPREADSHEET_ID = 'REPLACE_WITH_YOUR_SPREADSHEET_ID';
const SHEET_NAME = 'sourcing_queue';

const REQUIRED_KEYS = [
  'creator_name',
  'platform',
  'profile_url',
  'follower_count',
  'category',
  'region',
  'evidence_url',
  'project_brief',
  'business_fit'
];

const OUTPUT_COLUMNS = [
  'record_id',
  'source_batch',
  'creator_name',
  'platform',
  'profile_url',
  'follower_count',
  'contact_info',
  'category',
  'sub_category',
  'region',
  'industry_niche',
  'creator_role',
  'profile_bio',
  'content_focus',
  'evidence_posts',
  'project_brief',
  'target_audience',
  'business_fit',
  'fit_reason',
  'audience_hypothesis',
  'outreach_angle',
  'recent_posts_json',
  'evidence_url',
  'source_url',
  'collected_at',
  'review_status',
  'researcher',
  'research_note',
  'contact_status'
];

function jsonResponse(payload) {
  return ContentService
    .createTextOutput(JSON.stringify(payload))
    .setMimeType(ContentService.MimeType.JSON);
}

function normalize(v) {
  return (v === null || v === undefined) ? '' : String(v).trim();
}

function isBlankRow(values) {
  return values.every((v) => !normalize(v));
}

function generateRecordId() {
  return 'CRA_' + new Date().getTime();
}

function getSheet() {
  const ss = SpreadsheetApp.openById(SPREADSHEET_ID);
  const sh = ss.getSheetByName(SHEET_NAME);
  if (!sh) throw new Error('Sheet not found: ' + SHEET_NAME);
  return sh;
}

function ensureHeaderRow(sheet) {
  const lastRow = sheet.getLastRow();
  const lastCol = sheet.getLastColumn();

  if (lastRow === 0 || lastCol === 0) {
    sheet.getRange(1, 1, 1, OUTPUT_COLUMNS.length).setValues([OUTPUT_COLUMNS]);
    return;
  }

  const firstRow = sheet.getRange(1, 1, 1, Math.max(lastCol, OUTPUT_COLUMNS.length)).getValues()[0];
  if (isBlankRow(firstRow)) {
    sheet.getRange(1, 1, 1, OUTPUT_COLUMNS.length).setValues([OUTPUT_COLUMNS]);
  }
}

function getHeaderIndexMap(sheet) {
  ensureHeaderRow(sheet);
  const headers = sheet.getRange(1, 1, 1, sheet.getLastColumn()).getValues()[0].map(normalize);
  const map = {};
  headers.forEach((h, i) => {
    if (h) map[h] = i;
  });
  return map;
}

function ensureColumns(sheet, headerMap, columns) {
  const missing = (columns || []).filter((c) => c && headerMap[c] === undefined);
  if (!missing.length) return headerMap;

  const startCol = sheet.getLastColumn() + 1;
  sheet.getRange(1, startCol, 1, missing.length).setValues([missing]);
  return getHeaderIndexMap(sheet);
}

function existsDedupe(sheet, headerMap, platform, profileUrl) {
  const pIdx = headerMap['platform'];
  const lIdx = headerMap['profile_url'];
  if (pIdx === undefined || lIdx === undefined) return false;

  const lastRow = sheet.getLastRow();
  if (lastRow <= 1) return false;

  const values = sheet.getRange(2, 1, lastRow - 1, sheet.getLastColumn()).getValues();
  return values.some((row) => normalize(row[pIdx]) === platform && normalize(row[lIdx]) === profileUrl);
}

function buildRowPayload(data) {
  return {
    record_id: normalize(data.record_id) || generateRecordId(),
    source_batch: normalize(data.source_batch),
    creator_name: normalize(data.creator_name),
    platform: normalize(data.platform),
    profile_url: normalize(data.profile_url),
    follower_count: normalize(data.follower_count),
    contact_info: normalize(data.contact_info),
    category: normalize(data.category),
    sub_category: normalize(data.sub_category),
    region: normalize(data.region),
    industry_niche: normalize(data.industry_niche),
    creator_role: normalize(data.creator_role),
    profile_bio: normalize(data.profile_bio),
    content_focus: normalize(data.content_focus),
    evidence_posts: normalize(data.evidence_posts),
    project_brief: normalize(data.project_brief),
    target_audience: normalize(data.target_audience),
    business_fit: normalize(data.business_fit) || 'Needs Review',
    fit_reason: normalize(data.fit_reason),
    audience_hypothesis: normalize(data.audience_hypothesis),
    outreach_angle: normalize(data.outreach_angle),
    recent_posts_json: normalize(data.recent_posts_json),
    evidence_url: normalize(data.evidence_url),
    source_url: normalize(data.source_url) || normalize(data.evidence_url) || normalize(data.profile_url),
    collected_at: normalize(data.collected_at) || Utilities.formatDate(new Date(), Session.getScriptTimeZone(), 'yyyy-MM-dd'),
    review_status: normalize(data.review_status) || 'pending',
    researcher: normalize(data.researcher),
    research_note: normalize(data.research_note) || 'Captured by extension',
    contact_status: normalize(data.contact_status) || 'Not Started'
  };
}

function doGet() {
  try {
    const sheet = getSheet();
    let headerMap = getHeaderIndexMap(sheet);
    headerMap = ensureColumns(sheet, headerMap, OUTPUT_COLUMNS);
    return jsonResponse({
      ok: true,
      service: 'Creator Research Assistant Sheet Writer',
      sheet_name: SHEET_NAME,
      message: 'Web App is reachable. Use POST to submit creator research records.'
    });
  } catch (err) {
    return jsonResponse({ ok: false, error: String(err) });
  }
}

function doPost(e) {
  try {
    const raw = e && e.postData && e.postData.contents ? e.postData.contents : '{}';
    const data = JSON.parse(raw);

    const missing = REQUIRED_KEYS.filter((k) => !normalize(data[k]));
    if (missing.length) {
      return jsonResponse({ ok: false, error: 'Missing required keys: ' + missing.join(', ') });
    }

    const sheet = getSheet();
    let headerMap = getHeaderIndexMap(sheet);
    headerMap = ensureColumns(sheet, headerMap, OUTPUT_COLUMNS);

    const platform = normalize(data.platform);
    const profileUrl = normalize(data.profile_url);
    if (existsDedupe(sheet, headerMap, platform, profileUrl)) {
      return jsonResponse({ ok: true, duplicate: true, message: 'Skipped duplicate platform+profile_url.' });
    }

    const rowPayload = buildRowPayload(data);
    const customOutputs = data.custom_outputs || {};
    const dynamicColumns = Object.keys(customOutputs).concat(data.dynamic_columns || []);
    headerMap = ensureColumns(sheet, headerMap, dynamicColumns);

    Object.keys(customOutputs).forEach((key) => {
      rowPayload[key] = normalize(customOutputs[key]);
    });

    const headers = sheet.getRange(1, 1, 1, sheet.getLastColumn()).getValues()[0].map(normalize);
    const row = headers.map((column) => rowPayload[column] || '');
    sheet.appendRow(row);

    return jsonResponse({ ok: true, appended: true, record_id: rowPayload.record_id });
  } catch (err) {
    return jsonResponse({ ok: false, error: String(err) });
  }
}
