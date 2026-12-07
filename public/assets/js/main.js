/* LoopForge studio site: progressive enhancement only.
   Every link works without JavaScript; this file adds the filters, the pop-up demos and the video player.
   No cookies, no localStorage, no analytics, no third-party requests. */
(() => {
  'use strict';

  const $ = (sel, root = document) => root.querySelector(sel);
  const $$ = (sel, root = document) => Array.from(root.querySelectorAll(sel));
  const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* ---------- 1. Public config (form URLs) ---------- */
  const cfg = window.LF_CONFIG || {};
  const isSafeUrl = (u) => {
    try { return new URL(u).protocol === 'https:'; } catch { return false; }
  };
  $$('[data-cfg]').forEach((a) => {
    const url = cfg[a.dataset.cfg];
    if (url && isSafeUrl(url)) a.href = url;
  });

  /* ---------- 2. Project filters ---------- */
  const filterButtons = $$('.filter');
  const projects = $$('.proj');
  filterButtons.forEach((btn) => {
    btn.addEventListener('click', () => {
      const f = btn.dataset.filter;
      filterButtons.forEach((b) => b.setAttribute('aria-pressed', String(b === btn)));
      projects.forEach((p) => { p.hidden = !(f === 'All' || p.dataset.tag === f); });
    });
  });

  /* ---------- 3. Shared dialog helpers ---------- */
  const openDialog = (dlg) => {
    if (typeof dlg.showModal === 'function') dlg.showModal();
    else dlg.setAttribute('open', '');
  };
  const closeDialog = (dlg) => {
    if (typeof dlg.close === 'function') dlg.close();
    else dlg.removeAttribute('open');
  };
  $$('.lf-dialog').forEach((dlg) => {
    $$('[data-close]', dlg).forEach((b) => b.addEventListener('click', () => closeDialog(dlg)));
    // Click on the dimmed backdrop closes the dialog
    dlg.addEventListener('click', (e) => { if (e.target === dlg) closeDialog(dlg); });
  });

  /* ---------- 4. Pillar demos (same-origin pages in a sandboxed frame) ---------- */
  const PILLARS = [
    { title: 'Visibility Infrastructure', src: 'pillars/visibility.html', h: 1200 },
    { title: 'Conversion Infrastructure', src: 'pillars/conversion.html', h: 1280 },
    { title: 'Delivery Infrastructure', src: 'pillars/delivery.html', h: 1400 },
    { title: 'Scaling Infrastructure', src: 'pillars/scaling.html', h: 1600 }
  ];
  const pDialog = $('#pillar-dialog');
  const pFrame = $('#pillar-frame');
  const pTitle = $('#pillar-title');
  let current = 0;
  let lastTrigger = null;

  const sizeFrame = () => {
    const w = pFrame.clientWidth || pDialog.clientWidth;
    pFrame.style.height = Math.round(w * PILLARS[current].h / 1600) + 'px';
  };
  const showPillar = (i) => {
    current = (i + PILLARS.length) % PILLARS.length;
    const p = PILLARS[current];
    pTitle.textContent = `0${current + 1} / 04 · ${p.title}`;
    pFrame.src = p.src;
    requestAnimationFrame(sizeFrame);
  };
  $$('[data-pillar]').forEach((btn) => {
    btn.addEventListener('click', () => {
      lastTrigger = btn;
      openDialog(pDialog);
      showPillar(Number(btn.dataset.pillar));
    });
  });
  $('[data-pillar-prev]').addEventListener('click', () => showPillar(current - 1));
  $('[data-pillar-next]').addEventListener('click', () => showPillar(current + 1));
  window.addEventListener('resize', () => { if (pDialog.open) sizeFrame(); });
  pDialog.addEventListener('close', () => {
    pFrame.removeAttribute('src'); // stop the demo's timers while closed
    if (lastTrigger) lastTrigger.focus();
  });

  /* ---------- 5. Executive Report Engine video ---------- */
  const vDialog = $('#video-dialog');
  const video = $('#report-video');
  $$('[data-video]').forEach((btn) => {
    btn.addEventListener('click', () => {
      lastTrigger = btn;
      openDialog(vDialog);
      video.currentTime = 0;
      video.play().catch(() => { /* autoplay blocked: controls are visible */ });
    });
  });
  vDialog.addEventListener('close', () => {
    video.pause();
    if (lastTrigger) lastTrigger.focus();
  });

  /* ---------- 6. Respect reduced motion for the looping cover ---------- */
  if (reduceMotion) {
    $$('video[autoplay]').forEach((v) => { v.removeAttribute('autoplay'); v.pause(); });
  }
})();
