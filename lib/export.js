export function exportMarkdown(data) {
  const d = data.deepAnalysis || {};
  let md = `# ${data.projectName || 'Project'} Analysis\n\n`;
  md += `**Stats:** ${data.fileCount} files, ${data.totalLines} lines\n\n`;
  
  md += `## Simple Explanation\n${d.simpleExplanation || 'N/A'}\n\n`;
  md += `## Problem It Solves\n${d.problemItSolves || 'N/A'}\n\n`;
  
  if (d.userRolesList) {
    md += `## User Roles\n`;
    d.userRolesList.forEach(r => {
      md += `### ${r.icon || '👤'} ${r.name}\n${r.description}\n`;
      if (r.permissions) md += `**Permissions:** ${r.permissions.join(', ')}\n`;
      md += `\n`;
    });
  }

  if (d.featureList) {
    md += `## Features\n`;
    d.featureList.forEach(f => {
      md += `### ${f.name} (${f.type || 'Core'})\n${f.description}\n\n`;
    });
  }

  md += `## Technical Summary\n${d.techSummary || 'N/A'}\n\n`;
  md += `## Security Summary\nScore: ${d.securityScore}/10\n${d.securitySummary || 'N/A'}\n\n`;
  
  const blob = new Blob([md], { type: 'text/markdown' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = `${data.projectName?.replace(/[^a-z0-9]/gi, '_')}_analysis.md`;
  a.click();
}

export function exportHTML(data) {
  const d = data.deepAnalysis || {};
  let h = `<html><head><title>${data.projectName}</title><style>body{font-family:sans-serif;line-height:1.6;padding:40px;max-width:800px;margin:auto;}h1,h2,h3{color:#333;}</style></head><body>`;
  h += `<h1>${data.projectName} Analysis</h1>`;
  h += `<p><strong>Stats:</strong> ${data.fileCount} files, ${data.totalLines} lines</p>`;
  h += `<h2>Quick Explanation</h2><p>${d.simpleExplanation?.replace(/\n/g, '<br>')}</p>`;
  h += `</body></html>`;
  
  const blob = new Blob([h], { type: 'text/html' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = `${data.projectName?.replace(/[^a-z0-9]/gi, '_')}_analysis.html`;
  a.click();
}

export async function exportPDF(data) {
  if (!window.html2pdf) {
    alert('PDF generator not loaded yet. Please wait a moment.');
    return;
  }
  
  const element = document.querySelector('[class*="DeepResultsDashboard_wrap"]');
  if (!element) {
    alert('Could not find content to export.');
    return;
  }

  const opt = {
    margin: 10,
    filename: `${data.projectName?.replace(/[^a-z0-9]/gi, '_')}_analysis.pdf`,
    image: { type: 'jpeg', quality: 0.98 },
    html2canvas: { scale: 2 },
    jsPDF: { unit: 'mm', format: 'a4', orientation: 'portrait' }
  };

  window.html2pdf().from(element).set(opt).save();
}
