'use client';
import { useState } from 'react';
import { useApp } from '@/lib/AppContext';

const CURRENT_YEAR = new Date().getFullYear();
const YEARS = Array.from({ length: 15 }, (_, i) => String(CURRENT_YEAR - i));
const PAPER_TYPES = ['Board Exam', 'End Sem', 'Mid Sem', 'Sample Paper', 'Practice Paper'];

export default function SearchFilterBar() {
  const { state, set, loadPapers } = useApp();
  const { config } = state;

  // Local form state
  const [local, setLocal] = useState({
    board: '', cls: '', stream: '', year: '', type: '', subject: '',
  });

  const L = (key) => (e) => setLocal(p => ({ ...p, [key]: e.target.value }));

  // Build board list from config
  const boards = [
    ...(config?.BOARDS || []).map(b => ({ id: b.id, name: b.name })),
    ...(config?.UNIVERSITIES || []).map(u => ({ id: u.id, name: u.name })),
    ...(config?.ENTRANCE_EXAMS || []).map(e => ({ id: e.id, name: e.name })),
  ];

  // Class list
  const classes = [
    ...(config?.CLASSES?.school || []).map(c => ({ id: c.id, name: c.label })),
    ...(config?.COURSES?.ug || []).map(c => ({ id: c.id, name: c.name })),
    ...(config?.COURSES?.pg || []).map(c => ({ id: c.id, name: c.name })),
    ...(config?.COURSES?.diploma || []).map(c => ({ id: c.id, name: c.name })),
  ];

  async function handleSearch(e) {
    e.preventDefault();
    const newFilters = {
      years:    local.year  ? [local.year]  : [],
      types:    local.type  ? [local.type]  : [],
      subjects: local.subject ? [local.subject] : [],
    };
    const overrides = {
      board:   local.board,
      cls:     local.cls,
      stream:  local.stream,
      search:  local.subject,
      filters: newFilters,
      step: 4, page: 1,
    };
    set(overrides);
    await loadPapers(overrides);
  }

  async function handleReset() {
    const empty = { board: '', cls: '', stream: '', year: '', type: '', subject: '' };
    setLocal(empty);
    const overrides = {
      board: '', cls: '', stream: '', search: '',
      filters: { years: [], types: [], subjects: [] },
      step: 4, page: 1,
    };
    set(overrides);
    await loadPapers(overrides);
  }

  // Active chips — show what's currently filtered
  const chips = [];
  if (state.board) chips.push({ label: `Board: ${state.board.toUpperCase()}`, key: 'board' });
  if (state.cls)   chips.push({ label: `Class: ${state.cls}`,                key: 'cls' });
  if (state.stream) chips.push({ label: `Stream: ${state.stream}`,           key: 'stream' });
  if (state.filters?.years?.[0])    chips.push({ label: `Year: ${state.filters.years[0]}`,      key: 'year' });
  if (state.filters?.types?.[0])    chips.push({ label: `Type: ${state.filters.types[0]}`,      key: 'type' });
  if (state.search) chips.push({ label: `Search: "${state.search}"`,                            key: 'search' });

  async function removeChip(key) {
    const overrides = {};
    if (key === 'board')  { overrides.board  = ''; setLocal(p => ({ ...p, board: '' })); }
    if (key === 'cls')    { overrides.cls    = ''; setLocal(p => ({ ...p, cls:   '' })); }
    if (key === 'stream') { overrides.stream = ''; setLocal(p => ({ ...p, stream: '' })); }
    if (key === 'year')   { overrides.filters = { ...state.filters, years: []    }; setLocal(p => ({ ...p, year: '' })); }
    if (key === 'type')   { overrides.filters = { ...state.filters, types: []    }; setLocal(p => ({ ...p, type: '' })); }
    if (key === 'search') { overrides.search = ''; setLocal(p => ({ ...p, subject: '' })); }
    set(overrides);
    await loadPapers(overrides);
  }

  return (
    <div className="sfb">
      <div className="sfb-title">🔍 Advanced Filters</div>

      <form onSubmit={handleSearch}>
        <div className="sfb-grid">

          {/* Board */}
          <div className="sfb-field">
            <label className="sfb-label">Board / University</label>
            <select className="sfb-select" value={local.board} onChange={L('board')}>
              <option value="">All Boards</option>
              {boards.map(b => (
                <option key={b.id} value={b.id}>{b.name}</option>
              ))}
            </select>
          </div>

          {/* Class */}
          <div className="sfb-field">
            <label className="sfb-label">Class / Course</label>
            <select className="sfb-select" value={local.cls} onChange={L('cls')}>
              <option value="">All Courses</option>
              {classes.map(c => (
                <option key={c.id} value={c.id}>{c.name}</option>
              ))}
            </select>
          </div>

          {/* Stream / Semester */}
          <div className="sfb-field">
            <label className="sfb-label">Stream / Semester</label>
            <input
              className="sfb-input" type="text"
              placeholder="e.g. Science, Sem 3, CSE"
              value={local.stream} onChange={L('stream')}
            />
          </div>

          {/* Year */}
          <div className="sfb-field">
            <label className="sfb-label">Year</label>
            <select className="sfb-select" value={local.year} onChange={L('year')}>
              <option value="">Any Year</option>
              {YEARS.map(y => <option key={y} value={y}>{y}</option>)}
            </select>
          </div>

          {/* Paper Type */}
          <div className="sfb-field">
            <label className="sfb-label">Paper Type</label>
            <select className="sfb-select" value={local.type} onChange={L('type')}>
              <option value="">All Types</option>
              {PAPER_TYPES.map(t => <option key={t} value={t}>{t}</option>)}
            </select>
          </div>

          {/* Subject / Keyword */}
          <div className="sfb-field">
            <label className="sfb-label">Subject / Keyword</label>
            <input
              className="sfb-input" type="text"
              placeholder="e.g. Mathematics, Physics"
              value={local.subject} onChange={L('subject')}
            />
          </div>

          {/* Buttons */}
          <div className="sfb-field" style={{ flexDirection: 'row', gap: 6 }}>
            <button type="submit" className="sfb-btn sfb-btn-search" style={{ flex: 1 }}>
              Search
            </button>
            <button type="button" className="sfb-btn sfb-btn-reset" onClick={handleReset}>
              ✕
            </button>
          </div>

        </div>
      </form>

      {/* Active filter chips */}
      {chips.length > 0 && (
        <div className="filter-chips" style={{ marginTop: 12, marginBottom: 0 }}>
          {chips.map(chip => (
            <span key={chip.key} className="filter-chip">
              {chip.label}
              <button className="filter-chip-x" onClick={() => removeChip(chip.key)}>×</button>
            </span>
          ))}
        </div>
      )}
    </div>
  );
}
