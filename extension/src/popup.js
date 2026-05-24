const DEFAULT_CATEGORY_PRESETS = [
  { category: 'Technology & AI', sub_category: 'AI Tools', industry: ['AI Tools', 'Automation', 'Technology'], roles: ['AI Creator', 'Tech Educator', 'Builder'] },
  { category: 'Education', sub_category: 'Learning Resources', industry: ['Education', 'EdTech', 'Learning Content'], roles: ['Educator', 'Learning Creator', 'Coach'] },
  { category: 'Career & Business', sub_category: 'Career Growth', industry: ['Career Development', 'Business', 'Professional Services'], roles: ['Career Creator', 'Founder', 'Business Coach'] },
  { category: 'Marketing & Growth', sub_category: 'Content-Led Growth', industry: ['Marketing', 'Growth', 'Community'], roles: ['Marketer', 'Community Builder', 'Brand Strategist'] },
  { category: 'Productivity', sub_category: 'Workflows', industry: ['Productivity', 'Knowledge Management', 'Workflow Design'], roles: ['Productivity Creator', 'Systems Designer', 'Knowledge Worker'] },
  { category: 'Finance', sub_category: 'Personal Finance', industry: ['Finance', 'Investing', 'Economic Education'], roles: ['Finance Creator', 'Analyst', 'Educator'] },
  { category: 'Science', sub_category: 'Science Communication', industry: ['Science Communication', 'STEM Education', 'Research'], roles: ['Science Creator', 'Research Communicator', 'STEM Educator'] },
  { category: 'Creator Economy', sub_category: 'Audience Building', industry: ['Creator Economy', 'Personal Branding', 'Audience Monetization'], roles: ['Creator', 'Solopreneur', 'Newsletter Operator'] },
  { category: 'Developer Tools', sub_category: 'Software Building', industry: ['Developer Tools', 'No-code', 'Software'], roles: ['Developer Creator', 'No-code Builder', 'Technical Educator'] },
  { category: 'Lifestyle', sub_category: 'Lifestyle Content', industry: ['Lifestyle', 'Culture', 'Consumer'], roles: ['Lifestyle Creator', 'Storyteller', 'Community Creator'] },
  { category: 'Other', sub_category: '', industry: ['General'], roles: ['Creator'] }
];

const CATEGORY_RULES = [
  { keywords: ['ai', 'llm', 'agent', 'automation', '人工智能', '智能体'], category: 'Technology & AI' },
  { keywords: ['education', 'learn', '学习', '留学', '课程', '教学'], category: 'Education' },
  { keywords: ['career', 'job', 'business', '求职', '副业', '职业', '创业'], category: 'Career & Business' },
  { keywords: ['marketing', 'growth', 'community', '品牌', '增长', '获客', '运营'], category: 'Marketing & Growth' },
  { keywords: ['productivity', 'workflow', '效率', '知识管理', 'notion'], category: 'Productivity' },
  { keywords: ['finance', 'invest', '理财', '基金', '股票', '经济'], category: 'Finance' },
  { keywords: ['science', 'physics', 'math', '科普', '科研'], category: 'Science' },
  { keywords: ['creator', 'newsletter', 'solopreneur', '个人品牌', '创作者'], category: 'Creator Economy' },
  { keywords: ['developer', 'coding', 'programming', 'no-code', '开发', '编程'], category: 'Developer Tools' },
  { keywords: ['lifestyle', 'fashion', 'travel', '生活方式', '穿搭', '旅行'], category: 'Lifestyle' }
];

const DEFAULT_QUESTION_TEMPLATES = [
  { column: 'content_focus', question: 'Summarize the creator recent content themes.' },
  { column: 'fit_reason', question: 'Why is this creator a fit for the project brief?' },
  { column: 'audience_hypothesis', question: 'What audience do they seem to attract?' },
  { column: 'outreach_angle', question: 'What is the best outreach hook?' }
];

const BASE_IDS = [
  'source_batch', 'creator_name', 'platform', 'profile_url', 'follower_count', 'contact_info', 'evidence_url',
  'category', 'sub_category', 'region', 'industry_niche', 'creator_role',
  'project_brief', 'target_audience', 'business_fit', 'fit_reason',
  'profile_bio', 'content_focus', 'evidence_posts', 'audience_hypothesis', 'outreach_angle',
  'research_note', 'recent_posts_json'
];

