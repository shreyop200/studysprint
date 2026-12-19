const SUN_SVG = '<circle cx="12" cy="12" r="4"/><path d="M12 2v2M12 20v2M4.93 4.93l1.41 1.41M17.66 17.66l1.41 1.41M2 12h2M20 12h2M6.34 17.66l-1.41 1.41M19.07 4.93l-1.41 1.41"/>';
const MOON_SVG = '<path d="M21 12.79A9 9 0 1 1 11.21 3 7 7 0 0 0 21 12.79z"/>';

export function initTheme(state) {
  const meta = document.querySelector('meta[name="theme-color"]');

  document.querySelectorAll('[data-action="toggle-theme"]').forEach((btn) => {
    btn.addEventListener('click', () => state.toggleTheme());
  });

  document.querySelectorAll('[data-set-theme]').forEach((btn) => {
    btn.addEventListener('click', () => state.setTheme(btn.dataset.setTheme));
  });

  state.subscribe(({ theme }) => {
    document.documentElement.setAttribute('data-theme', theme);
    if (meta) meta.setAttribute('content', theme === 'light' ? '#f4f7fb' : '#090d16');

    document.querySelectorAll('.theme-icon').forEach((svg) => {
      svg.innerHTML = theme === 'dark' ? SUN_SVG : MOON_SVG;
    });

    document.querySelectorAll('[data-set-theme]').forEach((btn) => {
      btn.setAttribute('aria-pressed', String(btn.dataset.setTheme === theme));
    });
  });
}
