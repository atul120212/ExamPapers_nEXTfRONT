'use client';
import { useState } from 'react';
import { useApp } from '@/lib/AppContext';

export default function FilterSidebar() {
  const { state, toggleFilter, clearFilters, loadPapers, set } = useApp();
  const { facets, filters } = state;
  const [open, setOpen] = useState({ years: true, types: true, subjects: true });

  async function handleToggle(key, val) {
    // Compute next filters before dispatching so loadPapers gets the right values
    const arr = filters[key] || [];
    const strVal = String(val);
    const next = arr.includes(strVal) ? arr.filter(x => x !== strVal) : [...arr, strVal];
    const newFilters = { ...filters, [key]: next };
    // update state first, then load
    set({ filters: newFilters, page: 1 });
    await loadPapers({ filters: newFilters, page: 1 });
  }

  async function handleClear() {
    const empty = { years: [], types: [], subjects: [] };
    set({ filters: empty, page: 1 });
    await loadPapers({ filters: empty, page: 1 });
  }

  const hasFilters = filters.years?.length || filters.types?.length || filters.subjects?.length;

  return (
    <div className="filter-box">
      <div className="filter-box-head">
        <h3>Filters</h3>
        {hasFilters ? (
          <button className="filter-clear" onClick={handleClear}>Clear All</button>
        ) : null}
      </div>

      <FilterSection
        title="Years" items={facets.years} filterKey="years"
        selected={filters.years || []} onToggle={handleToggle}
        open={open.years} onOpenToggle={() => setOpen(o => ({ ...o, years: !o.years }))}
      />
      <FilterSection
        title="Paper Type" items={facets.types} filterKey="types"
        selected={filters.types || []} onToggle={handleToggle}
        open={open.types} onOpenToggle={() => setOpen(o => ({ ...o, types: !o.types }))}
      />
      <FilterSection
        title="Subjects" items={facets.subjects} filterKey="subjects"
        selected={filters.subjects || []} onToggle={handleToggle}
        open={open.subjects} onOpenToggle={() => setOpen(o => ({ ...o, subjects: !o.subjects }))}
      />
    </div>
  );
}

function FilterSection({ title, items, filterKey, selected, onToggle, open, onOpenToggle }) {
  if (!items?.length) return null;
  return (
    <div className="filter-section">
      <div className="filter-section-head" onClick={onOpenToggle}
        style={{ cursor: 'pointer', userSelect: 'none' }}>
        {title}
        <span className="arrow" style={{ display: 'inline-block', transition: 'transform .2s', transform: open ? 'rotate(180deg)' : 'none' }}>▲</span>
      </div>
      {open && (
        <div className="filter-options">
          {items.map(opt => {
            const v = String(opt.value);
            const checked = selected.includes(v);
            return (
              <label key={v} className="filter-opt"
                onClick={() => onToggle(filterKey, v)}
                style={{ cursor: 'pointer' }}>
                <div className={`custom-cb ${checked ? 'checked' : ''}`} />
                <span className="filter-opt-label">{opt.value}</span>
                <span className="filter-opt-count">{opt.count}</span>
              </label>
            );
          })}
        </div>
      )}
    </div>
  );
}
