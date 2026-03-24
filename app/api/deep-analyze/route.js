import { NextResponse } from 'next/server';
import { callGroq, parseJSON } from '@/lib/groq';

export async function POST(req) {
  try {
    const { codeContext } = await req.json();
    if (!codeContext) return NextResponse.json({ error: 'codeContext required' }, { status: 400 });

    const proj = codeContext.projectName || 'Project';
    const snap = (codeContext.codeSnapshot || '').substring(0, 30000);
    const struct = (codeContext.folderStructure || '').substring(0, 3000);
    const pkgjson = (codeContext.packageJson || '').substring(0, 1500);

    console.log(`\n🔬 Deep analyzing: ${proj} (${codeContext.fileCount} files)`);

    // Run parts SEQUENTIALLY
    let p1 = {}, p2 = {}, p3 = {}, p4 = {}, p5 = {};

    try {
      console.log('Running Part 1 (Summary)...');
      p1 = await runPart1_Summary(proj, snap, struct, pkgjson);
      await new Promise(r => setTimeout(r, 1000));
    } catch (e) { console.error('Part 1 failed:', e.message); }

    try {
      console.log('Running Part 2 (Features & Roles)...');
      p2 = await runPart2_Features(proj, snap.substring(0, 18000), struct, pkgjson);
      await new Promise(r => setTimeout(r, 1000));
    } catch (e) { console.error('Part 2 failed:', e.message); }

    try {
      console.log('Running Part 3 (Technical)...');
      p3 = await runPart3_Technical(proj, snap.substring(0, 18000), struct, pkgjson);
      await new Promise(r => setTimeout(r, 1000));
    } catch (e) { console.error('Part 3 failed:', e.message); }

    try {
      console.log('Running Part 4 (Security)...');
      p4 = await runPart4_Security(proj, snap.substring(0, 10000), codeContext.files || {});
      await new Promise(r => setTimeout(r, 1000));
    } catch (e) { console.error('Part 4 failed:', e.message); }

    try {
      console.log('Running Part 5 (Quality)...');
      p5 = await runPart5_Quality(proj, snap.substring(0, 10000), codeContext.fileCount, codeContext.totalLines);
    } catch (e) { console.error('Part 5 failed:', e.message); }

    const merged = { ...p1, ...p2, ...p3, ...p4, ...p5 };
    return NextResponse.json(merged);
  } catch (err) {
    console.error('deep-analyze error:', err.message);
    return NextResponse.json({ error: err.message }, { status: 500 });
  }
}

// ─── PART 1: What it does ─────────────────────────────────
async function runPart1_Summary(proj, snap, struct, pkg) {
  const prompt = `You are a senior analyst. Analyze this codebase and explain what it does.
PROJECT: ${proj}
PACKAGE.JSON: ${pkg}
FOLDER STRUCTURE:
${struct}
CODE SNAPSHOT:
${snap.substring(0, 15000)}

Return ONLY valid JSON:
{
  "simpleExplanation": "...",
  "problemItSolves": "...",
  "targetUsers": "...",
  "howItWorks": "..."
}
Instructions for the values:
- simpleExplanation: Write 3-4 paragraphs in plain English about the project's purpose.
- problemItSolves: Explain the real-world pain point this codebase addresses.
- targetUsers: Describe the actual types of people who would use this system.
- howItWorks: Explain the step-by-step technical journey from a user's perspective.
- IMPORTANT: Be factual and brief.`;

  const text = await callGroq(prompt, 'You are a senior software architect. Return ONLY valid JSON.', 2000);
  return parseJSON(text);
}

// ─── PART 2: Roles, Features, Flow ────────────────────────
async function runPart2_Features(proj, snap, struct, pkg) {
  const prompt = `You are a senior analyst. Define roles, features, and flow for:
PROJECT: ${proj}
FOLDER STRUCTURE:
${struct}
CODE SNAPSHOT:
${snap}

Return ONLY valid JSON:
{
  "rolesOverview": "...",
  "userRolesList": [
    { "name": "...", "icon": "...", "description": "...", "permissions": [], "cannotDo": [] }
  ],
  "featureSummary": "...",
  "totalFeatures": 0,
  "featureList": [
    { "name": "...", "type": "Core", "description": "...", "howItWorks": "..." }
  ],
  "flowExplanation": "...",
  "flowDiagram": "graph TD\n  ..."
}
Instructions for flowDiagram:
- Use standard Mermaid syntax (graph TD).
- ALWAYS use double quotes for node names to avoid syntax errors with special characters e.g. A["User Click"] --> B["API Request"].
- Do NOT use brackets () or [] inside node names unless quoted.
- Keep it simple and logical.`;
  const text = await callGroq(prompt, 'You are a senior software architect. Return ONLY valid JSON.', 3000);


  return parseJSON(text);
}

