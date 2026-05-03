'use client';
import { useEffect, useRef, useState } from 'react';
import { useApp } from '@/lib/AppContext';

export default function Toast() {
  const { state } = useApp();
  return null; // Toast is rendered by the global singleton below
}

// Singleton toast — rendered once in the layout
let _setMsg = null;
export function ToastHost() {
  const [msg, setMsg] = useState('');
  const [visible, setVisible] = useState(false);
  const timer = useRef(null);
  _setMsg = (m) => {
    setMsg(m); setVisible(true);
    clearTimeout(timer.current);
    timer.current = setTimeout(() => setVisible(false), 3200);
  };
  return (
    <div className={`toast ${visible ? 'show' : ''}`}>
      <span>✨</span>
      <span>{msg}</span>
    </div>
  );
}

export function toast(msg) { _setMsg?.(msg); }
