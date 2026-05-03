// Central API client — reads base URL from env
export const API_BASE =
  process.env.NEXT_PUBLIC_API_BASE ||
  'https://exam-papers-backend.vercel.app';


// ── CONFIG ─────────────────────────────────────────────────────
export async function fetchConfig() {
  const res = await fetch(`${API_BASE}/api/config`);
  if (!res.ok) throw new Error('Failed to load config');
  return res.json();
}

// ── PAPERS ─────────────────────────────────────────────────────
export async function fetchPapers(params) {
  const p = new URLSearchParams();
  if (params.mode)    p.set('mode',    params.mode);
  if (params.sort)    p.set('sort',    params.sort);
  if (params.page)    p.set('page',    params.page);
  if (params.perPage) p.set('perPage', params.perPage);
  if (params.board)   p.set('board',   params.board);
  if (params.cls)     p.set('cls',     params.cls);
  if (params.search)  p.set('search',  params.search);

  if (params.mode === 'school') {
    if (params.stream) p.set('stream', params.stream);
  } else {
    if (params.branch)  p.set('branch',    params.branch);
    if (params.stream)  p.set('semesters', params.stream);
  }

  if (params.filters?.years?.length)    p.set('years',    params.filters.years.join(','));
  if (params.filters?.types?.length)    p.set('types',    params.filters.types.join(','));
  if (params.filters?.subjects?.length) p.set('subjects', params.filters.subjects.join(','));

  const [pRes, fRes] = await Promise.all([
    fetch(`${API_BASE}/api/papers?${p}`),
    fetch(`${API_BASE}/api/facets?${p}`),
  ]);
  if (!pRes.ok) throw new Error(`API ${pRes.status}`);
  const papers = await pRes.json();
  const facets = fRes.ok ? await fRes.json() : { years: [], types: [], subjects: [] };
  return { papers, facets };
}

// ── DOWNLOAD LINK ───────────────────────────────────────────────
export async function getDownloadLink(id, download = false) {
  const res = await fetch(`${API_BASE}/api/get-download-link/${id}${download ? '?download=true' : ''}`);
  if (!res.ok) throw new Error('No link');
  return res.json();
}

// ── UPLOAD ──────────────────────────────────────────────────────
export async function uploadPaper(formData) {
  const res = await fetch(`${API_BASE}/api/upload`, { method: 'POST', body: formData });
  if (!res.ok) {
    const err = await res.json().catch(() => ({}));
    throw new Error(err.detail || res.status);
  }
  return res.json();
}

// ── DELETE ──────────────────────────────────────────────────────
export async function deletePaper(paperId) {
  const res = await fetch(`${API_BASE}/api/papers/${paperId}`, { method: 'DELETE' });
  if (!res.ok) {
    const err = await res.json().catch(() => ({}));
    throw new Error(err.detail || res.status);
  }
  return res.json();
}

// ── FILENAME PARSER ─────────────────────────────────────────────
export function parseExamFilename(filename) {
  const name = filename.replace(/\.pdf$/i, '').toLowerCase();
  const parts = name.split('-');
  const result = { subject: '', year: '', cls: '', stream: '', board: '', paper_type: '' };

  const courseMap = {
    btech:'B.Tech', mtech:'M.Tech', bca:'BCA', mca:'MCA', mba:'MBA',
    bsc:'B.Sc', msc:'M.Sc', ba:'BA', ma:'MA', bcom:'B.Com', mcom:'M.Com',
    diploma:'Diploma', phd:'Ph.D', bpharm:'B.Pharm', mpharm:'M.Pharm',
  };
  const boardMap = {
    cbse:'CBSE', icse:'ICSE', aktu:'AKTU', du:'DU', mu:'MU',
    up:'UP Board', rb:'Rajasthan Board', mp:'MP Board', jntu:'JNTU',
    vtu:'VTU', ktu:'KTU', anna:'Anna University',
  };
  const months = ['jan','feb','mar','apr','may','jun','jul','aug','sep','oct','nov','dec'];
  const ordinals = ['1st','2nd','3rd','4th','5th','6th','7th','8th'];

  let idx = 0;
  if (boardMap[parts[0]]) { result.board = boardMap[parts[0]]; idx = 1; }
  if (courseMap[parts[idx]]) { result.cls = courseMap[parts[idx]]; idx++; }
  else if (parts[idx] === 'class' && !isNaN(parts[idx + 1])) { result.cls = 'Class ' + parts[idx + 1]; idx += 2; }

  if (!isNaN(parts[idx]) && +parts[idx] >= 1 && +parts[idx] <= 12 && parts[idx + 1] === 'sem') {
    const n = +parts[idx];
    result.stream = (ordinals[n - 1] || n + 'th') + ' Semester';
    result.paper_type = 'End Sem';
    idx += 2;
  }

  let yearIdx = -1;
  for (let i = parts.length - 1; i >= idx; i--) {
    if (/^\d{4}$/.test(parts[i]) && +parts[i] >= 2000) { result.year = parts[i]; yearIdx = i; break; }
  }
  let endIdx = yearIdx > -1 ? yearIdx : parts.length;
  if (endIdx > 0 && months.includes(parts[endIdx - 1])) endIdx--;
  if (endIdx > idx && /^[a-z]{2,4}\d{3}[a-z]?$/.test(parts[endIdx - 1])) endIdx--;
  if (endIdx > idx) {
    result.subject = parts.slice(idx, endIdx).map(w => w.charAt(0).toUpperCase() + w.slice(1)).join(' ');
  }
  if (!result.paper_type) result.paper_type = 'Board Exam';
  return result;
}
