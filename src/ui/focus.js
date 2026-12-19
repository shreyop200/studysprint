import { config } from '../config.js';
import { todayISO } from '../dates.js';
import { navigate } from '../router.js';
import { $, el } from './dom.js';
import { showToast } from './toast.js';

function playBell() {
  try {
    const ctx = new (window.AudioContext || window.webkitAudioContext)();
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(587.33, ctx.currentTime);
    osc.frequency.exponentialRampToValueAtTime(880, ctx.currentTime + 0.18);
    gain.gain.setValueAtTime(0.16, ctx.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.8);
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start();
    osc.stop(ctx.currentTime + 0.85);
  } catch {
    // audio optional
  }
}

export function launchFocus(subject, minutes = 25) {
  document.dispatchEvent(new CustomEvent('launch-focus', { detail: { subject, minutes } }));
  navigate('focus');
}

export function initFocus(state) {
  const view = $('#focus-view');
  const timeEl = $('#pomo-time');
  const phaseEl = $('#pomo-phase');
  const activeSubEl = $('#pomo-active-subject');
  const barFill = $('#pomo-progress-fill');
  const targetLbl = $('#pomo-target-label');
  const startBtn = $('#pomo-start');
  const resetBtn = $('#pomo-reset');
  const finishBtn = $('#pomo-finish');
  const fsBtn = $('#pomo-fullscreen-btn');
  const exitFsBtn = $('#pomo-exit-fs');
  const subjectSel = $('#pomo-subject');
  const customMin = $('#pomo-custom-min');
  const applyMinBtn = $('#pomo-apply-min');
  const logPrompt = $('#pomo-log-prompt');
  const doneMinsEl = $('#pomo-done-mins');
  const presetBtns = document.querySelectorAll('[data-pomo-preset]');

  let totalSeconds = 25 * 60;
  let remaining = totalSeconds;
  let running = false;
  let timerId = null;
  let isBreak = false;
  let completedMinutes = 0;

  function fmt(sec) {
    const hrs = Math.floor(sec / 3600);
    const m = Math.floor((sec % 3600) / 60);
    const s = sec % 60;
    return `${String(hrs).padStart(2, '0')}:${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`;
  }

  function render() {
    timeEl.textContent = fmt(remaining);
    phaseEl.textContent = isBreak ? 'Break' : 'Focus Session';
    if (activeSubEl) activeSubEl.textContent = subjectSel.value || config.defaultSubjects[0];
    startBtn.textContent = running ? 'Pause' : remaining < totalSeconds ? 'Resume' : 'Start timer';
    const pct = totalSeconds > 0 ? Math.max(0, Math.min(100, (remaining / totalSeconds) * 100)) : 0;
    if (barFill) barFill.style.width = `${pct.toFixed(1)}%`;
    if (targetLbl) targetLbl.textContent = `Target: ${Math.round(totalSeconds / 60)}m`;
  }

  function stopTimer() {
    running = false;
    if (timerId) {
      clearInterval(timerId);
      timerId = null;
    }
    render();
  }

  function setDuration(mins, breakMode = false) {
    stopTimer();
    isBreak = breakMode;
    totalSeconds = Math.max(1, mins) * 60;
    remaining = totalSeconds;
    logPrompt.hidden = true;
    render();
  }

  function completeSession(elapsedMins) {
    stopTimer();
    playBell();
    if (!isBreak && elapsedMins >= 1) {
      completedMinutes = elapsedMins;
      doneMinsEl.textContent = `${elapsedMins} min (${subjectSel.value || 'Study'})`;
      logPrompt.hidden = false;
      showToast('Focus session complete! Rate confidence to log it.');
    } else {
      showToast('Break finished! Ready for your next focus sprint.');
    }
  }

  presetBtns.forEach((btn) => {
    btn.addEventListener('click', () => {
      const mins = Number(btn.dataset.pomoPreset);
      customMin.value = mins;
      setDuration(mins, mins === 5 || mins === 15);
    });
  });

  applyMinBtn.addEventListener('click', () => {
    const mins = Math.min(180, Math.max(1, Math.round(Number(customMin.value) || 25)));
    customMin.value = mins;
    setDuration(mins, false);
  });

  subjectSel.addEventListener('change', render);

  startBtn.addEventListener('click', () => {
    if (running) {
      stopTimer();
      return;
    }
    running = true;
    logPrompt.hidden = true;
    render();
    timerId = setInterval(() => {
      remaining -= 1;
      if (remaining <= 0) {
        remaining = 0;
        completeSession(Math.round(totalSeconds / 60));
      } else {
        render();
      }
    }, 1000);
  });

  resetBtn.addEventListener('click', () => {
    setDuration(Math.round(totalSeconds / 60), isBreak);
  });

  finishBtn.addEventListener('click', () => {
    const elapsed = Math.max(1, Math.round((totalSeconds - remaining) / 60));
    completeSession(elapsed);
  });

  document.querySelectorAll('[data-pomo-conf]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const conf = Number(btn.dataset.pomoConf);
      const sub = subjectSel.value || config.defaultSubjects[0];
      const mins = completedMinutes || Math.round(totalSeconds / 60);
      state.addEntry({
        date: todayISO(),
        subject: sub,
        minutes: mins,
        confidence: conf,
      });
      logPrompt.hidden = true;
      showToast(`Logged ${mins}m of ${sub}!`);
    });
  });

  function enterFullscreen() {
    view.classList.add('is-focus-fullscreen');
    if (view.requestFullscreen) {
      view.requestFullscreen().catch(() => {});
    }
  }

  function exitFullscreen() {
    view.classList.remove('is-focus-fullscreen');
    if (document.fullscreenElement && document.exitFullscreen) {
      document.exitFullscreen().catch(() => {});
    }
  }

  fsBtn.addEventListener('click', enterFullscreen);
  exitFsBtn.addEventListener('click', exitFullscreen);
  document.addEventListener('fullscreenchange', () => {
    if (!document.fullscreenElement) view.classList.remove('is-focus-fullscreen');
  });

  document.addEventListener('launch-focus', (e) => {
    const { subject, minutes } = e.detail || {};
    if (subject) subjectSel.value = subject;
    if (minutes) {
      const m = Math.min(180, Math.max(1, minutes));
      customMin.value = m;
      setDuration(m, false);
    } else {
      render();
    }
  });

  state.subscribe(({ entries, profile }) => {
    const prev = subjectSel.value;
    const subjects = [...new Set([...(profile?.subjects || []), ...config.defaultSubjects, ...entries.map((e) => e.subject)])].sort();
    subjectSel.replaceChildren(...subjects.map((s) => el('option', { value: s }, s)));
    if (subjects.includes(prev)) subjectSel.value = prev;
    render();
  });

  render();
}
