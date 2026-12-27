{
  const b = document.querySelector('.burger'), n = document.getElementById('menu');
  b?.addEventListener('click', () => { const o = n.classList.toggle('open'); b.setAttribute('aria-expanded', o); b.textContent = o ? 'Luk' : 'Menu'; });
  document.addEventListener('keydown', e => { if (e.key === 'Escape' && n?.classList.contains('open')) { b.click(); b.focus(); } });

  // Toppen er gennemsigtig over billedet og bliver fast, når man scroller.
  const top = document.querySelector('.top'), fri = () => top.classList.toggle('fri', scrollY < 24);
  addEventListener('scroll', fri, { passive: true }); fri();

  // Video: vælger format efter skærm, kører kun når den er synlig, og starter ikke ved reduceret bevægelse eller databesparelse.
  const rolig = matchMedia('(prefers-reduced-motion:reduce)').matches;
  for (const v of document.querySelectorAll('video[data-hd]')) {
    const k = v.parentElement.querySelector('.pause'), P = '<svg viewBox="0 0 18 18" aria-hidden="true"><path d="M3 1h4v16H3zM11 1h4v16h-4z"/></svg>', A = '<svg viewBox="0 0 18 18" aria-hidden="true"><path d="M3 1l13 8-13 8z"/></svg>';
    let stoppet = rolig || navigator.connection?.saveData;
    const src = () => { if (v.src) return; const d = v.dataset; v.src = innerWidth < innerHeight && innerWidth < 700 && d.portrait ? d.portrait : innerWidth * devicePixelRatio > 1300 ? d.hd : d.sd; };
    const ui = () => { k.innerHTML = stoppet ? A : P; k.setAttribute('aria-label', stoppet ? 'Afspil video' : 'Sæt video på pause'); };
    const spil = () => { src(); v.play().catch(e => { if (e.name === 'NotAllowedError') { stoppet = true; ui(); } }); };
    k.hidden = false; ui(); k.addEventListener('click', () => { stoppet = !stoppet; stoppet ? v.pause() : spil(); ui(); });
    v.style.opacity = 0; v.addEventListener('playing', () => { v.style.opacity = 1; }, { once: true });
    new IntersectionObserver(([e]) => { if (stoppet) return; e.isIntersecting ? spil() : v.pause(); }, { rootMargin: '100px' }).observe(v);
  }

  // YouTube-film: stillbilledet skiftes ud med afspilleren, når man trykker.
  for (const a of document.querySelectorAll('.yt')) a.addEventListener('click', e => {
    if (e.metaKey || e.ctrlKey || e.shiftKey) return;
    e.preventDefault(); const f = document.createElement('iframe'), d = a.dataset;
    f.src = `https://www.youtube-nocookie.com/embed/${d.id}?autoplay=1&rel=0&playsinline=1&hl=da&enablejsapi=1&origin=${encodeURIComponent(location.origin)}${+d.start ? `&start=${d.start}` : ''}`;
    f.title = d.titel; f.allow = 'autoplay; encrypted-media; picture-in-picture; fullscreen'; f.referrerPolicy = 'strict-origin-when-cross-origin';
    // Filmene har indbrændte undertekster, så YouTubes automatiske undertekster slås fra, når afspilleren er klar.
    const send = o => f.contentWindow?.postMessage(JSON.stringify({ id: 1, channel: 'widget', ...o }), 'https://www.youtube-nocookie.com'), cc = () => send({ event: 'command', func: 'unloadModule', args: ['captions'] });
    addEventListener('message', m => {
      if (m.source !== f.contentWindow) return; let d; try { d = JSON.parse(m.data); } catch { return; }
      if (d.event === 'onReady' || d.event === 'onApiChange' || (d.event === 'infoDelivery' && d.info?.playerState === 1)) cc();
    });
    f.addEventListener('load', () => { send({ event: 'listening' }); send({ event: 'command', func: 'addEventListener', args: ['onApiChange'] }); });
    a.replaceWith(f); f.focus();
  });

  // Rytteren kører over bakkerne, når man scroller.
  for (const t of document.querySelectorAll('.tur')) {
    const r = t.querySelector('.rytter'), p = t.querySelector('path'), hjul = r.querySelectorAll('.hjul'), pkt = [];
    const L = p.getTotalLength(); for (let i = 0; i <= 900; i++) { const q = p.getPointAtLength(L * i / 900); if (pkt.length && q.x < pkt.at(-1).x) break; pkt.push(q); }
    const y = x => { const i = pkt.findIndex(q => q.x >= x); if (i < 1) return pkt.at(i).y; const a = pkt[i - 1], b = pkt[i]; return a.y + (b.y - a.y) * (x - a.x) / (b.x - a.x || 1); };
    let bedt = false;
    const tegn = () => {
      bedt = false; const b = t.getBoundingClientRect(); if (b.bottom < -80 || b.top > innerHeight + 80) return;
      const w = r.clientWidth, h = r.clientHeight, sx = b.width / 1440, sy = b.height / 140, start = Math.min(b.top + scrollY, innerHeight), g = rolig ? .72 : Math.min(1, Math.max(0, (start - b.top) / start));
      const x = w * .85 + g * (b.width - w * .2), bag = y((x - w * .27) / sx) * sy, for_ = y((x + w * .27) / sx) * sy;
      r.style.transform = `translate(${x - w / 2}px,${(bag + for_) / 2 - h * .945}px) rotate(${Math.atan2(for_ - bag, w * .54)}rad)`; hjul.forEach(e => e.style.transform = `rotate(${x / w * 270}deg)`);
    };
    const bed = () => { if (!bedt) { bedt = true; requestAnimationFrame(tegn); } };
    addEventListener('scroll', bed, { passive: true }); addEventListener('resize', bed); tegn();
  }

  // Markerer næste faste træning efter dansk tid. Børn og unge træner kun april-oktober.
  const w = [...document.querySelectorAll('.week li[data-day]')];
  if (w.length) {
    const f = Object.fromEntries(new Intl.DateTimeFormat('en-GB', { timeZone: 'Europe/Copenhagen', year: 'numeric', month: 'numeric', day: 'numeric', hour: 'numeric', minute: 'numeric', hourCycle: 'h23' }).formatToParts(new Date()).map(x => [x.type, +x.value]));
    let best;
    for (const li of w) {
      const [h, m] = li.dataset.to.split('.').map(Number), t0 = new Date(Date.UTC(f.year, f.month - 1, f.day));
      let d = (+li.dataset.day - t0.getUTCDay() + 7) % 7; if (d === 0 && f.hour * 60 + f.minute >= h * 60 + m) d = 7;
      const mon = new Date(t0.getTime() + d * 864e5).getUTCMonth() + 1;
      if (li.dataset.season && (mon < 4 || mon > 10)) continue;
      if (!best || d < best.d) best = { d, li };
    }
    if (best) { best.li.classList.add('next'); best.li.querySelector('.tag-n').textContent = best.d === 0 ? 'I dag' : best.d === 1 ? 'I morgen' : 'Næste gang'; }
  }
}
