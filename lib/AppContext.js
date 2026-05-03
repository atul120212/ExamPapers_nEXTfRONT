'use client';
import { createContext, useContext, useReducer, useCallback, useRef } from 'react';

const INIT = {
  mode: 'school',
  step: 0,
  board: '', cls: '', stream: '', branch: '',
  search: '',
  loading: false,
  page: 1, perPage: 12,
  view: 'grid',
  sort: 'year_desc',
  filters: { years: [], types: [], subjects: [] },
  papers: [],
  total: 0,
  facets: { years: [], types: [], subjects: [] },
  config: null,
  user: null,
  uploadOpen: false,
  loginOpen: false,
};

function reducer(state, action) {
  switch (action.type) {
    case 'SET':
      return { ...state, ...action.payload };
    case 'TOGGLE_FILTER': {
      const { key, val } = action.payload;
      const arr = state.filters[key] || [];
      const next = arr.includes(String(val))
        ? arr.filter(x => x !== String(val))
        : [...arr, String(val)];
      return { ...state, filters: { ...state.filters, [key]: next }, page: 1 };
    }
    case 'CLEAR_FILTERS':
      return { ...state, filters: { years: [], types: [], subjects: [] }, page: 1 };
    default:
      return state;
  }
}

const Ctx = createContext(null);

export function AppProvider({ children }) {
  const [state, dispatch] = useReducer(reducer, INIT);
  // keep a ref to latest state so loadPapers never uses stale closures
  const stateRef = useRef(state);
  stateRef.current = state;

  const set = useCallback((payload) => {
    dispatch({ type: 'SET', payload });
  }, []);

  const toggleFilter = useCallback((key, val) => {
    dispatch({ type: 'TOGGLE_FILTER', payload: { key, val } });
  }, []);

  const clearFilters = useCallback(() => {
    dispatch({ type: 'CLEAR_FILTERS' });
  }, []);

  // loadPapers reads from stateRef so it always has fresh state
  const loadPapers = useCallback(async (overrides = {}) => {
    const s = { ...stateRef.current, ...overrides };
    dispatch({ type: 'SET', payload: { loading: true } });

    const API_BASE = process.env.NEXT_PUBLIC_API_BASE || 'https://exam-papers-backend.vercel.app';

    const p = new URLSearchParams();
    if (s.sort)    p.set('sort',    s.sort);
    if (s.page)    p.set('page',    String(s.page));
    if (s.perPage) p.set('perPage', String(s.perPage));
    if (s.board)   p.set('board',   s.board);
    if (s.cls)     p.set('cls',     s.cls);
    if (s.search)  p.set('search',  s.search);
    if (s.mode === 'school') {
      if (s.stream) p.set('stream', s.stream);
    } else {
      if (s.branch) p.set('branch', s.branch);
      if (s.stream) p.set('semesters', s.stream);
    }
    const f = s.filters || {};
    if (f.years?.length)    p.set('years',    f.years.join(','));
    if (f.types?.length)    p.set('types',    f.types.join(','));
    if (f.subjects?.length) p.set('subjects', f.subjects.join(','));

    try {
      const [pRes, fRes] = await Promise.all([
        fetch(`${API_BASE}/api/papers?${p}`),
        fetch(`${API_BASE}/api/facets?${p}`),
      ]);
      const papers = pRes.ok ? await pRes.json() : { items: [], total: 0 };
      const facets = fRes.ok ? await fRes.json() : { years: [], types: [], subjects: [] };
      dispatch({ type: 'SET', payload: {
        papers: papers.items || [],
        total: papers.total || 0,
        facets,
        loading: false,
      }});
    } catch {
      dispatch({ type: 'SET', payload: { papers: [], total: 0, loading: false } });
    }
  }, []); // no deps — uses stateRef

  return (
    <Ctx.Provider value={{ state, set, loadPapers, toggleFilter, clearFilters }}>
      {children}
    </Ctx.Provider>
  );
}

export const useApp = () => useContext(Ctx);