const REQUIRED_FIELDS = ['creator_name', 'profile_url', 'follower_count', 'category', 'region', 'evidence_url', 'project_brief', 'business_fit'];
const SUPPORTED_PROFILE_HOSTS = ['x.com', 'twitter.com', 'youtube.com', 'douyin.com', 'xiaohongshu.com', 'xhslink.com'];

let latestRecentPosts = [];
let questionTemplates = DEFAULT_QUESTION_TEMPLATES;
let categoryPresets = DEFAULT_CATEGORY_PRESETS;
let hasWebAppUrl = false;

function el(id) {
  return document.getElementById(id);
}

function setStatus(msg, isError = false) {
  const node = el('status');
  node.textContent = msg;
  node.style.color = isError ? '#b91c1c' : '#374151';
}

function normalizeText(value) {
  return (value || '').toLowerCase().replace(/[^a-z0-9\u4e00-\u9fff]+/g, ' ').trim();
}

function initSelectOptions(selectEl, options, placeholder) {
  selectEl.innerHTML = '';
  const defaultOption = document.createElement('option');
  defaultOption.value = '';
  defaultOption.textContent = placeholder;
  selectEl.appendChild(defaultOption);

  (options || []).forEach((value) => {
    const option = document.createElement('option');
    option.value = value;
    option.textContent = value;
    selectEl.appendChild(option);
  });
}

function parseJsonOrDefault(raw, fallback) {
  if (!raw) return fallback;
  try {
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) && parsed.length ? parsed : fallback;
  } catch (_err) {
    return fallback;
  }
}

function parseTemplates(raw) {
  if (!raw) return DEFAULT_QUESTION_TEMPLATES;
  try {
    const parsed = JSON.parse(raw);
    if (Array.isArray(parsed) && parsed.length) {
      return parsed
        .filter((x) => x && x.column && x.question)
        .map((x) => ({ column: String(x.column).trim(), question: String(x.question).trim() }));
    }
  } catch (_err) {
    const lines = raw.split('\n').map((x) => x.trim()).filter(Boolean);
    const parsedLines = lines.map((line) => {
      const [column, ...rest] = line.split('|');
      return { column: (column || '').trim(), question: rest.join('|').trim() };
    }).filter((x) => x.column && x.question);
    if (parsedLines.length) return parsedLines;
  }
  return DEFAULT_QUESTION_TEMPLATES;
}

async function loadSettings() {
  const cfg = await chrome.storage.sync.get({
    webAppUrl: '',
    projectBrief: '',
    targetAudience: '',
    categoryPresets: JSON.stringify(DEFAULT_CATEGORY_PRESETS, null, 2),
    questionTemplates: JSON.stringify(DEFAULT_QUESTION_TEMPLATES, null, 2)
  });
  hasWebAppUrl = Boolean(cfg.webAppUrl);
  categoryPresets = parseJsonOrDefault(cfg.categoryPresets, DEFAULT_CATEGORY_PRESETS);
  questionTemplates = parseTemplates(cfg.questionTemplates);
  el('project_brief').value = cfg.projectBrief || '';
  el('target_audience').value = cfg.targetAudience || '';
  renderCustomOutputs();
}

function initCategorySelect() {
  const select = el('category');
  select.innerHTML = '<option value="">Select category</option>';
  categoryPresets.forEach((item) => {
    const option = document.createElement('option');
    option.value = item.category;
    option.textContent = item.sub_category ? `${item.category} / ${item.sub_category}` : item.category;
    option.dataset.subCategory = item.sub_category || '';
    select.appendChild(option);
  });

  select.addEventListener('change', () => {
    const selected = select.options[select.selectedIndex];
    const category = selected?.value || '';
    el('sub_category').value = selected?.dataset?.subCategory || '';
    initPresetDropdownsByCategory(category);
    refreshGeneratedResearch(false);
    updateRequiredProgress();
  });
}

function initPresetDropdownsByCategory(category) {
  const preset = categoryPresets.find((x) => x.category === category) || { industry: [], roles: [] };
  initSelectOptions(el('industry_niche'), preset.industry, 'Select industry');
  initSelectOptions(el('creator_role'), preset.roles, 'Select creator role');
  if (preset.industry?.length) el('industry_niche').value = preset.industry[0];
  if (preset.roles?.length) el('creator_role').value = preset.roles[0];
}

