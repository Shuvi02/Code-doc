import React, { useState, useEffect, useRef } from 'react';
import s from './DeepResultsDashboard.module.css';
import { exportMarkdown, exportHTML, exportPDF } from '../lib/export';

const TABS = [
  { id: 'simple', icon: '🎯', label: 'What It Does' },
  { id: 'roles', icon: '👥', label: 'Roles & Users' },
  { id: 'features', icon: '⚙️', label: 'Features' },
  { id: 'flow', icon: '🔄', label: 'Flow Diagram' },
  { id: 'architecture', icon: '🏗️', label: 'Architecture' },
  { id: 'database', icon: '🗄️', label: 'Database' },
  { id: 'techstack', icon: '⚡', label: 'Tech Stack' },
  { id: 'security', icon: '🔐', label: 'Security' },
  { id: 'quality', icon: '📊', label: 'Quality' },
  { id: 'improvements', icon: '📈', label: 'Improvements' },
];

function MermaidDiagram({ code }) {
  const ref = useRef();
  useEffect(() => {
    if (!ref.current || !code) return;
    // Basic sanitization: Ensure it starts with a valid keyword
    let sanitizedCode = code.trim();
    if (!sanitizedCode.match(/^(graph|flowchart|sequenceDiagram|classDiagram|stateDiagram|erDiagram|gantt|pie|gitGraph)/)) {
      sanitizedCode = 'graph TD\n' + sanitizedCode;
    }

    (async () => {
      try {
        if (!window.mermaid) return;
        const id = `mermaid_${Math.random().toString(36).substring(7)}`;
        
        // 10.x+ style render
        const { svg } = await window.mermaid.render(id, sanitizedCode);
        if (ref.current) {
          ref.current.innerHTML = svg;
          ref.current.removeAttribute('data-processed');
        }
      } catch (err) {
        console.error('Mermaid render error:', err);
        if (ref.current) {
          ref.current.innerHTML = `
            <div style="padding:1rem;background:#fff5f5;border:1px solid #feb2b2;border-radius:8px;font-size:12px;color:#c53030">
              <div style="font-weight:600;margin-bottom:0.5rem">⚠️ Mermaid Syntax Error</div>
              <pre style="white-space:pre-wrap;font-family:monospace;margin:0">${code}</pre>
            </div>`;
        }
      }
    })();
  }, [code]);
  return <div ref={ref} className={s.mermaid} />;
}

function Section({ title, children, accent }) {
  return (
    <div className={s.section} style={accent ? { borderLeft: `3px solid var(--accent)` } : {}}>
      {title && <div className={s.secTitle}>{title}</div>}
      {children}
    </div>
  );
}

function InfoBlock({ text }) {
  if (!text) return <div className={s.empty}>Not available.</div>;
  if (typeof text === 'object') {
    return (
      <div className={s.infoBlock}>
        {Object.entries(text).map(([k, v], i) => (
          <div key={i} style={{ marginBottom: '0.5rem' }}>
            <span style={{ fontWeight: 600, color: 'var(--ink1)' }}>{k}:</span> {String(v)}
          </div>
        ))}
      </div>
    );
  }
  return <div className={s.infoBlock}>{text}</div>;
}

