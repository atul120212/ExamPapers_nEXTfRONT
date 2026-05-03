'use client';
import { useApp } from '@/lib/AppContext';

export default function StepWizard({ config }) {
  const { state, set, loadPapers } = useApp();
  const { mode, step, board, cls, stream, branch } = state;

  const BOARDS = config?.BOARDS || [];
  const CLASSES = config?.CLASSES || {};
  const STREAMS = config?.STREAMS || {};
  const UNIVERSITIES = config?.UNIVERSITIES || [];
  const COURSES = config?.COURSES || {};
  const SEMESTERS = config?.SEMESTERS || {};
  const ENTRANCE_EXAMS = config?.ENTRANCE_EXAMS || [];

  async function finish(overrides = {}) {
    const next = { ...state, step: 4, page: 1, ...overrides };
    set({ step: 4, page: 1, ...overrides });
    await loadPapers(next);
  }

  // ── Step 0 ── hero with mode switch already handled by parent

  // ── Step 1 ── Board / University
  if (step === 1) {
    const items = mode === 'school' ? BOARDS : UNIVERSITIES;
    return (
      <div className="step-wizard">
        <StepIndicator step={1} mode={mode} />
        <p className="step-title">{mode === 'school' ? 'Select your Board' : 'Select your University'}</p>
        <div className="option-grid">
          {items.map(b => (
            <button key={b.id} className={`opt-btn ${board === b.id ? 'selected' : ''}`}
              onClick={() => set({ board: b.id, step: 2 })}>
              {b.icon} {b.name}
            </button>
          ))}
          {mode === 'school' && ENTRANCE_EXAMS.map(e => (
            <button key={e.id} className="opt-btn"
              onClick={() => finish({ board: e.id, cls: 'Entrance', stream: 'General' })}>
              {e.icon} {e.name}
            </button>
          ))}
        </div>
        <BackBtn />
      </div>
    );
  }

  // ── Step 2 ── Class / Course / Branch
  if (step === 2) {
    if (mode === 'school') {
      const classes = CLASSES.school || [];
      return (
        <div className="step-wizard">
          <StepIndicator step={2} mode={mode} />
          <p className="step-title">Select Class</p>
          <div className="option-grid">
            {classes.map(c => (
              <button key={c.id} className={`opt-btn ${cls === c.id ? 'selected' : ''}`}
                onClick={() => set({ cls: c.id, step: 3 })}>
                {c.label}
              </button>
            ))}
          </div>
          <BackBtn />
        </div>
      );
    } else {
      const allCourses = [...(COURSES.ug || []), ...(COURSES.pg || []), ...(COURSES.diploma || [])];
      return (
        <div className="step-wizard">
          <StepIndicator step={2} mode={mode} />
          <p className="step-title">Select Course</p>
          <div className="option-grid">
            {allCourses.map(c => (
              <button key={c.id} className={`opt-btn ${cls === c.id ? 'selected' : ''}`}
                onClick={() => {
                  const hasBranches = c.branches?.length > 1;
                  if (hasBranches) set({ cls: c.id, step: 2.5 });
                  else finish({ cls: c.id, stream: 'General', branch: '' });
                }}>
                {c.label || c.name}
              </button>
            ))}
          </div>
          <BackBtn />
        </div>
      );
    }
  }

  // ── Step 2.5 ── Branch (college)
  if (step === 2.5) {
    const allCourses = [...(COURSES.ug || []), ...(COURSES.pg || []), ...(COURSES.diploma || [])];
    const course = allCourses.find(c => c.id === cls);
    const branches = course?.branches || ['General'];
    return (
      <div className="step-wizard">
        <StepIndicator step={2} mode={mode} />
        <p className="step-title">Select Branch</p>
        <div className="option-grid">
          {branches.map(b => (
            <button key={b} className={`opt-btn ${branch === b ? 'selected' : ''}`}
              onClick={() => set({ branch: b, step: 3 })}>
              {b}
            </button>
          ))}
        </div>
        <BackBtn />
      </div>
    );
  }

  // ── Step 3 ── Stream / Semester
  if (step === 3) {
    if (mode === 'school') {
      // STREAMS[cls] is a plain string array e.g. ["Science", "Commerce", "Arts"]
      const streamList = Array.isArray(STREAMS[cls]) ? STREAMS[cls] : [];
      return (
        <div className="step-wizard">
          <StepIndicator step={3} mode={mode} />
          <p className="step-title">Select Stream</p>
          <div className="option-grid">
            <button className={`opt-btn ${stream === 'General' ? 'selected' : ''}`}
              onClick={() => finish({ stream: 'General' })}>
              General
            </button>
            {streamList.map((s, i) => (
              <button key={s || i} className={`opt-btn ${stream === s ? 'selected' : ''}`}
                onClick={() => finish({ stream: s })}>
                {s}
              </button>
            ))}
          </div>
          <BackBtn />
        </div>
      );
    } else {
      // SEMESTERS is a flat string array e.g. ["Sem 1", "Sem 2", ...]
      const semList = Array.isArray(SEMESTERS) ? SEMESTERS : [];
      return (
        <div className="step-wizard">
          <StepIndicator step={3} mode={mode} />
          <p className="step-title">Select Semester</p>
          <div className="option-grid">
            {semList.map((s, i) => (
              <button key={s || i} className={`opt-btn ${stream === s ? 'selected' : ''}`}
                onClick={() => finish({ stream: s })}>
                {s}
              </button>
            ))}
          </div>
          <BackBtn />
        </div>
      );
    }
  }

  return null;
}

function StepIndicator({ step, mode }) {
  const steps = mode === 'school'
    ? ['Board', 'Class', 'Stream']
    : ['University', 'Course', 'Semester'];
  return (
    <div className="step-indicator" style={{ marginBottom: '2rem' }}>
      {steps.map((label, i) => (
        <div key={label} className="step-dot-wrap">
          <div className={`step-dot ${step > i + 1 ? 'done' : step === i + 1 ? 'active' : ''}`}>
            {step > i + 1 ? '✓' : i + 1}
          </div>
          {i < steps.length - 1 && <div className={`step-line ${step > i + 1 ? 'done' : ''}`} />}
        </div>
      ))}
    </div>
  );
}

function BackBtn() {
  const { state, set } = useApp();
  return (
    <button className="btn-lg btn-ghost" style={{ marginTop: '1.5rem' }}
      onClick={() => set({ step: Math.max(0, state.step - 1) })}>
      ← Back
    </button>
  );
}
