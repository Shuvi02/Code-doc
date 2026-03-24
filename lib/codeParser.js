import AdmZip from 'adm-zip';
import path from 'path';
// const fetch = require('node-fetch'); // Next.js has native fetch


const SKIP_DIRS = ['node_modules', '.git', 'dist', 'build', '.next', '__pycache__', 'vendor', 'venv', '.env'];
const SKIP_EXTS = ['.png', '.jpg', '.jpeg', '.gif', '.svg', '.ico', '.woff', '.woff2', '.ttf', '.eot', '.mp4', '.mp3', '.zip', '.tar', '.gz', '.lock'];
const CODE_EXTS = ['.js', '.jsx', '.ts', '.tsx', '.py', '.java', '.go', '.rb', '.php', '.cs', '.cpp', '.c', '.h', '.rs', '.swift', '.kt', '.vue', '.html', '.css', '.scss', '.json', '.md', '.yaml', '.yml', '.env.example', '.sh', '.sql'];

function shouldSkip(filePath) {
  const parts = filePath.split('/');
  if (parts.some(p => SKIP_DIRS.includes(p))) return true;
  const ext = path.extname(filePath).toLowerCase();
  if (SKIP_EXTS.includes(ext)) return true;
  if (!ext && !CODE_EXTS.includes(ext)) return false;
  return false;
}

function buildFolderTree(files) {
  const tree = {};
  files.forEach(f => {
    const parts = f.split('/').filter(Boolean);
    let node = tree;
    parts.forEach((part, i) => {
      if (i === parts.length - 1) { node[part] = null; }
      else { node[part] = node[part] || {}; node = node[part]; }
    });
  });
  function render(node, indent = '') {
    return Object.keys(node).map(k => {
      if (node[k] === null) return `${indent}├── ${k}`;
      return `${indent}├── ${k}/\n${render(node[k], indent + '│   ')}`;
    }).join('\n');
  }
  return render(tree);
}

// Parse ZIP buffer → code context
function parseZip(buffer, originalName) {
  const zip = new AdmZip(buffer);
  const entries = zip.getEntries();
  const files = {};
  let totalLines = 0;
  let totalExtractedSize = 0;
  const MAX_FILES = 400; // Limit total files to keep payload manageable
  const MAX_TOTAL_SIZE = 15 * 1024 * 1024; // Limit total extracted text to 15MB

  // Sort entries to prioritize important files
  const priorityEntries = entries.sort((a, b) => {
    const isImp = (p) => p.endsWith('package.json') || p.endsWith('requirements.txt') || p.endsWith('Dockerfile') || p.includes('index') || p.includes('main') || p.includes('app');
    return isImp(b.entryName) - isImp(a.entryName);
  });

  for (const entry of priorityEntries) {
    if (entry.isDirectory) continue;
    
    const entryPath = entry.entryName;
    if (shouldSkip(entryPath)) continue;

    // We still want to parse lines for everything to get accurate stats,
    // but only store contents for the first MAX_FILES / MAX_TOTAL_SIZE
    const ext = path.extname(entryPath).toLowerCase();
    const isCore = CODE_EXTS.includes(ext) || entryPath.includes('package.json') || entryPath.includes('requirements.txt') || entryPath.includes('Dockerfile');
    
    if (isCore) {
      try {
        const content = entry.getData().toString('utf8');
        const lines = content.split('\n').length;
        totalLines += lines;
        
        // Only store if within limits OR if it's a super important config file
        const isCritical = entryPath.endsWith('package.json') || entryPath.endsWith('requirements.txt');
        const count = Object.keys(files).length;
        
        if ((count < MAX_FILES && totalExtractedSize < MAX_TOTAL_SIZE) || isCritical) {
          if (content.length < 100000) { // increased per-file cap slightly to 100KB
            files[entryPath] = content;
            totalExtractedSize += content.length;
          }
        }
      } catch { }
    }
  }

  const allPaths = entries.filter(e => !e.isDirectory).map(e => e.entryName).filter(p => !shouldSkip(p));

  return {
    projectName: originalName.replace('.zip', ''),
    fileCount: allPaths.length, // Correctly report total project file count
    totalLines,
    folderStructure: buildFolderTree(allPaths.slice(0, 500)), // Increased from 200 to 500
    files,
    // Build expanded code snapshot for AI
    codeSnapshot: buildCodeSnapshot(files),
    // Improved package.json finding (be more robust with root paths)
    packageJson: files[Object.keys(files).find(k => k.toLowerCase().endsWith('package.json') && !k.includes('node_modules'))] || '',
    requirementsTxt: files[Object.keys(files).find(k => k.toLowerCase().endsWith('requirements.txt'))] || '',
  };
}

