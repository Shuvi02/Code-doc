'use client';

import React, { useState, useCallback } from 'react';
import Navbar from '@/components/Navbar';
import UploadSection from '@/components/UploadSection';
import AnalyzingScreen from '@/components/AnalyzingScreen';
import DeepResultsDashboard from '@/components/DeepResultsDashboard';
import { uploadZip, analyzeGithub, deepAnalyze } from '@/lib/api';

const STEP = { UPLOAD: 'upload', ANALYZING: 'analyzing', RESULTS: 'results' };

export default function Home() {
  const [step, setStep] = useState(STEP.UPLOAD);
  const [projName, setProjName] = useState('');
  const [results, setResults] = useState(null);
  const [error, setError] = useState('');

  const handleAnalyze = useCallback(async ({ mode, file, githubUrl }) => {
    setStep(STEP.ANALYZING);
    setError('');
    try {
      let codeContext = {};
      if (mode === 'zip') {
        setProjName(file.name.replace('.zip', ''));
        codeContext = await uploadZip(file);
      } else {
        const name = githubUrl.split('/').slice(-2).join('/');
        setProjName(name);
        codeContext = await analyzeGithub(githubUrl);
      }
      const deepResult = await deepAnalyze(codeContext);
      setResults({ ...codeContext, ...deepResult, deepAnalysis: deepResult, techStack: deepResult.techStackDetailed || [] });
      setStep(STEP.RESULTS);
    } catch (err) {
      console.error(err);
      setError(err.message || 'Analysis failed. Check your GROQ_API_KEY in .env.');
      setStep(STEP.UPLOAD);
    }
  }, []);

  const handleReset = useCallback(() => {
    setStep(STEP.UPLOAD); setResults(null); setProjName(''); setError('');
  }, []);

  return (
    <main>
      <Navbar />
      {error && (
        <div style={{ maxWidth:780, margin:'1rem auto', padding:'0 1.5rem' }}>
          <div style={{ background:'var(--red-light)', border:'1px solid var(--red-border)', borderRadius:'var(--r-md)', padding:'1rem 1.25rem', color:'var(--red)', fontSize:14 }}>
            ⚠️ {error}
          </div>
        </div>
      )}
      {step === STEP.UPLOAD && <UploadSection onAnalyze={handleAnalyze} isLoading={false} />}
      {step === STEP.ANALYZING && <AnalyzingScreen projectName={projName} />}
      {step === STEP.RESULTS && results && <DeepResultsDashboard data={results} onReset={handleReset} />}
    </main>
  );
}
