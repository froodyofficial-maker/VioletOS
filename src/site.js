// VioletOS website: small conveniences. The site reads and downloads without this file.
(() => {
  const $$ = (sel, el = document) => [...el.querySelectorAll(sel)];
  const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const svg = (d) =>
    `<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="${d}"/></svg>`;

  // Sections come into view once, quietly.
  const reveals = $$('.reveal');
  if (calm || !('IntersectionObserver' in window)) {
    reveals.forEach((el) => el.classList.add('is-in'));
  } else {
    const io = new IntersectionObserver(
      (entries) => entries.forEach((e) => {
        if (e.isIntersecting) { e.target.classList.add('is-in'); io.unobserve(e.target); }
      }),
      { rootMargin: '0px 0px -8% 0px', threshold: 0.08 },
    );
    reveals.forEach((el) => io.observe(el));
  }

  // The round button in the hero stops everything on the page that moves by itself.
  let still = calm;
  $$('[data-motion]').forEach((b) => b.addEventListener('click', () => {
    still = !still;
    document.documentElement.classList.toggle('is-still', still);
    b.setAttribute('aria-label', still ? b.dataset.play : b.dataset.pause);
  }));
  if (calm) $$('[data-motion]').forEach((b) => b.remove());

  // Whatever is out of sight does not move.
  const seen = new Map();
  const watch = (el, fn) => seen.set(el, fn);
  if ('IntersectionObserver' in window) {
    const eye = new IntersectionObserver((entries) => entries.forEach((e) => {
      e.target.classList.toggle('is-offscreen', !e.isIntersecting);
      const fn = seen.get(e.target);
      if (fn) fn(e.isIntersecting, e.intersectionRatio);
    }), { threshold: [0, 0.6] });
    requestAnimationFrame(() => $$('.silk, [data-live]').forEach((el) => eye.observe(el)));
  }

  // The Island: opens when it comes into view; a click closes and opens it.
  $$('[data-island]').forEach((island) => {
    const [bar, at, left] = ['[data-bar]', '[data-at]', '[data-left]'].map((q) => island.querySelector(q));
    const total = 213;
    let t = 70, shown = false, opened = calm, timer;
    if (!calm) island.classList.remove('is-open');
    const clock = (s) => Math.floor(s / 60) + ':' + String(s % 60).padStart(2, '0');
    const tick = () => {
      if (still || !shown) return;
      t = t >= total ? 0 : t + 1;
      bar.style.transform = 'translateX(' + ((t / total) * 100 - 100) + '%)';
      at.textContent = clock(t); left.textContent = '-' + clock(total - t);
    };
    setInterval(tick, 1000);
    island.addEventListener('click', () => { clearTimeout(timer); opened = true; island.classList.toggle('is-open'); });
    watch(island.closest('[data-live]'), (inView, ratio) => {
      shown = inView;
      if (ratio >= 0.6 && !opened) { opened = true; timer = setTimeout(() => island.classList.add('is-open'), 500); }
    });
  });

  // The dock: icons grow under the pointer. On first sight a wave runs along it once.
  $$('[data-dock]').forEach((dock) => {
    const apps = $$('.dock__app', dock);
    const size = apps.map(() => 1);
    let target = null, raf = 0, centres = [], waved = calm;
    const measure = () => {
      const kept = apps.map((a) => a.style.getPropertyValue('--s'));
      apps.forEach((a) => a.style.setProperty('--s', 1));
      const box = dock.getBoundingClientRect();
      centres = apps.map((a) => { const r = a.getBoundingClientRect(); return r.width ? r.left + r.width / 2 - box.left - box.width / 2 : 1e6; });
      dock._u = (apps[0].getBoundingClientRect().width || 40) * 2.6;
      apps.forEach((a, i) => a.style.setProperty('--s', kept[i] || 1));
    };
    const step = () => {
      let busy = false;
      apps.forEach((a, i) => {
        const d = target === null ? 9 : Math.abs(centres[i] - target) / dock._u;
        const want = d < 1 ? 1 + 0.72 * (0.5 + 0.5 * Math.cos(Math.PI * d)) : 1;
        size[i] += (want - size[i]) * 0.24;
        if (Math.abs(want - size[i]) > 0.002) busy = true; else size[i] = want;
        a.style.setProperty('--s', size[i].toFixed(4));
      });
      raf = busy ? requestAnimationFrame(step) : 0;
    };
    const go = (x) => { target = x; if (!raf) raf = requestAnimationFrame(step); };
    const stage = dock.closest('[data-live]');
    const follow = (e) => {
      waved = true; wave = 0;
      const b = stage.getBoundingClientRect();
      go(e.clientY > b.bottom - dock._u * 0.9 ? e.clientX - b.left - b.width / 2 : null);
    };
    let wave = 0;
    measure();
    addEventListener('resize', measure);
    stage.addEventListener('pointermove', follow);
    stage.addEventListener('pointerdown', follow);
    stage.addEventListener('pointerleave', () => go(null));
    watch(stage, (inView, ratio) => {
      if (ratio < 0.6 || waved || still) return;
      waved = true; measure();
      const half = dock.offsetWidth / 2 + 60, start = performance.now() + 350;
      wave = start;
      const run = (now) => {
        if (wave !== start) return;
        const k = Math.max(0, (now - start) / 1700);
        if (k >= 1) { go(null); return; }
        go(-half + 2 * half * k);
        requestAnimationFrame(run);
      };
      requestAnimationFrame(run);
    });
  });

  // The light under the pointer, on cards.
  if (matchMedia('(hover: hover) and (pointer: fine)').matches) {
    $$('.mini, .card').forEach((c) => c.addEventListener('pointermove', (e) => {
      const r = c.getBoundingClientRect();
      c.style.setProperty('--mx', e.clientX - r.left + 'px');
      c.style.setProperty('--my', e.clientY - r.top + 'px');
    }));
  }

  // On a phone, the link to send oneself is this very page.
  const here = location.href.split('#')[0];
  $$('[data-copy-page]').forEach((b) => { b.dataset.copy = here; });
  $$('[data-mail]').forEach((a) => { a.href = a.href.replace(/body=.*$/, 'body=' + encodeURIComponent(here)); });

  // Copy buttons (checksum, command, link).
  async function copy(text) {
    try { await navigator.clipboard.writeText(text); return true; } catch {
      const t = Object.assign(document.createElement('textarea'), { value: text });
      t.style.cssText = 'position:fixed;opacity:0';
      document.body.append(t); t.select();
      let ok = false;
      try { ok = document.execCommand('copy'); } catch {}
      t.remove();
      return ok;
    }
  }
  $$('[data-copy]').forEach((btn) => {
    const label = btn.querySelector('span');
    const was = label.textContent;
    btn.addEventListener('click', async () => {
      if (!(await copy(btn.dataset.copy))) return;
      label.textContent = btn.dataset.done || 'Copied';
      btn.setAttribute('data-copied', '');
      setTimeout(() => { label.textContent = was; btn.removeAttribute('data-copied'); }, 1800);
    });
  });

  // Pictures open large in place, with the feature's other pictures a step away.
  // Without this script the link simply opens the picture.
  if ('HTMLDialogElement' in window) {
    let viewer, img, prev, next, count, set = [], at = 0;
    const show = (i) => {
      at = (i + set.length) % set.length;
      const p = set[at];
      img.removeAttribute('src');
      img.width = p.w; img.height = p.h; img.alt = p.alt; img.src = p.src;
      prev.hidden = next.hidden = count.hidden = set.length < 2;
      count.textContent = (at + 1) + ' / ' + set.length;
    };
    const build = () => {
      viewer = document.createElement('dialog');
      viewer.className = 'viewer';
      viewer.innerHTML =
        '<div class="viewer__in"><img alt=""></div>' +
        '<button class="viewer__prev" type="button" aria-label="Previous picture">' + svg('m15 5-7 7 7 7') + '</button>' +
        '<button class="viewer__next" type="button" aria-label="Next picture">' + svg('m9 5 7 7-7 7') + '</button>' +
        '<button class="viewer__close" type="button" aria-label="Close picture">' + svg('m6 6 12 12M18 6 6 18') + '</button>' +
        '<p class="viewer__count" aria-live="polite"></p>';
      [img, prev, next, count] = ['img', '.viewer__prev', '.viewer__next', '.viewer__count'].map((q) => viewer.querySelector(q));
      prev.addEventListener('click', (e) => { e.stopPropagation(); show(at - 1); });
      next.addEventListener('click', (e) => { e.stopPropagation(); show(at + 1); });
      viewer.addEventListener('click', () => viewer.close());
      viewer.addEventListener('keydown', (e) => {
        if (set.length < 2) return;
        if (e.key === 'ArrowLeft') show(at - 1);
        if (e.key === 'ArrowRight') show(at + 1);
      });
      document.body.append(viewer);
    };
    $$('[data-zoom]').forEach((a) => a.addEventListener('click', (e) => {
      if (e.metaKey || e.ctrlKey || e.shiftKey || e.button) return;
      e.preventDefault();
      if (!viewer) build();
      set = a.dataset.set ? JSON.parse(a.dataset.set) : [{ src: a.href, w: a.dataset.w, h: a.dataset.h, alt: a.querySelector('img').alt }];
      viewer.showModal();
      show(Number(a.dataset.index) || 0);
    }));
  }
})();
