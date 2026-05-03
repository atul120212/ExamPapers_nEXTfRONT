'use client';
import { useState } from 'react';
import { useApp } from '@/lib/AppContext';
import { getSupabase } from '@/lib/supabase';
import { toast } from './Toast';

export default function LoginModal() {
  const { state, set } = useApp();
  const [mode, setMode] = useState('login'); // 'login' | 'signup'
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);

  if (!state.loginOpen) return null;

  const sb = getSupabase(state.supabaseUrl, state.supabaseKey);

  function close() {
    set({ loginOpen: false });
    setEmail(''); setPassword(''); setMode('login');
  }

  async function handleSubmit(e) {
    e.preventDefault();
    if (!sb) { toast('Auth service not available.'); return; }
    setLoading(true);

    try {
      if (mode === 'signup') {
        toast('Creating your account…');
        const { error } = await sb.auth.signUp({ email, password });
        if (error) throw error;
        toast('Account created! Please login.');
        setMode('login');
      } else {
        toast('Authenticating…');
        const { data, error } = await sb.auth.signInWithPassword({ email, password });
        if (error) throw error;

        // Fetch role via secure RPC
        let role = 'user';
        try {
          const { data: rpcData, error: rpcError } = await sb.rpc('get_user_role', { user_id: data.user.id });
          if (!rpcError && rpcData) role = rpcData;
        } catch {}

        set({ user: data.user, userRole: role, loginOpen: false });
        toast(`Welcome back, ${data.user.email.split('@')[0]}!`);
        close();
      }
    } catch (err) {
      toast((mode === 'login' ? 'Login' : 'Signup') + ' failed: ' + err.message);
    } finally {
      setLoading(false);
    }
  }

  async function handleLogout() {
    if (!sb) return;
    await sb.auth.signOut();
    set({ user: null, userRole: 'user', loginOpen: false });
    toast('Logged out successfully.');
  }

  // ── Already logged in → show account panel ──
  if (state.user) {
    return (
      <div className="modal-overlay" onClick={close}>
        <div className="modal" style={{ maxWidth: 360 }} onClick={e => e.stopPropagation()}>
          <div className="modal-header">
            <div className="modal-title">My Account</div>
            <button className="modal-close" onClick={close}>✕</button>
          </div>
          <div className="modal-body" style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
            <div style={{ background: 'var(--page)', borderRadius: 'var(--r-md)', padding: '14px 16px' }}>
              <div style={{ fontSize: 11, color: 'var(--muted)', fontWeight: 700, textTransform: 'uppercase', marginBottom: 4 }}>
                {state.userRole}
              </div>
              <div style={{ fontSize: 15, fontWeight: 700, color: 'var(--text)' }}>
                {state.user.email}
              </div>
            </div>

            <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap' }}>
              <button className="btn-lg btn-primary" style={{ flex: 1 }}
                onClick={() => { close(); set({ uploadOpen: true }); }}>
                📤 Upload Paper
              </button>
              <button className="btn-lg btn-ghost" style={{ flex: 1 }} onClick={handleLogout}>
                Sign Out
              </button>
            </div>
          </div>
        </div>
      </div>
    );
  }

  // ── Login / Signup form ──
  return (
    <div className="modal-overlay" onClick={close}>
      <div className="modal" style={{ maxWidth: 400 }} onClick={e => e.stopPropagation()}>
        <div className="modal-header">
          <div className="modal-title">
            {mode === 'login' ? 'Admin / Contributor Login' : 'Create Account'}
          </div>
          <button className="modal-close" onClick={close}>✕</button>
        </div>
        <div className="modal-body">
          <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: 15 }}>
            <div>
              <label className="field-label">Email Address</label>
              <input
                className="field-input" type="email" required
                placeholder="you@example.com"
                value={email} onChange={e => setEmail(e.target.value)}
              />
            </div>
            <div>
              <label className="field-label">Password</label>
              <input
                className="field-input" type="password" required
                placeholder="••••••••" minLength={6}
                value={password} onChange={e => setPassword(e.target.value)}
              />
            </div>

            <button type="submit" className="btn-lg btn-primary" disabled={loading}
              style={{ width: '100%', justifyContent: 'center' }}>
              {loading ? 'Please wait…' : mode === 'login' ? 'Sign In' : 'Create Account'}
            </button>

            <p style={{ textAlign: 'center', fontSize: 12, color: 'var(--muted)', margin: 0 }}>
              {mode === 'login' ? "Don't have an account?" : 'Already have an account?'}{' '}
              <button type="button"
                style={{ background: 'none', border: 'none', color: 'var(--teal)', fontWeight: 700, cursor: 'pointer', fontSize: 12 }}
                onClick={() => setMode(m => m === 'login' ? 'signup' : 'login')}>
                {mode === 'login' ? 'Sign Up' : 'Login'}
              </button>
            </p>
          </form>
        </div>
      </div>
    </div>
  );
}
