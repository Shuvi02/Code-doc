const BASE = '/api';

async function post(endpoint, body) {
  const res = await fetch(`${BASE}${endpoint}`, {
    method: 'POST', 
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(body),
  });
  if (!res.ok) throw new Error(`Server error: ${res.status}`);
  return res.json();
}

export async function uploadZip(file) {
  const fd = new FormData();
  fd.append('zip', file);
  const res = await fetch(`${BASE}/upload-zip`, { method: 'POST', body: fd });
  if (!res.ok) throw new Error('Upload failed');
  return res.json();
}

export async function analyzeGithub(url) { return post('/analyze-github', { url }); }
export async function deepAnalyze(codeContext) { return post('/deep-analyze', { codeContext }); }
