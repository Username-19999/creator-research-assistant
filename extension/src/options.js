function byId(id) {
  return document.getElementById(id);
}

function setStatus(msg, isError = false) {
  const node = byId('status');
  node.textContent = msg;
  node.style.color = isError ? '#b91c1c' : '#374151';
}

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

const DEFAULT_QUESTION_TEMPLATES = [
  { column: 'content_focus', question: 'Summarize the creator recent content themes.' },
  { column: 'fit_reason', question: 'Why is this creator a fit for the project brief?' },
  { column: 'audience_hypothesis', question: 'What audience do they seem to attract?' },
  { column: 'outreach_angle', question: 'What is the best outreach hook?' }
];

async function loadSettings() {
  const cfg = await chrome.storage.sync.get({
    webAppUrl: '',
    researcherName: '',
    projectBrief: '',
    targetAudience: '',
    categoryPresets: JSON.stringify(DEFAULT_CATEGORY_PRESETS, null, 2),
    questionTemplates: JSON.stringify(DEFAULT_QUESTION_TEMPLATES, null, 2)
  });
  byId('webAppUrl').value = cfg.webAppUrl || '';
  byId('researcherName').value = cfg.researcherName || '';
  byId('projectBrief').value = cfg.projectBrief || '';
  byId('targetAudience').value = cfg.targetAudience || '';
  byId('categoryPresets').value = cfg.categoryPresets || JSON.stringify(DEFAULT_CATEGORY_PRESETS, null, 2);
  byId('questionTemplates').value = cfg.questionTemplates || JSON.stringify(DEFAULT_QUESTION_TEMPLATES, null, 2);
}

async function saveSettings() {
  const webAppUrl = byId('webAppUrl').value.trim();
  const researcherName = byId('researcherName').value.trim();
  const projectBrief = byId('projectBrief').value.trim();
  const targetAudience = byId('targetAudience').value.trim();
  const categoryPresets = byId('categoryPresets').value.trim();
  const questionTemplates = byId('questionTemplates').value.trim();

  if (!webAppUrl) {
    setStatus('Web App URL is required before saving.', true);
    return;
  }

  try {
    JSON.parse(categoryPresets);
  } catch (err) {
    setStatus(`Category Presets must be valid JSON: ${String(err)}`, true);
    return;
  }

  await chrome.storage.sync.set({ webAppUrl, researcherName, projectBrief, targetAudience, categoryPresets, questionTemplates });
  setStatus('Saved options.');
}

async function testConnection() {
  const webAppUrl = byId('webAppUrl').value.trim();
  if (!webAppUrl) {
    setStatus('Paste your Apps Script /exec URL first.', true);
    return;
  }

  setStatus('Testing connection...');
  try {
    const res = await fetch(webAppUrl);
    const raw = await res.text();
    const data = JSON.parse(raw);
    if (data.ok) {
      setStatus(`Connection OK. Sheet tab: ${data.sheet_name || 'sourcing_queue'}\nClick Save Options to finish setup.`);
    } else {
      setStatus(`Connection returned an error: ${JSON.stringify(data)}`, true);
    }
  } catch (err) {
    setStatus(`Connection test failed. Check Web App access and /exec URL. ${String(err)}`, true);
  }
}

document.addEventListener('DOMContentLoaded', () => {
  loadSettings().catch((err) => setStatus(String(err), true));
  byId('saveBtn').addEventListener('click', () => {
    saveSettings().catch((err) => setStatus(String(err), true));
  });
  byId('testBtn').addEventListener('click', () => {
    testConnection().catch((err) => setStatus(String(err), true));
  });
});
