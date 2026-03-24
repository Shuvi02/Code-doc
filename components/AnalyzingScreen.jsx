import React, { useState, useEffect } from 'react';
import s from './AnalyzingScreen.module.css';

const STEPS = [
  { icon: '📂', text: 'Reading all project files...' },
  { icon: '🧠', text: 'Understanding what the project does...' },
  { icon: '👥', text: 'Identifying user roles & permissions...' },
  { icon: '🔄', text: 'Mapping data flow & features...' },
  { icon: '🏗️', text: 'Analyzing architecture & components...' },
  { icon: '🗄️', text: 'Analyzing database structure...' },
  { icon: '🔐', text: 'Running security audit...' },
  { icon: '⚡', text: 'Detecting tech stack & alternatives...' },
  { icon: '📊', text: 'Computing code quality score...' },
  { icon: '📈', text: 'Generating improvement roadmap...' },
  { icon: '🔬', text: 'Building flow diagrams...' },
  { icon: '✍️', text: 'Writing full documentation...' },
];

export default function AnalyzingScreen({ projectName }) {
  const [step, setStep] = useState(0);
  useEffect(() => {
    const t = setInterval(() => setStep(p => p < STEPS.length - 1 ? p + 1 : p), 2200);
    return () => clearInterval(t);
  }, []);

  return (
    <div className={s.wrap}>
      <div className={s.card}>
        <div className={s.icon}>🔬</div>
        <h2 className={s.title}>Deep analyzing <em>{projectName || 'your project'}</em></h2>
        <p className={s.sub}>Reading every file. Understanding every feature. This takes 30–60 seconds.</p>
        <div className={s.bar}><div className={s.fill} style={{ width: `${((step+1)/STEPS.length)*100}%` }} /></div>
        <div className={s.steps}>
          {STEPS.map((st, i) => (
            <div key={i} className={`${s.step} ${i < step ? s.done : i === step ? s.active : s.pending}`}>
              <span className={s.sIcon}>{st.icon}</span>
              <span className={s.sText}>{st.text}</span>
              {i < step && <span className={s.check}>✓</span>}
              {i === step && <span className={s.spinner} />}
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
