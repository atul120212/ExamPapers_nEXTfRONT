'use client';
import { useEffect } from 'react';
import { useApp } from '@/lib/AppContext';
import Navbar from '@/components/Navbar';
import StepWizard from '@/components/StepWizard';
import PapersPage from '@/components/PapersPage';
import UploadModal from '@/components/UploadModal';
import LoginModal from '@/components/LoginModal';
import { ToastHost, toast } from '@/components/Toast';
import { fetchConfig } from '@/lib/api';
import { initSupabase } from '@/lib/supabase';

export default function Home() {
  const { state, set } = useApp();
  const { step, mode, config } = state;

  // Load config + init Supabase once
  useEffect(() => {
    fetchConfig()
      .then(async (cfg) => {
        set({ config: cfg });
        // Initialise Supabase client using keys from backend config
        if (cfg.SUPABASE_URL && cfg.SUPABASE_ANON_KEY) {
          const sb = initSupabase(cfg.SUPABASE_URL, cfg.SUPABASE_ANON_KEY);
          set({ supabaseUrl: cfg.SUPABASE_URL, supabaseKey: cfg.SUPABASE_ANON_KEY });
          
          // Restore session automatically
          const { data: { session } } = await sb.auth.getSession();
          if (session?.user) {
            let role = 'user';
            try {
              const { data, error } = await sb.rpc('get_user_role', { user_id: session.user.id });
              if (!error && data) role = data;
            } catch {}
            set({ user: session.user, userRole: role });
          }
        }
      })
      .catch(() => toast('Could not load configuration. Is the backend running?'));
  }, []); // eslint-disable-line react-hooks/exhaustive-deps

  function handleSetMode(m) {
    set({
      mode: m, step: 1,
      board: '', cls: '', stream: '', branch: '',
      filters: { years: [], types: [], subjects: [] },
    });
  }

  return (
    <>
      <Navbar />

      {/* ── HERO (step 0) ── */}
      {step === 0 && (
        <section className="hero">
          <div className="hero-inner">
            <div className="hero-badge">
              <span /> Free · No Login Required · Always Updated
            </div>
            <h1>India&apos;s <em>Largest</em><br />Exam Paper Archive</h1>
            <p className="hero-sub">
              Browse, download and preview past year question papers for CBSE,
              ICSE, B.Tech, BCA, MCA and more — all in one place.
            </p>

            <div className="mode-row">
              {[
                { id: 'school',   icon: '🏫', title: 'School Board',        desc: 'CBSE, ICSE, State Boards — Class 9 to 12' },
                { id: 'college',  icon: '🎓', title: 'College / University', desc: 'B.Tech, BCA, MBA, M.Tech and more' },
                { id: 'entrance', icon: '📝', title: 'Entrance Exams',       desc: 'JEE, NEET, CUET and other competitive exams' },
              ].map(card => (
                <button
                  key={card.id}
                  className={`mode-card ${mode === card.id ? 'active' : ''}`}
                  onClick={() => handleSetMode(card.id)}
                >
                  <span className="mode-icon">{card.icon}</span>
                  <div className="mode-title">{card.title}</div>
                  <div className="mode-desc">{card.desc}</div>
                </button>
              ))}
            </div>

            <div className="stats-row">
              <div><span className="stat-n">10,000+</span><span className="stat-l">Papers</span></div>
              <div><span className="stat-n">50+</span><span className="stat-l">Boards</span></div>
              <div><span className="stat-n">100+</span><span className="stat-l">Subjects</span></div>
            </div>
          </div>
        </section>
      )}

      {/* ── STEP WIZARD (steps 1–3) ── */}
      {step > 0 && step < 4 && (
        <div style={{ maxWidth: 1360, margin: '0 auto', padding: '1.5rem' }}>
          {config
            ? <StepWizard config={config} />
            : (
              <div className="step-wizard" style={{ textAlign: 'center', padding: '3rem' }}>
                <div className="loading-spinner" />
                <p style={{ color: 'var(--muted)', fontWeight: 600, marginTop: '0.5rem' }}>
                  Loading options…
                </p>
                <button className="btn-lg btn-ghost" style={{ marginTop: '1.5rem' }}
                  onClick={() => set({ step: 0 })}>
                  ← Back
                </button>
              </div>
            )
          }
        </div>
      )}

      {/* ── RESULTS (step 4) ── */}
      {step === 4 && <PapersPage />}

      {/* Modals */}
      <LoginModal />
      <UploadModal />
      <ToastHost />
    </>
  );
}
