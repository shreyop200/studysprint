import { config } from '../config.js';
import { $, el } from './dom.js';
import { showToast } from './toast.js';

export function initOnboarding(state) {
  const modal = $('#onboarding-modal');
  const nameInput = $('#ob-name');
  const helloPreview = $('#ob-hello-preview');
  const classWrap = $('#ob-class-chips');
  const boardWrap = $('#ob-board-chips');
  const subjectWrap = $('#ob-subject-chips');
  const customInput = $('#ob-custom-subject');
  const addSubBtn = $('#ob-add-subject');
  const goalInput = $('#ob-goal');
  const nextBtn = $('#ob-next');
  const backBtn = $('#ob-back');
  const skipBtn = $('#ob-skip');
  const rerunBtn = $('#rerun-onboarding');

  let step = 0;
  let draft = {
    name: '',
    studentClass: 'Class 12',
    board: 'CBSE',
    subjects: new Set(config.subjectPresets['Class 12']),
    goal: config.defaultWeeklyGoalHours,
  };

  function updatePreview() {
    const clean = draft.name.trim() || 'Student';
    helloPreview.textContent = `Hi, ${clean}!`;
    helloPreview.style.transform = 'scale(1.03)';
    setTimeout(() => {
      helloPreview.style.transform = 'scale(1)';
    }, 130);
  }

  function renderClassBoard() {
    classWrap.replaceChildren(
      ...config.classOptions.map((cls) =>
        el(
          'button',
          {
            type: 'button',
            class: 'pick-chip',
            'aria-pressed': String(draft.studentClass === cls),
            onclick: () => {
              draft.studentClass = cls;
              const preset = config.subjectPresets[cls] || config.defaultSubjects;
              draft.subjects = new Set(preset);
              renderClassBoard();
              renderSubjects();
            },
          },
          cls
        )
      )
    );

    boardWrap.replaceChildren(
      ...config.boardOptions.map((b) =>
        el(
          'button',
          {
            type: 'button',
            class: 'pick-chip',
            'aria-pressed': String(draft.board === b),
            onclick: () => {
              draft.board = b;
              renderClassBoard();
            },
          },
          b
        )
      )
    );
  }

  function renderSubjects() {
    const preset = config.subjectPresets[draft.studentClass] || config.defaultSubjects;
    const all = new Set([...preset, ...draft.subjects]);
    subjectWrap.replaceChildren(
      ...[...all].map((sub) =>
        el(
          'button',
          {
            type: 'button',
            class: 'pick-chip',
            'aria-pressed': String(draft.subjects.has(sub)),
            onclick: () => {
              if (draft.subjects.has(sub) && draft.subjects.size > 1) draft.subjects.delete(sub);
              else draft.subjects.add(sub);
              renderSubjects();
            },
          },
          sub
        )
      )
    );
  }

  function showStep(idx) {
    step = idx;
    document.querySelectorAll('[data-ob-step]').forEach((pane) => {
      pane.hidden = Number(pane.dataset.obStep) !== step;
    });
    document.querySelectorAll('[data-ob-dot]').forEach((dot) => {
      dot.classList.toggle('is-active', Number(dot.dataset.obDot) <= step);
    });
    backBtn.hidden = step === 0;
    nextBtn.textContent = step === 2 ? 'Start Studying' : 'Continue';
  }

  function openWizard() {
    const cur = state.get();
    draft = {
      name: cur.name && cur.name !== config.defaultName ? cur.name : '',
      studentClass: cur.profile?.studentClass || 'Class 12',
      board: cur.profile?.board || 'CBSE',
      subjects: new Set(cur.profile?.subjects?.length ? cur.profile.subjects : config.subjectPresets['Class 12']),
      goal: cur.goal || config.defaultWeeklyGoalHours,
    };
    nameInput.value = draft.name;
    goalInput.value = draft.goal;
    updatePreview();
    renderClassBoard();
    renderSubjects();
    showStep(0);
    modal.hidden = false;
    requestAnimationFrame(() => nameInput.focus());
  }

  nameInput.addEventListener('input', () => {
    draft.name = nameInput.value;
    updatePreview();
  });

  addSubBtn.addEventListener('click', () => {
    const val = customInput.value.trim().replace(/\s+/g, ' ');
    if (!val) return;
    draft.subjects.add(val);
    customInput.value = '';
    renderSubjects();
  });

  customInput.addEventListener('keydown', (e) => {
    if (e.key === 'Enter') {
      e.preventDefault();
      addSubBtn.click();
    }
  });

  backBtn.addEventListener('click', () => {
    if (step > 0) showStep(step - 1);
  });

  nextBtn.addEventListener('click', () => {
    if (step < 2) {
      showStep(step + 1);
      return;
    }
    const cleanName = draft.name.trim().replace(/\s+/g, ' ') || config.defaultName;
    const g = Number(goalInput.value);
    state.completeOnboarding({
      name: cleanName,
      studentClass: draft.studentClass,
      board: draft.board,
      subjects: [...draft.subjects],
      goal: Number.isFinite(g) && g > 0 ? Math.min(g, config.maxWeeklyGoalHours) : config.defaultWeeklyGoalHours,
    });
    modal.hidden = true;
    showToast(`Welcome aboard, ${cleanName}!`);
  });

  skipBtn.addEventListener('click', () => {
    state.setProfile({ onboarded: true });
    modal.hidden = true;
  });

  if (rerunBtn) {
    rerunBtn.addEventListener('click', openWizard);
  }

  state.subscribe(({ name, profile }) => {
    const avatar = $('#topbar-avatar');
    const tName = $('#topbar-name');
    const badge = $('#profile-badge');
    if (avatar) avatar.textContent = (name || 'S').charAt(0).toUpperCase();
    if (tName) tName.textContent = name || config.defaultName;
    if (badge) {
      const parts = [profile?.studentClass, profile?.board].filter(Boolean);
      badge.textContent = parts.length ? `${parts.join(' · ')} · Academic Workspace` : 'Personal Study Workspace';
    }
  });

  if (!state.get().profile.onboarded) {
    openWizard();
  }
}
