const DEFAULT_CONTACT_STATUS = 'Not Started';

function today() {
  const d = new Date();
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  return `${y}-${m}-${day}`;
}

async function getSettings() {
  return chrome.storage.sync.get({
    webAppUrl: '',
    researcherName: '',
    projectBrief: '',
    targetAudience: ''
  });
}

function buildQueuePayload(input, settings) {
  return {
    record_id: input.record_id || '',
    source_batch: input.source_batch || '',
    creator_name: input.creator_name || '',
    platform: input.platform || '',
    profile_url: input.profile_url || '',
    follower_count: input.follower_count || '',
    contact_info: input.contact_info || '',
    category: input.category || '',
    sub_category: input.sub_category || '',
    region: input.region || '',
    industry_niche: input.industry_niche || '',
    creator_role: input.creator_role || '',
    profile_bio: input.profile_bio || '',
    content_focus: input.content_focus || '',
    evidence_posts: input.evidence_posts || '',
    project_brief: input.project_brief || settings.projectBrief || '',
    target_audience: input.target_audience || settings.targetAudience || '',
    business_fit: input.business_fit || 'Needs Review',
    fit_reason: input.fit_reason || '',
    audience_hypothesis: input.audience_hypothesis || '',
    outreach_angle: input.outreach_angle || '',
    recent_posts_json: input.recent_posts_json || JSON.stringify(input.recent_posts || []),
    evidence_url: input.evidence_url || input.profile_url || '',
    source_url: input.source_url || input.evidence_url || input.profile_url || '',
    custom_outputs: input.custom_outputs || {},
    question_templates: input.question_templates || [],
    dynamic_columns: Object.keys(input.custom_outputs || {}),
    collected_at: today(),
    review_status: 'pending',
    researcher: settings.researcherName || input.researcher || '',
    research_note: input.research_note || 'Captured by extension',
    contact_status: input.contact_status || DEFAULT_CONTACT_STATUS
  };
}

async function submitToGoogleSheet(payload) {
  const settings = await getSettings();
  if (!settings.webAppUrl) {
    throw new Error('Missing Web App URL. Open extension Options and set it first.');
  }

  const res = await fetch(settings.webAppUrl, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(payload)
  });

  if (!res.ok) {
    const text = await res.text();
    throw new Error(`Sheet write failed: ${res.status} ${text}`);
  }

  const raw = await res.text();
  let data;
  try {
    data = JSON.parse(raw);
  } catch (_err) {
    throw new Error(
      `Sheet endpoint did not return JSON. Check your Apps Script Web App URL and access setting. Raw: ${raw.slice(0, 200)}`
    );
  }

  if (!data || data.ok !== true) {
    throw new Error(`Sheet write rejected: ${JSON.stringify(data)}`);
  }

  return data;
}

chrome.runtime.onMessage.addListener((msg, _sender, sendResponse) => {
  if (!msg || msg.type !== 'SUBMIT_QUEUE_RECORD') return false;

  (async () => {
    try {
      const settings = await getSettings();
      const payload = buildQueuePayload(msg.payload || {}, settings);
      const result = await submitToGoogleSheet(payload);
      sendResponse({ ok: true, result, payload });
    } catch (err) {
      sendResponse({ ok: false, error: String(err) });
    }
  })();

  return true;
});
