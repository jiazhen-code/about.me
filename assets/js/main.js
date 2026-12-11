/* Homepage interactions. No dependencies; every feature degrades to the static page. */
(() => {
  'use strict';
  window.__siteReady = true;

  const root = document.documentElement;
  const $ = (sel, el = document) => el.querySelector(sel);
  const $$ = (sel, el = document) => Array.from(el.querySelectorAll(sel));
  const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const icon = (name) => `<svg class="icon" aria-hidden="true" focusable="false"><use href="#i-${name}"></use></svg>`;

  /* ---------- Toast ---------- */
  const toastEl = $('.toast');
  let toastTimer;
  const toast = (msg) => {
    if (!toastEl) return;
    toastEl.textContent = msg;
    toastEl.classList.add('show');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => toastEl.classList.remove('show'), 2400);
  };

  /* ---------- Theme ---------- */
  const toggle = $('.theme-toggle');
  const setTheme = (t) => root.setAttribute('data-theme', t);
  toggle?.addEventListener('click', () => {
    const next = root.getAttribute('data-theme') === 'dark' ? 'light' : 'dark';
    try { localStorage.setItem('theme', next); } catch (_) { /* private mode */ }
    if (!document.startViewTransition || reduceMotion) { setTheme(next); return; }
    const r = toggle.getBoundingClientRect();
    const x = r.left + r.width / 2;
    const y = r.top + r.height / 2;
    const radius = Math.hypot(Math.max(x, innerWidth - x), Math.max(y, innerHeight - y));
    const vt = document.startViewTransition(() => setTheme(next));
    vt.ready.then(() => {
      root.animate(
        { clipPath: [`circle(0px at ${x}px ${y}px)`, `circle(${radius}px at ${x}px ${y}px)`] },
        { duration: 600, easing: 'cubic-bezier(.4, 0, .2, 1)', pseudoElement: '::view-transition-new(root)' }
      );
    }).catch(() => {});
  });
  // Follow the OS setting until the visitor picks a theme themselves.
  window.matchMedia('(prefers-color-scheme: dark)').addEventListener?.('change', (e) => {
    let stored = null;
    try { stored = localStorage.getItem('theme'); } catch (_) {}
    if (!stored && root.getAttribute('data-auto-dark') !== 'false') setTheme(e.matches ? 'dark' : 'light');
  });

  /* ---------- Nav: background, progress, scroll spy ---------- */
  const nav = $('.nav');
  const navLinks = $('.nav-links');
  const links = $$('.nav-links a');
  const indicator = $('.nav-indicator');
  const toTop = $('.to-top');
  const targets = links.map((a) => document.getElementById(decodeURIComponent(a.hash.slice(1)))).filter(Boolean);
  let activeLink = null;

  const moveIndicator = () => {
    if (!indicator) return;
    if (!activeLink) { indicator.style.opacity = '0'; return; }
    indicator.style.opacity = '1';
    indicator.style.width = `${activeLink.offsetWidth}px`;
    indicator.style.transform = `translateX(${activeLink.offsetLeft}px)`;
  };

  const spy = () => {
    const line = innerHeight * 0.3;
    let current = null;
    for (const t of targets) if (t.getBoundingClientRect().top - line <= 0) current = t;
    const atBottom = innerHeight + scrollY >= root.scrollHeight - 4;
    if (atBottom && targets.length) current = targets[targets.length - 1];
    const link = current ? links.find((a) => a.hash === `#${current.id}`) : null;
    if (link === activeLink) return;
    activeLink?.classList.remove('active');
    link?.classList.add('active');
    activeLink = link;
    moveIndicator();
    // Keep the active link visible when the nav scrolls sideways on phones.
    if (link && navLinks && navLinks.scrollWidth > navLinks.clientWidth) {
      navLinks.scrollTo({ left: link.offsetLeft - navLinks.clientWidth / 2 + link.offsetWidth / 2, behavior: reduceMotion ? 'auto' : 'smooth' });
    }
  };

  let ticking = false;
  const onScroll = () => {
    const y = scrollY;
    const max = root.scrollHeight - innerHeight;
    nav?.classList.toggle('scrolled', y > 8);
    nav?.style.setProperty('--progress', max > 0 ? Math.min(1, y / max).toFixed(4) : '0');
    toTop?.classList.toggle('show', y > 700);
    spy();
    ticking = false;
  };
  addEventListener('scroll', () => { if (!ticking) { ticking = true; requestAnimationFrame(onScroll); } }, { passive: true });
  addEventListener('resize', () => { moveIndicator(); onScroll(); }, { passive: true });
  document.fonts?.ready.then(moveIndicator);
  onScroll();

  toTop?.addEventListener('click', () => scrollTo({ top: 0, behavior: reduceMotion ? 'auto' : 'smooth' }));

  /* ---------- Research interests: icon + chips ---------- */
  const interestIcon = (label) => {
    const l = label.toLowerCase();
    if (/multimodal|mllm|vlm|vision[- ]language|language/.test(l)) return 'layers';
    if (/vision|image|visual|matching|3d|video/.test(l)) return 'eye';
    if (/reason|think|cogni/.test(l)) return 'brain';
    if (/generat|diffusion|synthes/.test(l)) return 'wand-sparkles';
    return 'sparkles';
  };
  $$('.interests > li').forEach((li) => {
    const label = li.querySelector('strong');
    if (!label || li.querySelector('a')) return;
    label.textContent = label.textContent.replace(/[:：]\s*$/, '');
    const rest = [];
    for (let n = label.nextSibling; n; n = n.nextSibling) rest.push(n);
    const text = rest.map((n) => n.textContent).join('').trim();
    // Split on commas, but not inside parentheses such as "(MLLM, VLM)".
    const items = text.split(/[,，;；]\s*(?![^()]*\))/).map((s) => s.trim()).filter(Boolean);
    if (!items.length) return;
    rest.forEach((n) => n.remove());
    const chips = document.createElement('div');
    chips.className = 'chips';
    items.forEach((t) => {
      const c = document.createElement('span');
      c.className = 'chip';
      c.textContent = t;
      chips.appendChild(c);
    });
    const badge = document.createElement('span');
    badge.className = 'interest-icon';
    badge.innerHTML = icon(interestIcon(label.textContent));
    li.prepend(badge);
    li.appendChild(chips);
  });

  /* ---------- News: collapse long timelines ---------- */
  const VISIBLE = 6;
  $$('.timeline').forEach((ul) => {
    const total = ul.children.length;
    if (total <= VISIBLE + 1) return;
    ul.classList.add('collapsed');
    const btn = document.createElement('button');
    btn.type = 'button';
    btn.className = 'more-btn';
    btn.setAttribute('aria-expanded', 'false');
    const render = () => {
      const open = !ul.classList.contains('collapsed');
      btn.setAttribute('aria-expanded', String(open));
      btn.innerHTML = `<span>${open ? 'Show less' : `Show all ${total} updates`}</span>${icon('chevron-down')}`;
    };
    btn.addEventListener('click', () => {
      const collapsing = !ul.classList.contains('collapsed');
      ul.classList.toggle('collapsed');
      render();
      if (collapsing) {
        const top = ul.getBoundingClientRect().top;
        if (top < 0) ul.closest('.block')?.scrollIntoView({ behavior: reduceMotion ? 'auto' : 'smooth', block: 'start' });
      }
    });
    render();
    ul.after(btn);
  });

  /* ---------- Scroll reveal ---------- */
  const revealEls = $$('.reveal');
  if ('IntersectionObserver' in window && !reduceMotion) {
    const io = new IntersectionObserver((entries) => {
      let i = 0;
      entries.forEach((e) => {
        if (!e.isIntersecting) return;
        const el = e.target;
        // Stagger items that enter together, unless the markup already set a delay.
        if (!el.style.getPropertyValue('--d')) el.style.setProperty('--d', `${Math.min(i, 6) * 70}ms`);
        i += 1;
        el.classList.add('in');
        io.unobserve(el);
      });
    }, { rootMargin: '0px 0px -6% 0px', threshold: 0.06 });
    revealEls.forEach((el) => io.observe(el));
  } else {
    revealEls.forEach((el) => el.classList.add('in'));
  }

  /* ---------- Typing effect ---------- */
  const typed = $('.typed');
  if (typed && !reduceMotion) {
    let phrases = [];
    try { phrases = JSON.parse(typed.dataset.phrases || '[]'); } catch (_) {}
    if (phrases.length > 1) {
      let p = 0;
      let n = phrases[0].length;
      let deleting = true;
      const step = () => {
        const word = phrases[p];
        if (deleting) {
          n -= 1;
          typed.textContent = word.slice(0, n);
          if (n > 0) return setTimeout(step, 28);
          deleting = false;
          p = (p + 1) % phrases.length;
          return setTimeout(step, 320);
        }
        n += 1;
        typed.textContent = phrases[p].slice(0, n);
        if (n < phrases[p].length) return setTimeout(step, 48 + Math.random() * 46);
        deleting = true;
        return setTimeout(step, 2300);
      };
      setTimeout(step, 2600);
    }
  }

  /* ---------- Email: mailto + copy ---------- */
  const decodeEmail = (s) => s
    .replace(/\s*[([{]\s*at\s*[)\]}]\s*/i, '@')
    .replace(/\s*[([{]\s*dot\s*[)\]}]\s*/gi, '.')
    .trim();
  $$('[data-email]').forEach((el) => {
    const addr = decodeEmail(el.dataset.email || '');
    if (!addr.includes('@')) return;
    if (el.tagName === 'A') { el.href = `mailto:${addr}`; return; }
    el.addEventListener('click', async () => {
      try {
        await navigator.clipboard.writeText(addr);
        toast(`Copied ${addr}`);
      } catch (_) {
        toast(addr);
      }
      el.classList.add('copied');
      setTimeout(() => el.classList.remove('copied'), 1600);
    });
  });

  /* ---------- Card spotlight ---------- */
  if (window.matchMedia('(hover: hover)').matches) {
    document.addEventListener('pointermove', (e) => {
      const card = e.target instanceof Element ? e.target.closest('.card') : null;
      if (!card) return;
      const r = card.getBoundingClientRect();
      card.style.setProperty('--mx', `${e.clientX - r.left}px`);
      card.style.setProperty('--my', `${e.clientY - r.top}px`);
    }, { passive: true });
  }

  /* ---------- GitHub stars on Code buttons ---------- */
  const repoLinks = $$('[data-repo]');
  if (repoLinks.length && 'fetch' in window) {
    const KEY = 'gh-stars-v1';
    const TTL = 12 * 3600 * 1000;
    let cache = {};
    try { cache = JSON.parse(localStorage.getItem(KEY) || '{}') || {}; } catch (_) {}
    const fmt = (n) => (n >= 1000 ? `${(n / 1000).toFixed(n >= 10000 ? 0 : 1).replace(/\.0$/, '')}k` : String(n));
    const show = (repo, n) => {
      if (typeof n !== 'number' || n < 1) return;
      repoLinks.filter((a) => a.dataset.repo === repo).forEach((a) => {
        const s = a.querySelector('.stars');
        if (!s) return;
        s.innerHTML = `${icon('star')}${fmt(n)}`;
        s.hidden = false;
        a.title = `${n} GitHub stars`;
      });
    };
    [...new Set(repoLinks.map((a) => a.dataset.repo))].forEach((repo) => {
      const hit = cache[repo];
      if (hit && Date.now() - hit.t < TTL) { show(repo, hit.n); return; }
      fetch(`https://api.github.com/repos/${repo}`, { headers: { Accept: 'application/vnd.github+json' } })
        .then((r) => (r.ok ? r.json() : Promise.reject(r.status)))
        .then((d) => {
          cache[repo] = { n: d.stargazers_count, t: Date.now() };
          try { localStorage.setItem(KEY, JSON.stringify(cache)); } catch (_) {}
          show(repo, d.stargazers_count);
        })
        .catch(() => { if (hit) show(repo, hit.n); });
    });
  }

  /* ---------- Figure lightbox ---------- */
  const lightbox = $('#lightbox');
  const thumbs = $$('.pub-thumb');
  if (lightbox && typeof lightbox.showModal === 'function') {
    const img = $('img', lightbox);
    const cap = $('figcaption', lightbox);
    thumbs.forEach((btn) => btn.addEventListener('click', () => {
      img.src = btn.dataset.full;
      img.alt = btn.querySelector('img')?.alt || '';
      cap.textContent = btn.dataset.caption || '';
      lightbox.showModal();
    }));
    lightbox.addEventListener('click', (e) => {
      if (e.target === lightbox || e.target.closest('.lightbox-close')) lightbox.close();
    });
  } else {
    thumbs.forEach((btn) => btn.addEventListener('click', () => window.open(btn.dataset.full, '_blank', 'noopener')));
  }
})();