export default function DeepResultsDashboard({ data, onReset }) {
  const [tab, setTab] = useState('simple');
  const d = data.deepAnalysis || {};
  const secIssues = d.securityIssues || [];
  const highSec = secIssues.filter(i => i?.severity?.toLowerCase() === 'high').length;

  return (
    <div className={s.wrap}>
      {/* Top bar */}
      <div className={s.topBar}>
        <div>
          <div className={s.projName}>{data.projectName || 'Project'}</div>
          <div className={s.projMeta}>{data.fileCount} files · {data.totalLines?.toLocaleString()} lines · {data.language || 'Multi-language'}</div>
        </div>
        <div className={s.topActions}>
          <div className={s.exportRow}>
            <button className={s.expBtn} onClick={() => exportPDF(data)}>↓ PDF</button>
          </div>
          <button className={s.resetBtn} onClick={onReset}>← New Project</button>
        </div>
      </div>

      {/* Summary cards */}
      <div className={s.cards}>
        <div className={s.card}>
          <div className={s.cardNum} style={{ color: d.qualityScore >= 7 ? 'var(--green)' : d.qualityScore >= 5 ? 'var(--amber)' : 'var(--red)' }}>
            {d.qualityScore || '—'}<span className={s.cardUnit}>/10</span>
          </div>
          <div className={s.cardLabel}>Quality Score</div>
        </div>
        <div className={s.card}>
          <div className={s.cardNum} style={{ color: highSec > 0 ? 'var(--red)' : 'var(--green)' }}>{secIssues.length}</div>
          <div className={s.cardLabel}>Security Issues</div>
        </div>
        <div className={s.card}>
          <div className={s.cardNum}>{d.totalFeatures || (d.featureList?.length) || '—'}</div>
          <div className={s.cardLabel}>Features Found</div>
        </div>
        <div className={s.card}>
          <div className={s.cardNum}>{d.userRolesList?.length || d.rolesCount || '—'}</div>
          <div className={s.cardLabel}>User Roles</div>
        </div>
        <div className={s.card}>
          <div className={s.cardNum}>{data.techStack?.length || '—'}</div>
          <div className={s.cardLabel}>Technologies</div>
        </div>
      </div>

      {/* Tabs */}
      <div className={s.tabsWrap}>
        <div className={s.tabs}>
          {TABS.map(t => (
            <button key={t.id} className={`${s.tab} ${tab === t.id ? s.tabActive : ''}`} onClick={() => setTab(t.id)}>
              <span>{t.icon}</span>
              <span className={s.tabLabel}>{t.label}</span>
              {t.id === 'security' && highSec > 0 && <span className={s.tabBadge}>{highSec}</span>}
            </button>
          ))}
        </div>
      </div>

      {/* Content */}
      <div className={s.content}>

        {/* WHAT IT DOES */}
        {tab === 'simple' && (
          <div className={s.tabContent}>
            <div className={s.tabHead}>
              <h2 className={s.tabTitle}>What This Project Does</h2>
              <p className={s.tabSub}>Explained simply — no technical jargon. Even a non-tech person can understand.</p>
            </div>
            <Section title="Simple Explanation" accent>
              <InfoBlock text={d.simpleExplanation} />
            </Section>
            <Section title="The Problem It Solves">
              <InfoBlock text={d.problemItSolves} />
            </Section>
            <Section title="Who Uses This Project">
              <InfoBlock text={d.targetUsers} />
            </Section>
            <Section title="How It Works — Step by Step">
              <InfoBlock text={d.howItWorks} />
            </Section>
          </div>
        )}

        {/* ROLES */}
        {tab === 'roles' && (
          <div className={s.tabContent}>
            <div className={s.tabHead}>
              <h2 className={s.tabTitle}>User Roles & Permissions</h2>
              <p className={s.tabSub}>Who can do what in this system.</p>
            </div>
            <Section title="All Roles Overview" accent>
              <InfoBlock text={d.rolesOverview} />
            </Section>
            {(d.userRolesList || []).map((role, i) => (
              <div key={i} className={s.roleCard}>
                <div className={s.roleHeader}>
                  <span className={s.roleIcon}>{role.icon || '👤'}</span>
                  <div>
                    <div className={s.roleName}>{role.name}</div>
                    <div className={s.roleDesc}>{role.description}</div>
                  </div>
                </div>
                {role.permissions?.length > 0 && (
                  <div className={s.perms}>
                    {role.permissions.map((p, pi) => (
                      <span key={pi} className={s.perm}>{p}</span>
                    ))}
                  </div>
                )}
                {role.cannotDo?.length > 0 && (
                  <div className={s.cannotDo}>
                    <span className={s.cannotLabel}>Cannot:</span>
                    {role.cannotDo.map((c, ci) => <span key={ci} className={s.cannot}>{c}</span>)}
                  </div>
                )}
              </div>
            ))}
            {!d.userRolesList?.length && <InfoBlock text={d.rolesOverview || 'No roles data available.'} />}
          </div>
        )}

        {/* FEATURES */}
        {tab === 'features' && (
          <div className={s.tabContent}>
            <div className={s.tabHead}>
              <h2 className={s.tabTitle}>Complete Feature List</h2>
              <p className={s.tabSub}>Every feature found in the codebase, explained in detail.</p>
            </div>
            <Section title="Feature Summary" accent>
              <InfoBlock text={d.featureSummary} />
            </Section>
            {(d.featureList || []).map((feat, i) => (
              <div key={i} className={s.featCard}>
                <div className={s.featHeader}>
                  <span className={s.featNum}>{i + 1}</span>
                  <div className={s.featName}>{feat.name}</div>
                  <span className={`${s.featType} ${feat.type === 'Core' ? s.featCore : feat.type === 'Admin' ? s.featAdmin : s.featOther}`}>{feat.type}</span>
                </div>
                <div className={s.featDesc}>{feat.description}</div>
                {feat.howItWorks && <div className={s.featHow}><strong>How:</strong> {feat.howItWorks}</div>}
              </div>
            ))}
            {!d.featureList?.length && <InfoBlock text={d.featureSummary || 'Feature list not available.'} />}
          </div>
        )}

        {/* FLOW DIAGRAM */}
        {tab === 'flow' && (
          <div className={s.tabContent}>
            <div className={s.tabHead}>
              <h2 className={s.tabTitle}>Flow Diagram</h2>
              <p className={s.tabSub}>Visual map of how data and users move through the system.</p>
            </div>
            {d.flowDiagram && (
              <Section title="System Flow" accent>
                <MermaidDiagram code={d.flowDiagram} />
              </Section>
            )}
            {d.architectureDiagram && (
              <Section title="Architecture Diagram">
                <MermaidDiagram code={d.architectureDiagram} />
              </Section>
            )}
            {!d.flowDiagram && !d.architectureDiagram && <div className={s.empty}>No diagrams generated.</div>}
            <Section title="Flow Explanation">
              <InfoBlock text={d.flowExplanation} />
            </Section>
          </div>
        )}

        {/* ARCHITECTURE */}
        {tab === 'architecture' && (
          <div className={s.tabContent}>
            <div className={s.tabHead}>
              <h2 className={s.tabTitle}>Architecture Deep Dive</h2>
              <p className={s.tabSub}>How the system is structured and how each part connects.</p>
            </div>
            <Section title="Architecture Overview" accent>
              <InfoBlock text={d.architectureOverview} />
            </Section>
            <Section title="Frontend Structure">
              <InfoBlock text={d.frontendStructure} />
            </Section>
            <Section title="Backend Structure">
              <InfoBlock text={d.backendStructure} />
            </Section>
            <Section title="API Endpoints">
              {(d.apiEndpoints || []).length > 0 ? (
                <div className={s.apiList}>
                  {d.apiEndpoints.map((ep, i) => (
                    <div key={i} className={s.apiItem}>
                      <span className={`${s.method} ${s['method_' + (ep.method || 'GET').toLowerCase()]}`}>{ep.method || 'GET'}</span>
                      <span className={s.apiPath}>{ep.path}</span>
                      <span className={s.apiDesc}>{ep.description}</span>
                    </div>
                  ))}
                </div>
              ) : <InfoBlock text={d.apiOverview} />}
            </Section>
            <Section title="Folder Structure">
              {data.folderStructure ? <div className={s.codeBlock}><pre>{data.folderStructure.substring(0, 3000)}</pre></div> : <InfoBlock text="Not available." />}
            </Section>
          </div>
        )}

        {/* DATABASE */}
        {tab === 'database' && (
          <div className={s.tabContent}>
            <div className={s.tabHead}>
              <h2 className={s.tabTitle}>Database Analysis</h2>
              <p className={s.tabSub}>What data is stored, how it's structured, and how tables relate.</p>
            </div>
            <Section title="Database Overview" accent>
              <InfoBlock text={d.databaseOverview} />
            </Section>
            <Section title="Tables & Collections">
              {(d.tables || []).length > 0 ? (
                d.tables.map((t, i) => (
                  <div key={i} className={s.tableCard}>
                    <div className={s.tableName}>🗄️ {t.name}</div>
                    <div className={s.tableDesc}>{t.description}</div>
                    {t.fields?.length > 0 && (
                      <div className={s.fields}>
                        {t.fields.map((f, fi) => <span key={fi} className={s.field}>{f}</span>)}
                      </div>
                    )}
                  </div>
                ))
              ) : <InfoBlock text={d.databaseOverview || 'Database info not available.'} />}
            </Section>
            <Section title="Data Relationships">
              <InfoBlock text={d.dataRelationships} />
            </Section>
          </div>
        )}

        {/* TECH STACK */}
        {tab === 'techstack' && (
          <div className={s.tabContent}>
            <div className={s.tabHead}>
              <h2 className={s.tabTitle}>Tech Stack — Deep Explanation</h2>
              <p className={s.tabSub}>Why each technology was chosen, what it does, and what else could have been used.</p>
            </div>
            <Section title="Overall Tech Summary" accent>
              <InfoBlock text={d.techSummary} />
            </Section>
            {(d.techStackDetailed || data.techStack || []).map((t, i) => (
              <div key={i} className={s.techCard}>
                <div className={s.techHeader}>
                  <div className={s.techName}>{t.name}</div>
                  <span className={s.techCat}>{t.category}</span>
                  {t.version && <span className={s.techVer}>v{t.version}</span>}
                </div>
                <div className={s.techDesc}><strong>What it does:</strong> {t.description}</div>
                {t.whyUsed && <div className={s.techWhy}><strong>Why it was chosen:</strong> {t.whyUsed}</div>}
                {t.alternatives && <div className={s.techAlt}><strong>Alternatives:</strong> {t.alternatives}</div>}
              </div>
            ))}
          </div>
        )}

        {/* SECURITY */}
        {tab === 'security' && (
          <div className={s.tabContent}>
            <div className={s.tabHead}>
              <h2 className={s.tabTitle}>Security Audit</h2>
              <p className={s.tabSub}>Vulnerabilities, exposed secrets, missing checks.</p>
            </div>
            <Section title="Security Summary" accent>
              <InfoBlock text={d.securitySummary} />
            </Section>
            {secIssues.length === 0 ? (
              <div className={s.allClear}>✅ No security issues found! Codebase looks clean.</div>
            ) : (
              <div className={s.issueList}>
                {secIssues.map((issue, i) => {
                  const sev = issue.severity?.toLowerCase();
                  return (
                    <div key={i} className={`${s.issue} ${sev==='high'?s.issueH:sev==='medium'?s.issueM:s.issueL}`}>
                      <div className={s.issueTop}>
                        <span className={`${s.sevBadge} ${sev==='high'?s.sevH:sev==='medium'?s.sevM:s.sevL}`}>{issue.severity}</span>
                        <span className={s.issueFile}>{issue.file}</span>
                        {issue.line && <span className={s.issueLine}>L{issue.line}</span>}
                      </div>
                      <div className={s.issueText}>{issue.issue}</div>
                      {issue.recommendation && <div className={s.issueRec}>💡 {issue.recommendation}</div>}
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        )}

        {/* QUALITY */}
        {tab === 'quality' && (
          <div className={s.tabContent}>
            <div className={s.tabHead}>
              <h2 className={s.tabTitle}>Code Quality Report</h2>
              <p className={s.tabSub}>Real score with specific issues found in your code.</p>
            </div>
            <div className={s.qualityHero}>
              <div className={s.qScore} style={{ color: d.qualityScore >= 7 ? 'var(--green)' : d.qualityScore >= 5 ? 'var(--amber)' : 'var(--red)' }}>
                {d.qualityScore || '—'}<span className={s.qDen}>/10</span>
              </div>
              <div className={s.qSummary}>{d.qualitySummary || 'Analysis not available.'}</div>
            </div>
            {d.qualityIssues?.length > 0 && <Section title="Issues Found">
              {d.qualityIssues.map((q, i) => <div key={i} className={s.qualItem}><span className={s.dot} style={{background:'var(--red)'}}/>  {q}</div>)}
            </Section>}
            {d.qualitySuggestions?.length > 0 && <Section title="Suggestions">
              {d.qualitySuggestions.map((q, i) => <div key={i} className={s.qualItem}><span className={s.dot} style={{background:'var(--green)'}}/>  {q}</div>)}
            </Section>}
            {d.goodPractices?.length > 0 && <Section title="What's Done Well ✅">
              {d.goodPractices.map((q, i) => <div key={i} className={s.qualItem}><span className={s.dot} style={{background:'var(--accent)'}}/>  {q}</div>)}
            </Section>}
          </div>
        )}

        {/* IMPROVEMENTS */}
        {tab === 'improvements' && (
          <div className={s.tabContent}>
            <div className={s.tabHead}>
              <h2 className={s.tabTitle}>Improvement Roadmap</h2>
              <p className={s.tabSub}>Exactly what to fix, how to fix it, and in what priority.</p>
            </div>
            <Section title="Overall Recommendation" accent>
              <InfoBlock text={d.improvementSummary} />
            </Section>
            {(d.improvements || []).map((imp, i) => (
              <div key={i} className={`${s.impCard} ${imp.priority==='High'?s.impH:imp.priority==='Medium'?s.impM:s.impL}`}>
                <div className={s.impHeader}>
                  <span className={`${s.impPriority} ${imp.priority==='High'?s.priH:imp.priority==='Medium'?s.priM:s.priL}`}>{imp.priority || 'Medium'}</span>
                  <div className={s.impTitle}>{imp.title}</div>
                </div>
                <div className={s.impDesc}>{imp.description}</div>
                {imp.howToFix && <div className={s.impFix}><strong>How to fix:</strong> {imp.howToFix}</div>}
                {imp.codeExample && <div className={s.codeBlock}><div className={s.codeLabel}>Example</div><pre>{imp.codeExample}</pre></div>}
              </div>
            ))}
            {!d.improvements?.length && <InfoBlock text={d.improvementSummary || 'No improvement data available.'} />}
          </div>
        )}
      </div>
    </div>
  );
}
