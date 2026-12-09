'use strict';
const dialog = document.querySelector('#introduction');
const opener = document.querySelector('#open-intro');
const form = document.querySelector('#intro-form');
const entry = document.querySelector('#entry');
const finished = document.querySelector('#finished');
const fields = [...form.querySelectorAll('input')];
const missing = {'guest-name':'Enter your name.', 'guest-email':'Enter your email address.', 'referral':'Enter the name of the person who introduced you.'};
function fieldError(field, message = '') {
  const error = document.getElementById(field.id + '-error');
  error.textContent = message;
  error.hidden = !message;
  if (message) field.setAttribute('aria-invalid', 'true');
  else field.removeAttribute('aria-invalid');
}
function resetDialog() {
  form.reset();
  fields.forEach(field => fieldError(field));
  entry.hidden = false;
  finished.hidden = true;
  dialog.setAttribute('aria-labelledby', 'dialog-title');
  dialog.setAttribute('aria-describedby', 'preview-note');
}
opener.addEventListener('click', () => {
  resetDialog();
  dialog.showModal();
  document.body.classList.add('dialog-open');
  document.querySelector('#guest-name').focus();
});
for (const id of ['close-intro','done']) document.getElementById(id).addEventListener('click', () => dialog.close());
dialog.addEventListener('close', () => {
  resetDialog();
  document.body.classList.remove('dialog-open');
  opener.focus({preventScroll: true});
});
dialog.addEventListener('click', (e) => { if (e.target === dialog) dialog.close(); });
for (const field of fields) field.addEventListener('input', () => fieldError(field));
form.addEventListener('submit', (event) => {
  event.preventDefault();
  for (const field of fields) {
    const message = !field.value.trim() ? missing[field.id] :
      field.validity.typeMismatch ? 'Enter an email address such as name@example.com.' : '';
    fieldError(field, message);
  }
  const firstInvalid = fields.find(field => field.hasAttribute('aria-invalid'));
  if (firstInvalid) { firstInvalid.focus(); return; }
  form.reset();
  entry.hidden = true;
  finished.hidden = false;
  dialog.setAttribute('aria-labelledby', 'finish-title');
  dialog.removeAttribute('aria-describedby');
  document.querySelector('#finish-title').focus();
});
window.addEventListener('pageshow', () => { if (dialog.open) dialog.close(); resetDialog(); });

opener.hidden = false;

// Only decorative details animate; navigation, artwork and text never wait for them.
(() => {
  const motion = window.matchMedia('(prefers-reduced-motion: no-preference)');
  const portrait = window.matchMedia('(max-width:620px), (min-width:621px) and (max-width:1000px) and (orientation:portrait)');
  const photo = document.querySelector('.hero-photo');
  const light = document.querySelector('.lantern-fx');
  const lamp = light.querySelector('.lamp-anchor');
  const card = document.querySelector('.crossing-card');
  const button = card.querySelector('.sail-control');
  let seen = false;
  function placeLight() {
    if (!motion.matches) return;
    const w = photo.clientWidth, h = photo.clientHeight;
    if (!w || !h) return;
    const [iw, ih, lx, ly] = portrait.matches ? [1482,1440,972,220] : [2560,1440,2015,225];
    const fit = Math.max(w / iw, h / ih);
    const [x,y] = getComputedStyle(photo).objectPosition.split(' ').map(v => parseFloat(v)/100);
    lamp.setAttribute('transform', `translate(${(w-iw*fit)*x+lx*fit} ${(h-ih*fit)*y+ly*fit})`);
    light.classList.add('ready');
  }
  function sail() {
    if (!motion.matches) return;
    card.classList.remove('underway');
    void card.offsetWidth;
    card.classList.add('underway');
    button.querySelector('span').textContent = 'Sail again';
  }
  button.hidden = false;
  button.addEventListener('click', sail);
  if ('IntersectionObserver' in window) {
    const io = new IntersectionObserver(entries => {
      if (!seen && entries.some(e => e.isIntersecting && e.intersectionRatio >= .5)) {
        seen = true; sail(); io.disconnect();
      }
    }, {threshold:[.5]});
    io.observe(card);
  }
  function preferenceChanged() {
    if (motion.matches) placeLight();
    else { light.classList.remove('ready'); card.classList.remove('underway'); }
  }
  motion.addEventListener('change', preferenceChanged);
  if (window.ResizeObserver) new ResizeObserver(placeLight).observe(photo);
  else window.addEventListener('resize',placeLight);
  if (photo.complete) placeLight(); else photo.addEventListener('load',placeLight,{once:true});
})();

(() => {
  const root = document.documentElement;
  const pref = matchMedia('(prefers-reduced-motion: reduce)');
  const switches = [...document.querySelectorAll('.tide-switch')];
  const scenes = [...document.querySelectorAll('.hero,.tide-frame,.night-water')];
  const ripple = document.querySelector('.ripple-key');
  let paused = false;
  const replay = document.querySelector('.observe');
  const night = document.querySelector('.night-water');
  replay.addEventListener('click', () => { if (paused || pref.matches) return; night.classList.remove('greeting'); void night.offsetWidth; night.classList.add('greeting'); });
  function updateControls() {
    root.classList.toggle('tides-paused', paused || pref.matches);
    for (const b of switches) {
      b.hidden = pref.matches;
      b.querySelector('span').textContent = paused ? 'Resume motion' : 'Pause motion';
    }
    ripple.hidden = pref.matches; replay.hidden = pref.matches; replay.disabled = paused;
  }
  for (const b of switches) b.addEventListener('click', () => { paused = !paused; updateControls(); });
  pref.addEventListener('change', updateControls); updateControls();
  const visible = new Set();
  function runVisible() {
    for (const s of scenes) s.classList.toggle('tide-active', visible.has(s) && !document.hidden);
    root.classList.toggle('tides-away', document.hidden);
  }
  if ('IntersectionObserver' in window) {
    const io = new IntersectionObserver(entries => { for (const e of entries) { if (e.isIntersecting) visible.add(e.target); else visible.delete(e.target); } runVisible(); }, {threshold:0});
    scenes.forEach(s => io.observe(s));
  } else { scenes.forEach(s=>visible.add(s));runVisible(); }
  document.addEventListener('visibilitychange', runVisible);
  ripple.addEventListener('click', () => {
    if (paused || pref.matches) return;
    const frame = ripple.closest('.tide-frame'); frame.classList.remove('splash-now');
    void frame.offsetWidth; frame.classList.add('splash-now');
  });
})();
