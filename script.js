/* Zachary Beauchamp — portfolio interactions
   Vanilla JavaScript, no dependencies. */
(() => {
  'use strict';

  const html = document.documentElement;
  const header = document.getElementById('site-header');

  /* ------------------------------------------------------------------------
     Header state
     ------------------------------------------------------------------------ */
  const updateHeader = () => {
    if (header) header.classList.toggle('is-scrolled', window.scrollY > 10);
  };
  updateHeader();
  window.addEventListener('scroll', updateHeader, { passive: true });

  /* ------------------------------------------------------------------------
     Mobile navigation
     ------------------------------------------------------------------------ */
  const menuToggle = document.getElementById('menu-toggle');
  const mobileNav = document.getElementById('mobile-nav');

  const setMenu = (open) => {
    if (!menuToggle || !mobileNav) return;
    menuToggle.setAttribute('aria-expanded', String(open));
    mobileNav.classList.toggle('is-open', open);
    mobileNav.setAttribute('aria-hidden', String(!open));
  };

  if (menuToggle && mobileNav) {
    menuToggle.addEventListener('click', () => {
      const isOpen = menuToggle.getAttribute('aria-expanded') === 'true';
      setMenu(!isOpen);
    });

    mobileNav.querySelectorAll('a').forEach((link) => {
      link.addEventListener('click', () => setMenu(false));
    });

    document.addEventListener('keydown', (event) => {
      if (event.key === 'Escape' && menuToggle.getAttribute('aria-expanded') === 'true') {
        setMenu(false);
        menuToggle.focus();
      }
    });

    document.addEventListener('click', (event) => {
      if (menuToggle.getAttribute('aria-expanded') === 'true' && header && !header.contains(event.target)) {
        setMenu(false);
      }
    });

    const desktopQuery = window.matchMedia('(min-width: 981px)');
    const handleDesktop = (event) => { if (event.matches) setMenu(false); };
    if (desktopQuery.addEventListener) desktopQuery.addEventListener('change', handleDesktop);
    else if (desktopQuery.addListener) desktopQuery.addListener(handleDesktop);
  }

  /* ------------------------------------------------------------------------
     Reveal on scroll
     ------------------------------------------------------------------------ */
  const revealItems = Array.from(document.querySelectorAll('.reveal'));
  const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  if ('IntersectionObserver' in window && !prefersReducedMotion) {
    const revealObserver = new IntersectionObserver((entries, observer) => {
      entries.forEach((entry) => {
        if (!entry.isIntersecting) return;
        entry.target.classList.add('is-visible');
        observer.unobserve(entry.target);
      });
    }, { threshold: 0.12, rootMargin: '0px 0px -40px 0px' });

    revealItems.forEach((item) => revealObserver.observe(item));
  } else {
    revealItems.forEach((item) => item.classList.add('is-visible'));
  }

  /* ------------------------------------------------------------------------
     Case study dialog (work page)
     ------------------------------------------------------------------------ */
  const projects = {
    'gpu-shepherd': {
      kicker: 'Open source · Self-hosted AI dashboard · 2026',
      title: 'GPU Shepherd',
      summary: 'An alpha-stage web dashboard that runs self-hosted AI containers and shares GPUs between them — based on what each app needs and its priority.',
      role: 'Creator and maintainer · Design, backend, CLI, and docs',
      timeline: 'Started Oct 2026 · Active',
      team: 'Solo project · Open source on GitHub',
      challenge: 'Self-hosted AI apps each want a GPU. On one machine, running several apps at once usually means one app takes the card and the others wait.',
      approach: [
        'Built a dashboard that runs self-hosted AI containers and shares GPUs between them by need and priority.',
        'Added a browser interface, a command-line tool, a JSON API, and an MCP server for AI agents.',
        'Wrote a guided Linux installer, plus docs for setup, the API, the CLI, and security.',
        'Set up GitHub Actions for automated testing and versioned releases. I used AI-assisted development with Claude.'
      ],
      outcome: [
        'Alpha release is public on GitHub as TechFreak94/GPU-Shepherd.',
        'Four ways to drive it: browser, CLI, JSON API, and MCP.',
        'Automated tests and versioned releases run through GitHub Actions.'
      ],
      tags: ['Python', 'FastAPI', 'htmx', 'Docker', 'Bash', 'GitHub Actions', 'MCP']
    },
    homelab: {
      kicker: 'Homelab · Local AI and hardware · Ongoing',
      title: 'Homelab & hardware',
      summary: 'A home lab for self-hosted AI, secure networking, and refurbished hardware — built to learn by doing.',
      role: 'Builder and operator',
      timeline: 'Ongoing',
      team: 'Personal project',
      challenge: 'I wanted to run AI models at home without cloud fees, keep services reachable from anywhere, and get more use out of older hardware.',
      approach: [
        'Run self-hosted AI models and apps on local GPU hardware, managed with GPU Shepherd.',
        'Set up routing, VPNs, and secure remote access for TrueNAS and Docker-based services, with Tailscale and Cloudflare Tunnels.',
        'Refurbish older enthusiast, business, and workstation-grade hardware with part upgrades, firmware updates, and software tuning. One build is a dual-CPU Xeon server running TrueNAS and Docker.'
      ],
      outcome: [
        'Local AI server runs self-hosted models and apps on my own GPUs.',
        'Homelab services are reachable from outside my home over secure tunnels and VPN.',
        'Older Xeon workstation hardware now serves as a working TrueNAS and Docker host.'
      ],
      tags: ['Linux', 'TrueNAS', 'Docker', 'Tailscale', 'Caddy', 'Self-hosted AI']
    }
  };

  const dialog = document.getElementById('case-dialog');

  if (dialog && typeof dialog.showModal === 'function') {
    const fields = {
      kicker: document.getElementById('case-kicker'),
      title: document.getElementById('case-title'),
      summary: document.getElementById('case-summary'),
      role: document.getElementById('case-role'),
      timeline: document.getElementById('case-timeline'),
      team: document.getElementById('case-team'),
      challenge: document.getElementById('case-challenge'),
      tags: document.getElementById('case-tags')
    };
    const approachList = document.getElementById('case-approach');
    const outcomeList = document.getElementById('case-outcome');
    const closeButton = document.getElementById('dialog-close');
    const cta = dialog.querySelector('.dialog-cta');
    let lastTrigger = null;

    const fillList = (list, items) => {
      if (!list) return;
      list.replaceChildren(...items.map((text) => {
        const item = document.createElement('li');
        item.textContent = text;
        return item;
      }));
    };

    const openCase = (id, trigger) => {
      const project = projects[id];
      if (!project) return;

      lastTrigger = trigger || null;
      dialog.dataset.project = id;
      fields.kicker.textContent = project.kicker;
      fields.title.textContent = project.title;
      fields.summary.textContent = project.summary;
      fields.role.textContent = project.role;
      fields.timeline.textContent = project.timeline;
      fields.team.textContent = project.team;
      fields.challenge.textContent = project.challenge;
      fields.tags.replaceChildren(...project.tags.map((tag) => {
        const chip = document.createElement('span');
        chip.textContent = tag;
        return chip;
      }));
      fillList(approachList, project.approach);
      fillList(outcomeList, project.outcome);

      dialog.showModal();
      html.classList.add('dialog-open');
      const card = dialog.querySelector('.dialog-card');
      if (card) card.scrollTop = 0;
    };

    document.querySelectorAll('.js-open-case').forEach((trigger) => {
      trigger.addEventListener('click', () => openCase(trigger.dataset.project, trigger));
    });

    if (closeButton) closeButton.addEventListener('click', () => dialog.close());

    dialog.addEventListener('click', (event) => {
      if (event.target === dialog) dialog.close();
    });

    if (cta) cta.addEventListener('click', () => dialog.close());

    dialog.addEventListener('close', () => {
      html.classList.remove('dialog-open');
      if (lastTrigger && document.contains(lastTrigger)) {
        lastTrigger.focus({ preventScroll: true });
      }
    });
  }

  /* ------------------------------------------------------------------------
     Copy email
     ------------------------------------------------------------------------ */
  const copyButton = document.getElementById('copy-email');

  if (copyButton) {
    const copyLabel = copyButton.querySelector('.copy-label');
    let resetTimer;

    const resetCopyButton = (delay = 2200) => {
      window.clearTimeout(resetTimer);
      resetTimer = window.setTimeout(() => {
        copyButton.classList.remove('is-copied');
        if (copyLabel) copyLabel.textContent = 'Copy email';
      }, delay);
    };

    const legacyCopy = (text) => {
      const area = document.createElement('textarea');
      area.value = text;
      area.setAttribute('readonly', '');
      area.style.position = 'fixed';
      area.style.opacity = '0';
      document.body.appendChild(area);
      area.select();
      const ok = document.execCommand('copy');
      area.remove();
      if (!ok) throw new Error('Copy command failed');
    };

    copyButton.addEventListener('click', async () => {
      const email = copyButton.dataset.email || '';
      try {
        if (navigator.clipboard && window.isSecureContext) {
          await navigator.clipboard.writeText(email);
        } else {
          legacyCopy(email);
        }
        copyButton.classList.add('is-copied');
        if (copyLabel) copyLabel.textContent = 'Copied!';
        resetCopyButton();
      } catch (error) {
        if (copyLabel) copyLabel.textContent = 'Copy failed — select the email';
        resetCopyButton(3000);
      }
    });
  }

  /* ------------------------------------------------------------------------
     Print / save résumé as PDF
     ------------------------------------------------------------------------ */
  const printButton = document.getElementById('print-resume');
  if (printButton) {
    printButton.addEventListener('click', () => window.print());
  }
})();
