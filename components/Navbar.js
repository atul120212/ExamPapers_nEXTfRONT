'use client';
import { useRef, useState } from 'react';
import { useApp } from '@/lib/AppContext';

export default function Navbar() {
  const { state, set, loadPapers } = useApp();
  const [query, setQuery] = useState('');
  const timer = useRef(null);

  function handleSearch(val) {
    setQuery(val);
    clearTimeout(timer.current);
    timer.current = setTimeout(async () => {
      set({ search: val, step: 4, page: 1 });
      await loadPapers({ search: val, step: 4, page: 1 });
    }, 500);
  }

  function goHome() {
    set({
      step: 0, mode: 'school',
      board: '', cls: '', stream: '', branch: '',
      search: '', filters: { years: [], types: [], subjects: [] },
    });
    setQuery('');
  }

  return (
    <nav className="nav">
      <div className="nav-inner">

        {/* Logo → home */}
        <button className="logo" onClick={goHome}
          style={{ background: 'none', border: 'none' }}>
          <div className="logo-mark">V</div>
          <div className="logo-name">Exam<em>Vault</em></div>
        </button>

        {/* Search */}
        <div className="nav-search-wrap">
          <input
            className="nav-search"
            placeholder="Search for subjects, boards, or years..."
            value={query}
            onChange={e => handleSearch(e.target.value)}
            onKeyDown={e => e.key === 'Enter' && handleSearch(query)}
          />
          <span className="nav-search-icon">🔍</span>
        </div>

        {/* Auth area */}
        <div className="nav-pills">
          {state.user ? (
            <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
              {/* role badge */}
              <div style={{ textAlign: 'right' }}>
                <div style={{ fontSize: 10, color: 'rgba(255,255,255,.4)', fontWeight: 700, textTransform: 'uppercase' }}>
                  {state.userRole}
                </div>
                <div style={{ fontSize: 12, color: '#fff', fontWeight: 600 }}>
                  {state.user.email.split('@')[0]}
                </div>
              </div>
              {/* Account / logout */}
              <button
                className="nav-pill"
                style={{ color: 'var(--gold)', border: '1px solid rgba(240,180,41,0.3)' }}
                onClick={() => set({ loginOpen: true })}
              >
                Account
              </button>
            </div>
          ) : (
            <button
              className="nav-pill"
              style={{ color: 'var(--gold)', border: '1px solid rgba(240,180,41,0.3)' }}
              onClick={() => set({ loginOpen: true })}
            >
              Login
            </button>
          )}
        </div>

        {/* Upload button — only for logged-in users */}
        {state.user && (
          <button className="nav-upload" onClick={() => set({ uploadOpen: true })}>
            Upload Paper
          </button>
        )}

      </div>
    </nav>
  );
}
