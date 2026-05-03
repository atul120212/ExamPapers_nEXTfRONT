'use client';
import { useState } from 'react';
import { useApp } from '@/lib/AppContext';
import { uploadPaper, parseExamFilename } from '@/lib/api';
import { toast } from './Toast';

const PAPER_TYPES = ['Board Exam', 'End Sem', 'Mid Sem', 'Sample Paper', 'Practice Paper'];

export default function UploadModal() {
  const { state, set, loadPapers } = useApp();
  const [form, setForm] = useState({ subject: '', year: '2025', board: '', cls: '', stream: '', paper_type: 'Board Exam' });
  const [parsed, setParsed] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [file, setFile] = useState(null);

  if (!state.uploadOpen) return null;

  function close() { set({ uploadOpen: false }); setParsed(false); setForm({ subject: '', year: '2025', board: '', cls: '', stream: '', paper_type: 'Board Exam' }); setFile(null); }

  function handleFile(e) {
    const f = e.target.files?.[0];
    if (!f) return;
    setFile(f);
    const p = parseExamFilename(f.name);
    const updated = {
      subject:    p.subject    || form.subject,
      year:       p.year       || form.year,
      board:      p.board      || form.board,
      cls:        p.cls        || form.cls,
      stream:     p.stream     || form.stream,
      paper_type: p.paper_type || form.paper_type,
    };
    setForm(updated);
    setParsed(!!(p.subject || p.year || p.cls || p.board || p.stream));
  }

  async function handleSubmit(e) {
    e.preventDefault();
    if (!file) return toast('Please select a PDF file.');
    setUploading(true);
    try {
      const fd = new FormData();
      fd.append('file', file);
      Object.entries(form).forEach(([k, v]) => fd.append(k, v));
      await uploadPaper(fd);
      toast('Paper uploaded successfully!');
      close();
      if (state.step === 4) loadPapers({});
    } catch (err) {
      toast('Upload failed: ' + err.message);
    } finally {
      setUploading(false);
    }
  }

  const f = (key) => ({ value: form[key], onChange: e => setForm(p => ({ ...p, [key]: e.target.value })) });

  return (
    <div className="modal-overlay" onClick={close}>
      <div className="modal" style={{ maxWidth: 560 }} onClick={e => e.stopPropagation()}>
        <div className="modal-header">
          <div className="modal-title">Upload Exam Paper</div>
          <button className="modal-close" onClick={close}>✕</button>
        </div>
        <div className="modal-body">
          {parsed && (
            <div className="parse-badge">
              ✨ <strong>Auto-filled</strong> from filename — please verify and correct if needed.
            </div>
          )}
          <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: 13 }}>
            <div>
              <label className="field-label">PDF File</label>
              <input type="file" accept="application/pdf" required onChange={handleFile}
                className="field-input" style={{ cursor: 'pointer' }} />
            </div>

            <div style={{ display: 'grid', gridTemplateColumns: '1fr 120px', gap: 12 }}>
              <div>
                <label className="field-label">Subject Name</label>
                <input className="field-input" placeholder="e.g. Artificial Intelligence" required {...f('subject')} />
              </div>
              <div>
                <label className="field-label">Year</label>
                <input className="field-input" type="number" min="2000" max="2099" required {...f('year')} />
              </div>
            </div>

            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12 }}>
              <div>
                <label className="field-label">Board / University</label>
                <input className="field-input" placeholder="e.g. CBSE, AKTU, DU" required {...f('board')} />
              </div>
              <div>
                <label className="field-label">Class / Course</label>
                <input className="field-input" placeholder="e.g. 12, B.Tech, BCA" required {...f('cls')} />
              </div>
            </div>

            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12 }}>
              <div>
                <label className="field-label">Stream / Branch / Semester</label>
                <input className="field-input" placeholder="e.g. Science, 1st Semester, CSE" {...f('stream')} />
              </div>
              <div>
                <label className="field-label">Paper Type</label>
                <select className="field-select" {...f('paper_type')}>
                  {PAPER_TYPES.map(t => <option key={t} value={t}>{t}</option>)}
                </select>
              </div>
            </div>

            <button type="submit" className="btn-lg btn-primary" disabled={uploading} style={{ width: '100%', justifyContent: 'center', marginTop: 6 }}>
              {uploading ? 'Uploading...' : 'Upload Paper'}
            </button>
          </form>
        </div>
      </div>
    </div>
  );
}
