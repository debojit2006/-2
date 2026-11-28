/* আবর্তন – Digital Invitation | interactions */
(() => {
  'use strict';

  /* ---- Config: edit these ---- */
  const EVENT_DATE = new Date('2026-12-18T09:00:00+05:30'); // 18 Dec, 9:00 AM IST
  const RSVP_EMAIL = 'your-email@example.com';             // where RSVPs are sent
  const RSVP_WHATSAPP = '';                                // e.g. '919876543210' (optional)

  const $ = (s, r = document) => r.querySelector(s);
  const reduceMotion = matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* ---- Envelope -> site ---- */
  const envelope = $('#envelope'), welcome = $('#welcome'), site = $('#site');
  const openBtn = $('#openBtn'), burst = $('#burst');
  const audio = $('#bgm'), musicBtn = $('#musicBtn');

  function openInvitation() {
    openBtn.disabled = true;
    envelope.classList.add('open');
    burst.classList.add('go');
    startMusic();                                   // user click allows autoplay
    setTimeout(() => {
      site.hidden = false;
      welcome.classList.add('done');
      document.body.classList.remove('locked');
      document.body.classList.add('entered');
      musicBtn.hidden = false;
      window.scrollTo(0, 0);
      initReveal();
    }, reduceMotion ? 100 : 2000);
    setTimeout(() => welcome.remove(), 3600);
  }
  openBtn.addEventListener('click', openInvitation);
  envelope.addEventListener('click', () => openBtn.click());

  /* ---- Music toggle ---- */
  function startMusic() {
    audio.volume = 0.35;
    audio.play().then(() => musicBtn.setAttribute('aria-pressed', 'true')).catch(() => {
      musicBtn.setAttribute('aria-pressed', 'false'); // file missing or blocked
    });
  }
  musicBtn.addEventListener('click', () => {
    if (audio.paused) startMusic();
    else { audio.pause(); musicBtn.setAttribute('aria-pressed', 'false'); }
  });

  /* ---- Scroll reveal (timeline, cards, letter) ---- */
  function initReveal() {
    const items = document.querySelectorAll('.reveal');
    if (!('IntersectionObserver' in window)) return items.forEach(i => i.classList.add('in'));
    const io = new IntersectionObserver((entries) => {
      entries.forEach(e => {
        if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); }
      });
    }, { threshold: 0.2 });
    items.forEach((el, i) => { el.style.transitionDelay = (i % 3) * 120 + 'ms'; io.observe(el); });
  }

  /* ---- Countdown ---- */
  const cd = { d: $('#cd-d'), h: $('#cd-h'), m: $('#cd-m'), s: $('#cd-s') };
  const pad = n => String(n).padStart(2, '0');
  function tick() {
    let diff = EVENT_DATE - new Date();
    if (diff <= 0) {
      $('#countdown').innerHTML = '<p class="serif" style="font-size:2rem;color:var(--gold)">The celebration is here.</p>';
      return clearInterval(timer);
    }
    const s = Math.floor(diff / 1000);
    cd.d.textContent = pad(Math.floor(s / 86400));
    cd.h.textContent = pad(Math.floor(s % 86400 / 3600));
    cd.m.textContent = pad(Math.floor(s % 3600 / 60));
    cd.s.textContent = pad(s % 60);
  }
  const timer = setInterval(tick, 1000); tick();

  /* ---- RSVP (static-site friendly: opens email / WhatsApp) ---- */
  const form = $('#rsvpForm'), err = $('#rError');
  form.addEventListener('submit', (e) => {
    e.preventDefault();
    const name = $('#rName').value.trim();
    if (name.length < 2) { err.textContent = 'Please enter your name so we can note your reply.'; $('#rName').focus(); return; }
    err.textContent = '';
    const attend = form.attend.value, guests = $('#rGuests').value, msg = $('#rMsg').value.trim();
    const body = `আবর্তন RSVP\nName: ${name}\nAttending: ${attend}\nGuests: ${guests}\nMessage: ${msg || '-'}`;

    if (RSVP_WHATSAPP) window.open(`https://wa.me/${RSVP_WHATSAPP}?text=${encodeURIComponent(body)}`, '_blank');
    else location.href = `mailto:${RSVP_EMAIL}?subject=${encodeURIComponent('আবর্তন RSVP – ' + name)}&body=${encodeURIComponent(body)}`;

    form.hidden = true; $('#rThanks').hidden = false;
  });

  /* ---- Golden particle field ---- */
  const canvas = $('#particles'), ctx = canvas.getContext('2d');
  let W, H, dots = [];
  function resize() {
    const dpr = Math.min(devicePixelRatio || 1, 2);
    W = canvas.width = innerWidth * dpr; H = canvas.height = innerHeight * dpr;
    dots = Array.from({ length: Math.round(innerWidth / 18) }, () => ({
      x: Math.random() * W, y: Math.random() * H,
      r: (Math.random() * 1.6 + .4) * dpr,
      vy: -(Math.random() * .25 + .05) * dpr, vx: (Math.random() - .5) * .12 * dpr,
      a: Math.random() * Math.PI * 2
    }));
  }
  function draw() {
    ctx.clearRect(0, 0, W, H);
    for (const d of dots) {
      d.x += d.vx; d.y += d.vy; d.a += .02;
      if (d.y < -10) { d.y = H + 10; d.x = Math.random() * W; }
      const alpha = .25 + .35 * Math.sin(d.a) ** 2;
      ctx.beginPath(); ctx.arc(d.x, d.y, d.r, 0, 6.283);
      ctx.fillStyle = `rgba(210,180,124,${alpha})`;
      ctx.shadowColor = 'rgba(210,180,124,.8)'; ctx.shadowBlur = 8; ctx.fill();
    }
    if (!reduceMotion) requestAnimationFrame(draw);
  }
  addEventListener('resize', resize);
  resize(); draw();

  /* ---- Filmstrip: drag to scroll with mouse ---- */
  const strip = $('#filmstrip'); let down = false, sx = 0, sl = 0;
  strip.addEventListener('pointerdown', e => { if (e.pointerType !== 'mouse') return; down = true; sx = e.pageX; sl = strip.scrollLeft; strip.style.scrollSnapType = 'none'; });
  addEventListener('pointerup', () => { down = false; strip.style.scrollSnapType = ''; });
  addEventListener('pointermove', e => { if (down) strip.scrollLeft = sl - (e.pageX - sx); });
  strip.addEventListener('keydown', e => {
    if (e.key === 'ArrowRight') strip.scrollBy({ left: 280, behavior: 'smooth' });
    if (e.key === 'ArrowLeft') strip.scrollBy({ left: -280, behavior: 'smooth' });
  });
  // Hide broken placeholder images gracefully
  strip.querySelectorAll('img').forEach(img => img.addEventListener('error', () => { img.style.visibility = 'hidden'; }));
})();
