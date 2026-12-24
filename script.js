(() => {
  'use strict';

  // ---------- Theme switcher (light / dark) ----------
  const root = document.documentElement;
  const themeToggle = document.getElementById('themeToggle');
  const themeMeta = document.querySelector('meta[name="theme-color"]');
  const THEME_KEY = 'tharun-theme';

  function applyTheme(theme, persist) {
    const next = theme === 'dark' ? 'dark' : 'light';
    const isDark = next === 'dark';
    root.dataset.theme = next;
    if (themeToggle) {
      themeToggle.setAttribute('aria-pressed', String(isDark));
      themeToggle.setAttribute('aria-label', isDark ? 'Switch to light theme' : 'Switch to dark theme');
      const label = themeToggle.querySelector('.theme-toggle-text');
      if (label) label.textContent = isDark ? 'Light' : 'Dark';
    }
    if (themeMeta) themeMeta.setAttribute('content', isDark ? '#11110f' : '#f7f6f2');
    if (persist) {
      try { localStorage.setItem(THEME_KEY, next); } catch (e) {}
    }
  }

  applyTheme(root.dataset.theme === 'dark' ? 'dark' : 'light', false);

  if (themeToggle) {
    themeToggle.addEventListener('click', () => {
      applyTheme(root.dataset.theme === 'dark' ? 'light' : 'dark', true);
    });
  }

  // ---------- Nav scroll state ----------
  const nav = document.getElementById('nav');
  const onScroll = () => {
    if (!nav) return;
    nav.classList.toggle('scrolled', window.scrollY > 10);
  };
  window.addEventListener('scroll', onScroll, { passive: true });
  onScroll();

  // ---------- Mobile menu ----------
  const toggle = document.getElementById('navToggle');
  const menu = document.getElementById('navMenu');

  function setMenu(open) {
    if (!toggle || !menu) return;
    toggle.classList.toggle('is-open', open);
    menu.classList.toggle('is-open', open);
    toggle.setAttribute('aria-expanded', String(open));
    toggle.setAttribute('aria-label', open ? 'Close menu' : 'Open menu');
  }

  if (toggle) {
    toggle.addEventListener('click', () => {
      const isOpen = toggle.classList.contains('is-open');
      setMenu(!isOpen);
    });
  }

  // Close menu when a nav link is clicked
  document.querySelectorAll('[data-nav-link], .nav-link, .nav-cta').forEach((link) => {
    link.addEventListener('click', () => {
      if (window.innerWidth <= 820) setMenu(false);
    });
  });

  // Close menu on resize to desktop
  let resizeTimer;
  window.addEventListener('resize', () => {
    window.clearTimeout(resizeTimer);
    resizeTimer = window.setTimeout(() => {
      if (window.innerWidth > 820) setMenu(false);
    }, 100);
  });

  // ---------- Project modal ----------
  const modal = document.getElementById('projectModal');
  const modalContent = document.getElementById('modalContent');
  const modalLabel = document.getElementById('modalLabel');
  const modalClose = document.getElementById('modalClose');
  const modalBackdrop = document.getElementById('modalBackdrop');
  const cases = Array.from(document.querySelectorAll('.case'));
  let lastTrigger = null;

  function openProject(id, trigger) {
    if (!modal) return;
    const target = document.getElementById('project-' + id);
    if (!target) return;

    cases.forEach((c) => c.classList.toggle('is-active', c === target));

    const title = target.querySelector('.case-title');
    if (modalLabel) modalLabel.textContent = title ? title.textContent : 'Project details';

    lastTrigger = trigger || null;
    modal.classList.add('is-open');
    modal.setAttribute('aria-hidden', 'false');
    document.body.classList.add('modal-open');

    // Reset scroll position of the panel
    const panel = modal.querySelector('.modal-panel');
    if (panel) panel.scrollTop = 0;

    // Focus close button for accessibility
    requestAnimationFrame(() => {
      if (modalClose) modalClose.focus({ preventScroll: true });
    });
  }

  function closeModal() {
    if (!modal) return;
    modal.classList.remove('is-open');
    modal.setAttribute('aria-hidden', 'true');
    document.body.classList.remove('modal-open');
    cases.forEach((c) => c.classList.remove('is-active'));
    if (lastTrigger && typeof lastTrigger.focus === 'function') {
      lastTrigger.focus({ preventScroll: true });
    }
  }

  // Click handlers for project cards
  document.querySelectorAll('[data-project]').forEach((link) => {
    link.addEventListener('click', (e) => {
      const id = link.getAttribute('data-project');
      if (!id) return;
      e.preventDefault();
      openProject(id, link);
    });
  });

  // Support hash-based opening (e.g., #project-neeron)
  function handleHash() {
    const hash = window.location.hash.replace('#', '');
    if (hash.startsWith('project-')) {
      const id = hash.replace('project-', '');
      // Only open if the matching case exists
      if (document.getElementById('project-' + id)) {
        openProject(id, null);
      }
    }
  }

  window.addEventListener('hashchange', handleHash);
  // Open on load if hash matches
  if (window.location.hash.startsWith('#project-')) {
    handleHash();
  }

  if (modalClose) modalClose.addEventListener('click', closeModal);
  if (modalBackdrop) modalBackdrop.addEventListener('click', closeModal);

  // Close on Escape
  window.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && modal && modal.classList.contains('is-open')) {
      closeModal();
    }
  });

  // Trap focus inside modal (basic)
  document.addEventListener('keydown', (e) => {
    if (!modal || !modal.classList.contains('is-open')) return;
    if (e.key !== 'Tab') return;

    const focusable = modal.querySelectorAll(
      'button, [href], input, select, textarea, [tabindex]:not([tabindex="-1"])'
    );
    const list = Array.from(focusable).filter((el) => !el.hasAttribute('disabled'));
    if (list.length === 0) return;

    const first = list[0];
    const last = list[list.length - 1];

    if (e.shiftKey && document.activeElement === first) {
      e.preventDefault();
      last.focus();
    } else if (!e.shiftKey && document.activeElement === last) {
      e.preventDefault();
      first.focus();
    }
  });

  // ---------- Contribution graph ----------
  const ghGraph = document.getElementById('ghGraph');
  if (ghGraph) {
    const weeks = 26;
    const days = 7;
    const total = weeks * days;
    let seed = 37;
    const rand = () => {
      seed = (seed * 1664525 + 1013904223) % 4294967296;
      return seed / 4294967296;
    };

    const frag = document.createDocumentFragment();
    for (let i = 0; i < total; i += 1) {
      const cell = document.createElement('span');
      cell.className = 'gh-cell';

      const density = 0.34 + (i / total) * 0.34;
      const roll = rand();
      let level = 0;
      if (roll < density * 0.42) level = 1;
      else if (roll < density * 0.68) level = 2;
      else if (roll < density * 0.88) level = 3;
      else if (roll < density) level = 4;

      if (level > 0) cell.classList.add('gh-cell--l' + level);
      frag.appendChild(cell);
    }
    ghGraph.appendChild(frag);
  }

  // ---------- Smooth anchor fallback for older browsers / offset ----------
  // Native smooth scroll is handled by CSS. This adds a small offset for the fixed nav.
  document.querySelectorAll('a[href^="#"]').forEach((anchor) => {
    anchor.addEventListener('click', function (e) {
      const href = this.getAttribute('href');
      if (!href || href === '#') return;
      // Let project hashes be handled by the modal logic
      if (href.startsWith('#project-')) return;

      const target = document.querySelector(href);
      if (!target) return;

      e.preventDefault();
      const navHeight = nav ? nav.offsetHeight : 0;
      const top = target.getBoundingClientRect().top + window.scrollY - navHeight - 16;
      window.scrollTo({
        top: Math.max(top, 0),
        behavior: 'smooth'
      });

      // Update hash without jump
      history.pushState(null, '', href);
    });
  });

  // ---------- Repository strip: filters + native snap scrolling ----------
  // No auto-marquee: scrolling is native, smooth and GPU-composited (swipe, wheel, arrows).
  const repoCarousel = document.getElementById('repoCarousel');
  const repoViewport = document.getElementById('repoViewport');
  const repoPrev = document.getElementById('repoPrev');
  const repoNext = document.getElementById('repoNext');

  if (repoCarousel && repoViewport) {
    const filters = Array.from(repoCarousel.querySelectorAll('.repo-filter'));
    const cards = Array.from(repoViewport.querySelectorAll('.gh-repo'));

    function updateArrows() {
      const max = Math.max(0, repoViewport.scrollWidth - repoViewport.clientWidth);
      const x = repoViewport.scrollLeft;
      if (repoPrev) repoPrev.disabled = x <= 2;
      if (repoNext) repoNext.disabled = x >= max - 2;
    }

    function stepSize() {
      const first = cards.find((card) => !card.hidden) || cards[0];
      const width = first ? first.getBoundingClientRect().width : 340;
      return width + 12;
    }

    filters.forEach((btn) => {
      btn.addEventListener('click', () => {
        filters.forEach((b) => {
          const active = b === btn;
          b.classList.toggle('is-active', active);
          b.setAttribute('aria-pressed', String(active));
        });
        const category = btn.dataset.repoFilter || 'all';
        cards.forEach((card) => {
          const cats = (card.dataset.repoCategory || '').split(/\s+/);
          card.hidden = !(category === 'all' || cats.includes(category));
        });
        repoViewport.scrollLeft = 0;
        updateArrows();
      });
    });

    if (repoPrev) {
      repoPrev.addEventListener('click', () => {
        repoViewport.scrollBy({ left: -stepSize(), behavior: 'smooth' });
      });
    }
    if (repoNext) {
      repoNext.addEventListener('click', () => {
        repoViewport.scrollBy({ left: stepSize(), behavior: 'smooth' });
      });
    }

    let arrowRaf = 0;
    repoViewport.addEventListener('scroll', () => {
      if (arrowRaf) return;
      arrowRaf = requestAnimationFrame(() => {
        arrowRaf = 0;
        updateArrows();
      });
    }, { passive: true });
    window.addEventListener('resize', updateArrows);
    updateArrows();
  }

  // ---------- Selected work: sticky stacked folder cards ----------
  // Adapted from zeyadwaleed.vercel.app — each folder sticks, the next slides over it,
  // and the covered folder gently scales down + fades toward the page background.
  const projectList = document.querySelector('.project-list');
  const folders = projectList ? Array.from(projectList.querySelectorAll('.project')) : [];
  const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)');
  const STACK_BREAKPOINT = 1024;
  let stackRaf = 0;

  function stackActive() {
    return window.innerWidth > STACK_BREAKPOINT;
  }

  function updateStack() {
    stackRaf = 0;
    if (!folders.length || !stackActive()) return;

    // Batch reads first, then writes (avoids layout thrash while scrolling).
    const rects = folders.map((f) => f.getBoundingClientRect());
    const heights = folders.map((f, i) => rects[i].height || f.offsetHeight || 1);
    const reduce = prefersReduced.matches;

    for (let i = 0; i < folders.length; i += 1) {
      const f = folders[i];
      const next = rects[i + 1];
      if (!next || reduce) {
        f.style.transform = '';
        f.style.setProperty('--veil', '0');
        continue;
      }
      const distance = next.top - rects[i].top;
      const k = Math.max(0, Math.min(1, 1 - distance / heights[i]));
      f.style.transform = 'scale(' + (1 - k * 0.045).toFixed(4) + ')';
      f.style.setProperty('--veil', (k * 0.55).toFixed(3));
    }
  }

  function requestStackUpdate() {
    if (stackRaf) return;
    stackRaf = requestAnimationFrame(updateStack);
  }

  function fitFolders() {
    if (!folders.length) return;
    const navEl = document.getElementById('nav');
    const navH = navEl ? navEl.offsetHeight : 0;
    const vh = window.innerHeight;

    if (!stackActive()) {
      folders.forEach((f) => {
        f.style.removeProperty('--stack-top');
        f.style.removeProperty('--veil');
        f.style.transform = '';
      });
      return;
    }

    folders.forEach((f, i) => {
      const base = navH + 18 + i * 26;
      const height = f.offsetHeight;
      const maxTop = Math.max(navH + 12, vh - height - 24);
      f.style.setProperty('--stack-top', Math.min(base, maxTop) + 'px');
    });
    requestStackUpdate();
  }

  if (folders.length) {
    fitFolders();
    window.addEventListener('scroll', requestStackUpdate, { passive: true });
    window.addEventListener('load', fitFolders);
    let stackResizeTimer;
    window.addEventListener('resize', () => {
      window.clearTimeout(stackResizeTimer);
      stackResizeTimer = window.setTimeout(fitFolders, 120);
    });
    if (prefersReduced.addEventListener) {
      prefersReduced.addEventListener('change', requestStackUpdate);
    }
  }
})();