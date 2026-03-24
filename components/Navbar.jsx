import React from 'react';
import s from './Navbar.module.css';
export default function Navbar() {
  return (
    <nav className={s.nav}>
      <div className={s.inner}>
        <div className={s.logo}><span>🔬</span><span className={s.name}>CodeDoc<em>AI</em></span></div>
        <div className={s.tag}>Deep Codebase Intelligence</div>
      </div>
    </nav>
  );
}
