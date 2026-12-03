document.addEventListener('DOMContentLoaded', () => {
  // --- ACCESSIBLE MOBILE MENU TOGGLE ---
  const navToggle = document.getElementById('navToggle');
  const navMenu = document.getElementById('nav-menu');
  const navLinks = document.querySelectorAll('.nav-link');

  function toggleMenu(forceClose = false) {
    if (!navToggle || !navMenu) return;
    const isExpanded = navToggle.getAttribute('aria-expanded') === 'true';
    const open = forceClose ? false : !isExpanded;

    navToggle.setAttribute('aria-expanded', open ? 'true' : 'false');
    navMenu.classList.toggle('open', open);
  }

  if (navToggle) {
    navToggle.addEventListener('click', (e) => {
      e.stopPropagation();
      toggleMenu();
    });
  }

  // Close mobile drawer when any link is clicked
  navLinks.forEach(link => {
    link.addEventListener('click', () => toggleMenu(true));
  });

  // Close mobile drawer when clicking outside the header
  document.addEventListener('click', (e) => {
    if (
      navToggle &&
      navToggle.getAttribute('aria-expanded') === 'true' &&
      !navMenu.contains(e.target) &&
      !navToggle.contains(e.target)
    ) {
      toggleMenu(true);
    }
  });

  // --- ANIMATED METRICS COUNTER ---
  const metricStats = document.querySelectorAll('.metric-stat[data-target]');
  const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  function animateCounter(el) {
    const target = parseInt(el.getAttribute('data-target'), 10);
    const prefix = el.getAttribute('data-prefix') || '';
    const suffix = el.getAttribute('data-suffix') || '';

    if (prefersReducedMotion || target === 0) {
      el.textContent = `${prefix}${target}${suffix}`;
      return;
    }

    const duration = 1200; // 1.2 seconds fast count-up
    const startTime = performance.now();

    function update(currentTime) {
      const elapsed = currentTime - startTime;
      const progress = Math.min(elapsed / duration, 1);
      // Ease-out cubic for snappy deceleration at the end
      const easeOut = 1 - Math.pow(1 - progress, 3);
      const currentVal = Math.round(easeOut * target);

      el.textContent = `${prefix}${currentVal}${suffix}`;

      if (progress < 1) {
        requestAnimationFrame(update);
      } else {
        el.textContent = `${prefix}${target}${suffix}`;
      }
    }

    requestAnimationFrame(update);
  }

  if ('IntersectionObserver' in window && metricStats.length > 0) {
    const observer = new IntersectionObserver(
      (entries, obs) => {
        entries.forEach(entry => {
          if (entry.isIntersecting) {
            animateCounter(entry.target);
            obs.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.3 }
    );

    metricStats.forEach(stat => observer.observe(stat));
  } else {
    metricStats.forEach(stat => animateCounter(stat));
  }

  // --- ACCESSIBLE MODAL LOGIC WITH FOCUS TRAP ---
  const modal = document.getElementById('specsModal');
  const modalTitle = document.getElementById('modalTitle');
  const modalSpecText = document.getElementById('modalSpecText');
  const closeBtn = document.getElementById('closeModalBtn');
  const openButtons = document.querySelectorAll('.open-modal-btn');
  let triggerButton = null;

  function openModal(title, specText, sourceBtn) {
    if (!modal) return;
    triggerButton = sourceBtn;
    modalTitle.textContent = title;
    modalSpecText.textContent = specText;

    modal.style.display = 'flex';
    modal.setAttribute('aria-hidden', 'false');
    document.body.style.overflow = 'hidden';

    setTimeout(() => closeBtn.focus(), 50);
  }

  function closeModal() {
    if (!modal) return;
    modal.style.display = 'none';
    modal.setAttribute('aria-hidden', 'true');
    document.body.style.overflow = 'auto';

    if (triggerButton) {
      triggerButton.focus();
    }
  }

  openButtons.forEach(btn => {
    btn.addEventListener('click', () => {
      const title = btn.getAttribute('data-title');
      const specText = btn.getAttribute('data-spec');
      openModal(title, specText, btn);
    });
  });

  if (closeBtn) {
    closeBtn.addEventListener('click', closeModal);
  }

  window.addEventListener('click', (e) => {
    if (e.target === modal) {
      closeModal();
    }
  });

  // --- ACCESSIBILITY KEYBOARD CONTROLS (ESCAPE KEY) ---
  window.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') {
      if (modal && modal.getAttribute('aria-hidden') === 'false') {
        closeModal();
      }
      if (navToggle && navToggle.getAttribute('aria-expanded') === 'true') {
        toggleMenu(true);
        navToggle.focus();
      }
    }
  });
});
