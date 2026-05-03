'use client';
import { useState } from 'react';
import { useApp } from '@/lib/AppContext';
import { getDownloadLink, deletePaper } from '@/lib/api';
import { toast } from './Toast';

const ICONS = { default: '📄', maths: '📐', physics: '⚛️', chemistry: '🧪', biology: '🧬', english: '📖', history: '🏛️', geography: '🌍', computer: '💻', economics: '📊' };
const BADGE = { cbse: 'badge-cbse', icse: 'badge-icse', aktu: 'badge-aktu', du: 'badge-du', vtu: 'badge-vtu' };

function getIcon(subject = '') {
  const s = subject.toLowerCase();
  return Object.entries(ICONS).find(([k]) => k !== 'default' && s.includes(k))?.[1] ?? ICONS.default;
}

function badgeClass(board = '') {
  return BADGE[board.toLowerCase()] || 'badge-cbse';
}

export default function PaperCard({ paper }) {
  const { state, loadPapers } = useApp();
  const [previewUrl, setPreviewUrl] = useState(null);
  const [previewOpen, setPreviewOpen] = useState(false);

  async function handleDownload() {
    try {
      const { url } = await getDownloadLink(paper.id, true);
      const finalUrl = url.startsWith('http') ? url : `${process.env.NEXT_PUBLIC_API_BASE}${url}`;
      const a = document.createElement('a'); a.href = finalUrl; a.target = '_blank'; a.click();
      toast(`✅ "${paper.subject}" download started!`);
    } catch { toast('❌ Could not get download link.'); }
  }

  async function handlePreview() {
    try {
      const { url } = await getDownloadLink(paper.id);
      const finalUrl = url.startsWith('http') ? url : `${process.env.NEXT_PUBLIC_API_BASE}${url}`;
      setPreviewUrl(finalUrl);
      setPreviewOpen(true);
    } catch { toast('❌ Could not load preview.'); }
  }

  async function handleDelete() {
    if (!confirm(`Are you sure you want to delete "${paper.subject}"? This action cannot be undone.`)) return;
    try {
      await deletePaper(paper.id);
      toast(`🗑️ Deleted "${paper.subject}"`);
      await loadPapers(); // refresh the list
    } catch (e) {
      toast('❌ Deletion failed: ' + e.message);
    }
  }

  return (
    <>
      <div className="paper-card">
        <div className="pc-head">
          <div className="pc-subject">{getIcon(paper.subject)} {paper.subject}</div>
          <span className={`pc-badge ${badgeClass(paper.board)}`}>{paper.board?.toUpperCase()}</span>
        </div>
        <div className="pc-tags">
          <span className="pc-tag">{paper.cls}</span>
          {paper.stream && <span className="pc-tag">{paper.stream}</span>}
          {paper.type && <span className="pc-tag">{paper.type}</span>}
        </div>
        <div className="pc-foot">
          <span className="pc-year">{paper.year}</span>
          <div className="pc-actions">
            {state.userRole === 'admin' && (
              <button className="btn-delete" title="Delete Paper" onClick={handleDelete}>
                🗑️
              </button>
            )}
            <button className="btn-preview" onClick={handlePreview}>👁 Preview</button>
            <button className="btn-dl" onClick={handleDownload}>⬇ Download</button>
          </div>
        </div>
      </div>

      {previewOpen && (
        <div className="modal-overlay" onClick={() => setPreviewOpen(false)}>
          <div className="modal" style={{ maxWidth: '90vw', height: '90vh', display: 'flex', flexDirection: 'column', padding: 0 }} onClick={e => e.stopPropagation()}>
            <div className="modal-header" style={{ padding: '1rem 1.5rem' }}>
              <div className="modal-title">{paper.subject} — {paper.year}</div>
              <button className="modal-close" onClick={() => setPreviewOpen(false)}>✕</button>
            </div>
            <div style={{ flex: 1, background: '#fff' }}>
              <iframe src={previewUrl + '#toolbar=0'} width="100%" height="100%" style={{ border: 'none' }} />
            </div>
          </div>
        </div>
      )}
    </>
  );
}