function setCategoryAndSubcategory(category) {
  if (!category) return;
  const select = el('category');
  const target = Array.from(select.options).find((o) => o.value === category);
  if (!target) return;
  select.value = category;
  el('sub_category').value = target.dataset.subCategory || '';
  initPresetDropdownsByCategory(category);
}

function inferRegionByPlatform(platform, url) {
  const p = (platform || '').toLowerCase();
  const u = (url || '').toLowerCase();
  if (p.includes('xiaohongshu') || p.includes('douyin') || u.includes('xiaohongshu') || u.includes('xhslink') || u.includes('douyin')) return 'CN';
  if (p.includes('x') || p.includes('youtube') || u.includes('x.com') || u.includes('youtube')) return 'Overseas';
  return '';
}

function inferByKeywords(textBlob) {
  const text = normalizeText(textBlob);
  for (const rule of CATEGORY_RULES) {
    if (rule.keywords.some((k) => text.includes(k.toLowerCase()))) return rule;
  }
  return null;
}

function renderCustomOutputs() {
  const container = el('customOutputs');
  container.innerHTML = '';
  questionTemplates
    .filter((t) => !BASE_IDS.includes(t.column))
    .forEach((template) => {
      const label = document.createElement('label');
      label.textContent = template.column;
      const textarea = document.createElement('textarea');
      textarea.rows = 3;
      textarea.dataset.customColumn = template.column;
      textarea.dataset.question = template.question;
      label.appendChild(textarea);
      container.appendChild(label);
    });
}

function postTitles(posts = latestRecentPosts) {
  return posts.map((p) => p.title || p.text).filter(Boolean);
}

function summarizeContentFocus(posts = latestRecentPosts) {
  const titles = postTitles(posts);
  if (!titles.length) return '';
  return `Recent content clusters around: ${titles.slice(0, 5).join(' / ')}`;
}

function formatEvidencePosts(posts = latestRecentPosts) {
  if (!posts.length) return '';
  return posts.slice(0, 3).map((p, idx) => `${idx + 1}. ${p.title || p.text} (${p.url || 'no link'})`).join('\n');
}

function hasProjectOverlap(payload, posts = latestRecentPosts) {
  const project = normalizeText(`${payload.project_brief} ${payload.target_audience} ${payload.category} ${payload.sub_category}`);
  const creator = normalizeText(`${payload.profile_bio} ${payload.content_focus} ${postTitles(posts).join(' ')}`);
  const terms = project.split(' ').filter((term) => term.length >= 3);
  return terms.some((term) => creator.includes(term));
}

function buildBusinessFit(payload, posts = latestRecentPosts) {
  if (!payload.project_brief) return 'Needs Review';
  if (!posts.length && !payload.profile_bio) return 'Needs Review';
  return hasProjectOverlap(payload, posts) ? 'Yes' : 'Needs Review';
}

function buildAudienceHypothesis(payload, posts = latestRecentPosts) {
  if (!posts.length) return '[Needs Review] Audience needs manual review because recent posts were not captured.';
  const cat = payload.category || 'this topic';
  const audience = payload.target_audience ? ` The target audience to compare against is: ${payload.target_audience}` : '';
  return `Likely attracts people interested in ${cat}, practical examples, and related recommendations.${audience}`;
}

function buildFitReason(payload, posts = latestRecentPosts) {
  const name = payload.creator_name || 'This creator';
  const evidence = posts[0]?.title || posts[0]?.text || payload.profile_bio || '';
  if (!payload.project_brief) {
    return `[Needs Review] Add a project brief in Options to assess whether ${name} fits your project.`;
  }
  if (!evidence) {
    return `[Needs Review] ${name} may fit the selected category, but no recent content evidence was captured. Review the profile before outreach.`;
  }
  if (payload.business_fit === 'Yes') {
    return `${name} appears relevant to the project brief because their public content includes "${evidence}", giving the team a concrete content-based reason to evaluate them further.`;
  }
  if (payload.business_fit === 'No') {
    return `${name} does not appear aligned with the current project brief based on the captured public profile evidence.`;
  }
  return `[Needs Review] ${name} has relevant public evidence such as "${evidence}", but the match to the project brief should be manually reviewed.`;
}

