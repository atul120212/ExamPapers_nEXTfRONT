'use client';
import { useApp } from '@/lib/AppContext';
import PaperCard from './PaperCard';
import FilterSidebar from './FilterSidebar';
import SearchFilterBar from './SearchFilterBar';

export default function PapersPage() {
  const { state, set, loadPapers } = useApp();
  const { papers, total, loading, page, perPage, sort, view } = state;

  const totalPages = Math.ceil(total / perPage);

  async function handleSort(val) {
    set({ sort: val, page: 1 });
    await loadPapers({ sort: val, page: 1 });
  }

  async function handlePage(p) {
    set({ page: p });
    await loadPapers({ page: p });
  }

  return (
    <div className="main">

      {/* ── Sidebar ── */}
      <aside className="sidebar">
        <div className="sidebar-sticky">
          <FilterSidebar />
        </div>
      </aside>

      {/* ── Main content ── */}
      <div className="content">

        {/* Advanced search filter bar */}
        <SearchFilterBar />

        {/* Controls bar */}
        <div className="list-controls">
          <span className="result-count">
            Showing <strong>{papers.length}</strong> of <strong>{total}</strong> papers
          </span>
          <div className="list-sort">
            <span className="sort-label">Sort by:</span>
            <select className="sort-select" value={sort} onChange={e => handleSort(e.target.value)}>
              <option value="year_desc">Newest First</option>
              <option value="year_asc">Oldest First</option>
              <option value="az">A → Z</option>
              <option value="za">Z → A</option>
            </select>
          </div>
          <div style={{ display: 'flex', gap: '4px' }}>
            <button className={`pg-btn ${view === 'grid' ? 'active' : ''}`} onClick={() => set({ view: 'grid' })}>⊞</button>
            <button className={`pg-btn ${view === 'list' ? 'active' : ''}`} onClick={() => set({ view: 'list' })}>☰</button>
          </div>
        </div>

        {/* Loading bar */}
        {loading && <div className="loading-bar" style={{ marginBottom: '1rem' }} />}

        {/* Papers */}
        {!loading && papers.length === 0 ? (
          <div className="empty-state">
            <div className="empty-icon">📁</div>
            <div className="empty-title">No papers found</div>
            <div className="empty-sub">Try adjusting your filters or search query above</div>
          </div>
        ) : (
          <div className={view === 'grid' ? 'papers-grid' : 'papers-list'}>
            {papers.map(p => <PaperCard key={p.id} paper={p} />)}
          </div>
        )}

        {/* Pagination */}
        {totalPages > 1 && (
          <div className="pagination">
            <button className="pg-btn" disabled={page === 1} onClick={() => handlePage(page - 1)}>←</button>
            {Array.from({ length: Math.min(totalPages, 7) }, (_, i) => {
              const pg = page <= 4 ? i + 1 : page - 3 + i;
              if (pg < 1 || pg > totalPages) return null;
              return (
                <button key={pg} className={`pg-btn ${pg === page ? 'active' : ''}`} onClick={() => handlePage(pg)}>
                  {pg}
                </button>
              );
            })}
            <button className="pg-btn" disabled={page === totalPages} onClick={() => handlePage(page + 1)}>→</button>
          </div>
        )}

      </div>
    </div>
  );
}