// ─── PART 3: Architecture, DB, Tech Stack ─────────────────
async function runPart3_Technical(proj, snap, struct, pkg) {
  const prompt = `You are a senior software architect. Analyze this codebase technically in depth.
PROJECT: ${proj}
PACKAGE.JSON: ${pkg}
FOLDER STRUCTURE:
${struct}
CODE SNAPSHOT:
${snap}

Return ONLY valid JSON:
{
  "architectureOverview": "...",
  "frontendStructure": "...",
  "backendStructure": "...",
  "apiOverview": "...",
  "apiEndpoints": [],
  "databaseOverview": "...",
  "dataRelationships": "...",
  "tables": [],
  "techSummary": "...",
  "techStackDetailed": [],
  "architectureDiagram": "graph LR\n  ..."
}
Instructions for architectureDiagram:
- Use Mermaid syntax (graph LR).
- ALWAYS use double quotes for node names e.g. NodeA["Frontend App"] --> NodeB["Backend API"].
- Focus on the high-level connection between layers.`;
  const text = await callGroq(prompt, 'Analyze the architecture. Return only valid JSON.', 4000);


  return parseJSON(text);
}

// ─── PART 4: Security scan ─────────────────────────────────
async function runPart4_Security(proj, snap, files) {
  const localIssues = localSecurityScan(files);
  const prompt = `You are a cybersecurity expert auditing a codebase.
PROJECT: ${proj}
CODE SNAPSHOT:
${snap.substring(0, 8000)}

Return ONLY valid JSON:
{
  "securitySummary": "Overall security assessment in 2-3 sentences.",
  "securityScore": 7,
  "securityIssues": [
     { "severity": "high", "file": "path/to/file.js", "line": 0, "issue": "...", "recommendation": "..." }
  ]
}
`;
  try {
    const text = await callGroq(prompt, 'CYBERSECURITY EXPERT. Return only valid JSON.', 2000);
    const aiResult = parseJSON(text);
    return { ...aiResult, securityIssues: [...localIssues, ...(aiResult.securityIssues || [])] };
  } catch {
    return { securitySummary: 'Security scan completed.', securityScore: 5, securityIssues: localIssues };
  }
}

// ─── PART 5: Code quality ──────────────────
async function runPart5_Quality(proj, snap, fileCount, totalLines) {
  const prompt = `You are a senior code reviewer.
PROJECT: ${proj}
FILES: ${fileCount}, LINES: ${totalLines}
CODE SNAPSHOT:
${snap.substring(0, 10000)}

Return ONLY valid JSON:
{
  "qualityScore": 6,
  "qualitySummary": "...",
  "qualityIssues": [],
  "qualitySuggestions": [],
  "goodPractices": [],
  "improvementSummary": "Strategy...",
  "improvements": []
}
`;
  const text = await callGroq(prompt, 'Return only valid JSON.', 4000);
  return parseJSON(text);
}

function localSecurityScan(files) {
  const issues = [];
  const patterns = [
    { re: /(api[_-]?key|apikey)\s*[:=]\s*["'][a-zA-Z0-9_\-]{20,}["']/gi, issue: 'Hardcoded API key detected', sev: 'high' },
    { re: /(password|passwd|pwd)\s*[:=]\s*["'][^"']{4,}["']/gi, issue: 'Hardcoded password in source code', sev: 'high' }
  ];
  Object.entries(files).forEach(([filePath, content]) => {
    if (!content) return;
    const lines = content.split('\n');
    lines.forEach((line, idx) => {
      patterns.forEach(({ re, issue, sev }) => {
        re.lastIndex = 0;
        if (re.test(line)) {
          issues.push({ severity: sev, file: filePath, line: idx + 1, issue, recommendation: 'Move to environment variables.' });
        }
      });
    });
  });
  return issues.slice(0, 10);
}