function buildOutreachAngle(payload, posts = latestRecentPosts) {
  const evidence = posts[0]?.title || posts[0]?.text || '';
  if (!evidence) return '[Needs Review] Mention a recent post after manual review, then connect it to your project brief.';
  return `Open by referencing "${evidence}", then explain why that topic connects to your project or campaign.`;
}

function generateCustomAnswer(template, payload) {
  const column = template.column.toLowerCase();
  if (column.includes('audience')) return buildAudienceHypothesis(payload);
  if (column.includes('outreach') || column.includes('hook')) return buildOutreachAngle(payload);
  if (column.includes('fit') || column.includes('why')) return buildFitReason(payload);
  if (column.includes('content')) return summarizeContentFocus();
  return `[Needs Review] ${template.question} Evidence posts captured: ${postTitles().slice(0, 3).join(' / ') || 'none'}`;
}

function refreshGeneratedResearch(force = true) {
  const payload = collectBaseFormData();
  const contentFocus = summarizeContentFocus();
  const evidencePosts = formatEvidencePosts();
  if (force || !el('content_focus').value) el('content_focus').value = contentFocus;
  if (force || !el('evidence_posts').value) el('evidence_posts').value = evidencePosts;

  const nextPayload = collectBaseFormData();
  const suggestedFit = buildBusinessFit(nextPayload);
  if (force || !el('business_fit').value || el('business_fit').value === 'Needs Review') el('business_fit').value = suggestedFit;

  const finalPayload = collectBaseFormData();
  if (force || !el('audience_hypothesis').value) el('audience_hypothesis').value = buildAudienceHypothesis(finalPayload);
  if (force || !el('fit_reason').value) el('fit_reason').value = buildFitReason(finalPayload);
  if (force || !el('outreach_angle').value) el('outreach_angle').value = buildOutreachAngle(finalPayload);

  document.querySelectorAll('[data-custom-column]').forEach((node) => {
    if (force || !node.value) {
      node.value = generateCustomAnswer({ column: node.dataset.customColumn, question: node.dataset.question }, finalPayload);
    }
  });
  updateRequiredProgress();
}

async function getActiveTab() {
  const tabs = await chrome.tabs.query({ active: true, currentWindow: true });
  if (!tabs.length) throw new Error('No active tab found.');
  return tabs[0];
}

function isSupportedProfileUrl(url) {
  try {
    const parsed = new URL(url || '');
    if (!['http:', 'https:'].includes(parsed.protocol)) return false;
    return SUPPORTED_PROFILE_HOSTS.some((host) => parsed.hostname === host || parsed.hostname.endsWith(`.${host}`));
  } catch (_err) {
    return false;
  }
}

function isMissingContentScriptError(err) {
  return String(err || '').includes('Receiving end does not exist');
}

async function parseTabWithAutoInject(tab) {
  if (!isSupportedProfileUrl(tab?.url)) {
    throw new Error('Please open a supported creator profile page first: Xiaohongshu, Douyin, X, or YouTube.');
  }

  try {
    return await chrome.tabs.sendMessage(tab.id, { type: 'PARSE_PROFILE' });
  } catch (err) {
    if (!isMissingContentScriptError(err)) throw err;
    setStatus('Connecting to this page for the first time. Retrying automatically...');
    await chrome.scripting.executeScript({ target: { tabId: tab.id }, files: ['src/content.js'] });
    return chrome.tabs.sendMessage(tab.id, { type: 'PARSE_PROFILE' });
  }
}

function fillForm(captured) {
  latestRecentPosts = Array.isArray(captured.recent_posts) ? captured.recent_posts : [];
  el('creator_name').value = captured.creator_name || '';
  el('platform').value = captured.platform || '';
  el('profile_url').value = captured.profile_url || '';
  el('follower_count').value = captured.follower_count || '';
  el('contact_info').value = captured.contact_info || '';
  el('evidence_url').value = captured.evidence_url || '';
  el('profile_bio').value = captured.profile_bio || '';
  el('recent_posts_json').value = JSON.stringify(latestRecentPosts, null, 2);

  const inferredRegion = inferRegionByPlatform(captured.platform, captured.profile_url || captured.evidence_url);
  if (!el('region').value && inferredRegion) el('region').value = inferredRegion;

  const textBlob = [captured.creator_name, captured.profile_bio, ...postTitles(latestRecentPosts), captured.platform].filter(Boolean).join(' ');
  const rule = inferByKeywords(textBlob);
  if (rule) setCategoryAndSubcategory(rule.category);
  if (!rule && el('category').value) initPresetDropdownsByCategory(el('category').value);

  refreshGeneratedResearch(true);
}