// Fetch GitHub repo contents
async function parseGithub(url) {
  const match = url.match(/github\.com\/([^/]+)\/([^/]+)/);
  if (!match) throw new Error('Invalid GitHub URL');
  const [, owner, repo] = match;
  const cleanRepo = repo.replace('.git', '');

  const headers = { 'Accept': 'application/vnd.github.v3+json' };
  if (process.env.GITHUB_TOKEN) headers['Authorization'] = `token ${process.env.GITHUB_TOKEN}`;

  // Get repo info
  const repoRes = await fetch(`https://api.github.com/repos/${owner}/${cleanRepo}`, { headers });
  const repoData = await repoRes.json();
  if (repoData.message === 'Not Found') throw new Error('Repository not found or is private.');

  // Get file tree
  const treeRes = await fetch(`https://api.github.com/repos/${owner}/${cleanRepo}/git/trees/HEAD?recursive=1`, { headers });
  const treeData = await treeRes.json();
  const allFiles = (treeData.tree || []).filter(f => f.type === 'blob').map(f => f.path);

  const codeFiles = allFiles.filter(f => {
    if (shouldSkip(f)) return false;
    const ext = path.extname(f).toLowerCase();
    return CODE_EXTS.includes(ext) || f.endsWith('package.json') || f.endsWith('requirements.txt') || f === 'Dockerfile';
  }).slice(0, 100); // increased from 60 to 100 files

  // Fetch file contents in parallel (batch of 10)
  const files = {};
  let totalLines = 0;
  const batches = [];
  for (let i = 0; i < codeFiles.length; i += 10) batches.push(codeFiles.slice(i, i + 10));

  for (const batch of batches) {
    await Promise.all(batch.map(async filePath => {
      try {
        const r = await fetch(`https://api.github.com/repos/${owner}/${cleanRepo}/contents/${filePath}`, { headers });
        const d = await r.json();
        if (d.content) {
          const content = Buffer.from(d.content, 'base64').toString('utf8');
          totalLines += content.split('\n').length;
          if (content.length < 100000) files[filePath] = content;
        }
      } catch { }
    }));
  }

  // Get commits
  let commits = [];
  try {
    const commitsRes = await fetch(`https://api.github.com/repos/${owner}/${cleanRepo}/commits?per_page=20`, { headers });
    const commitsData = await commitsRes.json();
    commits = (Array.isArray(commitsData) ? commitsData : []).map(c => ({
      hash: c.sha?.substring(0, 7),
      message: c.commit?.message?.split('\n')[0],
      author: c.commit?.author?.name,
      date: c.commit?.author?.date?.split('T')[0],
    }));
  } catch { }

  return {
    projectName: `${owner}/${cleanRepo}`,
    fileCount: allFiles.length, // Correctly report total files
    totalLines,
    folderStructure: buildFolderTree(allFiles.filter(f => !shouldSkip(f)).slice(0, 500)),
    files,
    codeSnapshot: buildCodeSnapshot(files),
    packageJson: files[Object.keys(files).find(k => k.toLowerCase().endsWith('package.json') && !k.includes('node_modules'))] || '',
    requirementsTxt: files[Object.keys(files).find(k => k.toLowerCase().endsWith('requirements.txt'))] || '',
    githubUrl: url,
    repoDescription: repoData.description || '',
    commits,
  };
}

function buildCodeSnapshot(files) {
  let snapshot = '';
  let count = 0;
  const priority = Object.keys(files).sort((a, b) => {
    const score = (f) => {
      if (f.toLowerCase().endsWith('package.json')) return 10;
      if (f.toLowerCase().includes('index') || f.toLowerCase().includes('main') || f.toLowerCase().includes('app')) return 8;
      if (f.toLowerCase().endsWith('.md')) return 6;
      if (f.toLowerCase().includes('route') || f.toLowerCase().includes('controller') || f.toLowerCase().includes('model')) return 7;
      return 1;
    };
    return score(b) - score(a);
  });

  for (const filePath of priority) {
    if (count >= 20) break; // Reduced from 30 to 20 for TPM safety
    const content = files[filePath];
    if (!content) continue;
    
    const excerpt = content.substring(0, 1000); // Reduced from 1500 to 1000 (balanced context)
    snapshot += `\n\n--- FILE: ${filePath} ---\n${excerpt}`;
    count++;
  }
  return snapshot;
}

export { parseZip, parseGithub };
