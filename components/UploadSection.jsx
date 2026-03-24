import React, { useState, useRef } from 'react';
import s from './UploadSection.module.css';

export default function UploadSection({ onAnalyze, isLoading }) {
  const [mode, setMode] = useState('zip');
  const [file, setFile] = useState(null);
  const [url, setUrl] = useState('');
  const [drag, setDrag] = useState(false);
  const ref = useRef();

  function handleFile(f) {
    if (!f) return;
    if (!f.name.endsWith('.zip')) { alert('Please upload a .zip file.'); return; }
    setFile(f);
  }

  function handleSubmit() {
    if (mode === 'zip' && !file) { alert('Please upload a zip file.'); return; }
    if (mode === 'github' && !url.includes('github.com')) { alert('Please enter a valid GitHub URL.'); return; }
    onAnalyze({ mode, file, githubUrl: url.trim() });
  }

  return (
    <div className={s.page}>
      <div className={s.hero}>
        <div className={s.badge}>🔬 Deep Codebase Intelligence</div>
        <h1 className={s.title}>Upload your project.<br /><em>AI explains everything.</em></h1>
        <p className={s.sub}>Not just docs — CodeDoc AI reads your code like a senior developer and explains what the project does, who uses it, how it works, and how to improve it. In plain English.</p>
      </div>

      <div className={s.card}>
        <div className={s.toggle}>
          <button className={`${s.tBtn} ${mode==='zip'?s.tActive:''}`} onClick={()=>setMode('zip')}>📦 Upload ZIP</button>
          <button className={`${s.tBtn} ${mode==='github'?s.tActive:''}`} onClick={()=>setMode('github')}>🔗 GitHub URL</button>
        </div>

        {mode === 'zip' && (
          <div className={`${s.drop} ${drag?s.dragging:''} ${file?s.hasFile:''}`}
            onDragOver={e=>{e.preventDefault();setDrag(true);}}
            onDragLeave={()=>setDrag(false)}
            onDrop={e=>{e.preventDefault();setDrag(false);handleFile(e.dataTransfer.files[0]);}}
            onClick={()=>ref.current.click()}>
            <input ref={ref} type="file" accept=".zip" style={{display:'none'}} onChange={e=>handleFile(e.target.files[0])} />
            {file ? (
              <div className={s.fileRow}>
                <span style={{fontSize:32}}>📦</span>
                <div><div className={s.fileName}>{file.name}</div><div className={s.fileMeta}>{(file.size/1024).toFixed(0)} KB · click to change</div></div>
                <button className={s.removeBtn} onClick={e=>{e.stopPropagation();setFile(null);}}>✕</button>
              </div>
            ) : (
              <div className={s.dropInner}>
                <div style={{fontSize:44,marginBottom:8}}>📁</div>
                <div className={s.dropText}>Drop your project <strong>.zip</strong> here</div>
                <div className={s.dropSub}>or <span className={s.link}>browse files</span></div>
                <div className={s.dropHint}>Max 50MB · All languages supported</div>
              </div>
            )}
          </div>
        )}

        {mode === 'github' && (
          <div className={s.ghWrap}>
            <div className={s.ghInput}>
              <span style={{fontSize:18}}>🔗</span>
              <input type="url" placeholder="https://github.com/username/repository" value={url} onChange={e=>setUrl(e.target.value)} className={s.ghField} />
            </div>
            <p className={s.ghHint}>Public repositories only. For private repos add GITHUB_TOKEN in server .env</p>
          </div>
        )}

        <button className={s.btnAnalyze} onClick={handleSubmit} disabled={isLoading}>
          {isLoading ? <><span className={s.spin}/> Analyzing in depth...</> : '🔬 Run Deep Analysis →'}
        </button>
      </div>

      <div className={s.what}>
        <div className={s.whatTitle}>What you'll get:</div>
        <div className={s.grid}>
          {[
            ['🎯','Simple Explanation','What the project does — in plain English, no jargon'],
            ['👥','Roles & Permissions','Admin, User, Manager — what each can do'],
            ['🔄','Flow Diagram','How data moves from click to database and back'],
            ['⚙️','Every Feature Explained','Each feature broken down step by step'],
            ['🏗️','Architecture Deep Dive','How components connect and talk to each other'],
            ['🗄️','Database Analysis','Tables, relationships, what data is stored'],
            ['🔐','Security Audit','Vulnerabilities, missing checks, exposed secrets'],
            ['📈','Improvement Roadmap','Exactly what to fix and how, with examples'],
            ['⚡','Tech Stack — Why & Alternatives','Why each tech was chosen and what else could work'],
            ['📊','Code Quality Score','Real score with specific issues in your code'],
          ].map(([icon, title, desc], i) => (
            <div key={i} className={s.item}>
              <span className={s.itemIcon}>{icon}</span>
              <div><div className={s.itemTitle}>{title}</div><div className={s.itemDesc}>{desc}</div></div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