async function parseActivePage() {
  setStatus('Parsing current page...');
  try {
    const tab = await getActiveTab();
    const resp = await parseTabWithAutoInject(tab);
    if (!resp?.ok) throw new Error(resp?.error || 'Parse failed');

    fillForm(resp.data.captured_profile);
    const result = resp.data.parse_result;
    const postCount = resp.data.captured_profile.recent_posts?.length || 0;
    if (result.status === 'success') {
      setStatus(`Parsed successfully. Captured ${postCount} recent posts.`);
    } else {
      const hint = result.missing_fields.includes('recent_posts')
        ? ' Try scrolling the profile page until posts load, then click Re-Parse.'
        : '';
      setStatus(`Partial parse. Missing: ${result.missing_fields.join(', ')}. Captured ${postCount} recent posts.${hint} You can manually fill missing research fields.`, true);
    }
  } catch (err) {
    setStatus(`Parse error: ${String(err)} If needed, fill fields manually.`, true);
  }
}

function collectBaseFormData() {
  const payload = {};
  BASE_IDS.forEach((id) => {
    payload[id] = (el(id).value || '').trim();
  });
  return payload;
}

function collectCustomOutputs() {
  const outputs = {};
  document.querySelectorAll('[data-custom-column]').forEach((node) => {
    outputs[node.dataset.customColumn] = node.value.trim();
  });
  return outputs;
}

function collectFormData() {
  return {
    ...collectBaseFormData(),
    recent_posts: latestRecentPosts,
    custom_outputs: collectCustomOutputs(),
    question_templates: questionTemplates
  };
}

function validatePayload(payload) {
  return REQUIRED_FIELDS.filter((k) => !payload[k]);
}

function updateRequiredProgress() {
  const payload = collectBaseFormData();
  const complete = REQUIRED_FIELDS.filter((k) => payload[k]).length;
  el('requiredProgress').textContent = `Required fields: ${complete}/${REQUIRED_FIELDS.length} complete`;
}

async function submit() {
  if (!hasWebAppUrl) {
    setStatus('First-time setup needed: open Options, paste your Apps Script /exec URL, then save.', true);
    return;
  }

  const payload = collectFormData();
  const missing = validatePayload(payload);
  if (missing.length) {
    setStatus(`Cannot save. Missing required fields: ${missing.join(', ')}`, true);
    updateRequiredProgress();
    return;
  }
  if (!payload.recent_posts.length) {
    setStatus('Saving with no recent posts captured. Review generated fields later.', true);
  } else {
    setStatus('Saving to Google Sheet...');
  }

  try {
    const resp = await chrome.runtime.sendMessage({ type: 'SUBMIT_QUEUE_RECORD', payload });
    if (!resp?.ok) throw new Error(resp?.error || 'Unknown submit error');
    setStatus('Saved successfully to Google Sheet.');
  } catch (err) {
    setStatus(`Save failed: ${String(err)}`, true);
  }
}

function bindEvents() {
  el('refreshBtn').addEventListener('click', parseActivePage);
  el('submitBtn').addEventListener('click', submit);
  el('optionsBtn').addEventListener('click', () => chrome.runtime.openOptionsPage());
  ['category', 'region', 'project_brief', 'target_audience', 'business_fit'].forEach((id) => {
    el(id).addEventListener('change', () => refreshGeneratedResearch(false));
    el(id).addEventListener('input', updateRequiredProgress);
  });
  BASE_IDS.forEach((id) => {
    const node = el(id);
    if (node) node.addEventListener('input', updateRequiredProgress);
  });
}

async function bootstrap() {
  await loadSettings();
  initCategorySelect();
  initPresetDropdownsByCategory('');
  bindEvents();
  updateRequiredProgress();
  if (!hasWebAppUrl) {
    setStatus('First-time setup: open Options and add your Google Apps Script /exec URL.', true);
    return;
  }
  parseActivePage();
}

document.addEventListener('DOMContentLoaded', () => {
  bootstrap().catch((err) => setStatus(String(err), true));
});
