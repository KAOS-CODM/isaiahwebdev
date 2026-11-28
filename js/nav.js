(() => {
  const nav = document.querySelector('.navbar');
  const toggle = document.querySelector('.nav-toggle');
  const menu = document.getElementById('primary-nav-links');
  if (!nav || !toggle || !menu) return;

  const mobileMq = window.matchMedia('(max-width: 767px)');
  let lastFocus = null;

  const isOpen = () => toggle.getAttribute('aria-expanded') === 'true';

  const setOpen = (open) => {
    toggle.setAttribute('aria-expanded', String(open));
    toggle.setAttribute('aria-label', open ? 'Close menu' : 'Open menu');
    nav.classList.toggle('nav-open', open);
    menu.classList.toggle('is-open', open);
    document.body.classList.toggle('nav-menu-open', open);
  };

  const close = (restoreFocus = false) => {
    if (!isOpen()) return;
    setOpen(false);
    if (restoreFocus && lastFocus) lastFocus.focus();
  };

  const open = () => {
    if (isOpen() || !mobileMq.matches) return;
    lastFocus = document.activeElement;
    setOpen(true);
  };

  toggle.addEventListener('click', () => {
    if (isOpen()) close(true);
    else open();
  });

  menu.addEventListener('click', (event) => {
    const link = event.target.closest('a');
    if (link) close(false);
  });

  document.addEventListener('keydown', (event) => {
    if (event.key === 'Escape' && isOpen()) {
      event.preventDefault();
      close(true);
    }
  });

  document.addEventListener('click', (event) => {
    if (!isOpen()) return;
    if (nav.contains(event.target)) return;
    close(false);
  });

  const syncForViewport = () => {
    if (!mobileMq.matches) {
      setOpen(false);
      document.body.classList.remove('nav-menu-open');
      return;
    }
    // Keep closed state consistent when entering mobile.
    if (!isOpen()) {
      nav.classList.remove('nav-open');
      menu.classList.remove('is-open');
      document.body.classList.remove('nav-menu-open');
      toggle.setAttribute('aria-expanded', 'false');
      toggle.setAttribute('aria-label', 'Open menu');
    }
  };

  mobileMq.addEventListener('change', syncForViewport);
  window.addEventListener('resize', syncForViewport, { passive: true });
  syncForViewport();
})();
