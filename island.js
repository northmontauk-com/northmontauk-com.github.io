'use strict';
const find = (selector, root = document) => root.querySelector(selector);
const all = selector => Array.from(document.querySelectorAll(selector));

// Navigation works as a plain list when scripting is unavailable.
const menu = find('.menu');
const navigation = find('#navigation');
const mobile = window.matchMedia('(max-width:62rem)');
function setMenu(open) {
  navigation.classList.toggle('open', open);
  menu.setAttribute('aria-expanded', String(open));
  menu.setAttribute('aria-label', open ? 'Close menu' : 'Open menu');
}
menu.addEventListener('click', () => {
  const open = !navigation.classList.contains('open');
  setMenu(open);
  if (open) find('a', navigation).focus({preventScroll:true});
});
document.addEventListener('keydown', event => {
  if (event.key === 'Escape' && navigation.classList.contains('open')) {
    setMenu(false);
    menu.focus({preventScroll:true});
  }
});
document.addEventListener('click', event => {
  if (!menu.contains(event.target)) setMenu(false);
});
document.addEventListener('focusin', event => {
  if (!event.target.closest('header')) setMenu(false);
});
mobile.addEventListener('change', () => setMenu(false));
menu.hidden = false;
document.documentElement.classList.add('ready');

// JPEG and PNG are the baseline even if scripting is unavailable. A browser
// will not reconsider <picture> sources after a failed download or decode.
const views = all('.choices button');
let scene = find('#scene');
const aerial = scene.cloneNode(true);
const portrait = matchMedia('(max-aspect-ratio: 7/10)');
function useBackup(image) {
  if (!image.dataset.backup || image.dataset.retry) return false;
  image.dataset.retry = 'true';
  const picture = image.closest('picture');
  if (picture) picture.querySelectorAll('source').forEach(source => source.remove());
  image.removeAttribute('srcset');
  image.removeAttribute('sizes');
  const narrow = portrait.matches && image.dataset.portrait;
  if(narrow)image.classList.add('narrow-copy');
  image.src = narrow || image.dataset.backup;
  return true;
}
function recover(image) {
  if (!image.complete || image.naturalWidth || useBackup(image)) return;
  image.classList.add('unavailable');
  const brand = image.closest('.brand');
  if (brand) brand.classList.add('plain');
}
document.addEventListener('error', event => {
  if (event.target instanceof HTMLImageElement) recover(event.target);
}, true);
// The first requests can finish before this deferred script runs.
all('img[data-backup]').forEach(recover);

function decoded(image) {
  if (typeof image.decode === 'function') return image.decode();
  return new Promise((resolve, reject) => {
    if (image.complete) return image.naturalWidth ? resolve() : reject();
    image.addEventListener('load', resolve, {once:true});
    image.addEventListener('error', reject, {once:true});
  });
}

// Keep the current scene in place until the chosen one is ready.
let change = 0;
async function chooseView(button) {
  const request = ++change;
  if (button.getAttribute('aria-pressed') === 'true' && !find('img',scene).classList.contains('unavailable')) {
    find('#view-title').textContent = button.title;
    return;
  }
  const id = button.dataset.view;
  const target = aerial.cloneNode(true);
  const image = find('img',target);
  if (id !== 'island') {
    target.querySelectorAll('source').forEach(item => item.remove());
    delete image.dataset.portrait;
    image.dataset.backup = 'backup/' + id + '.jpg';
    image.width=({beacon:1890,yacht:1874,dusk:1536})[id];
    image.height=({beacon:832,yacht:839,dusk:1024})[id];
    image.src = 'images/' + id + '.jpg';
    image.alt = 'Artist’s rendering. ' + button.dataset.alt;
  }
  try {
    await decoded(image);
  } catch {
    if (request !== change) return;
    useBackup(image);
    try {
      await decoded(image);
    } catch {
      if (request === change) find('#view-title').textContent = 'View unavailable';
      return;
    }
  }
  if (request !== change) return;
  target.dataset.id = id;
  const outgoing=scene;
  outgoing.querySelector('img').removeAttribute('id');
  outgoing.removeAttribute('id');
  outgoing.setAttribute('aria-hidden','true');
  outgoing.classList.add('outgoing');
  outgoing.before(target);
  scene=target;
  find('.hero').dispatchEvent(new Event('scenechange'));
  const noMotion=matchMedia('(prefers-reduced-motion: reduce)').matches || find('#sea-motion').dataset.paused==='true';
  if (noMotion || typeof outgoing.animate!=='function') outgoing.remove();
  else {
    const fade=outgoing.animate([{opacity:1},{opacity:0}],{duration:740,easing:'ease-in-out',fill:'both'});
    const remove=()=>outgoing.remove();
    fade.onfinish=remove;
    fade.oncancel=remove;
  }
  views.forEach(item => item.setAttribute('aria-pressed', String(item === button)));
  find('#view-title').textContent = button.title;
}

views.forEach((button,i) => {
  button.addEventListener('click', () => chooseView(button));
  button.addEventListener('keydown', event => {
    const step = {ArrowLeft:-1,ArrowRight:1}[event.key];
    if (!step) return;
    event.preventDefault();
    const next = views[(i + step + views.length) % views.length];
    next.focus({preventScroll:true});
    chooseView(next);
  });
});
find('.picker').hidden = false;

// Native disclosure controls stay usable by keyboard and without JavaScript.
function setPhoto(image, link, candidates) {
  const tile = find('img',link);
  delete image.dataset.retry;
  image.classList.remove('unavailable');
  image.dataset.backup = tile.dataset.backup;
  image.alt = tile.alt;
  if (candidates) {
    image.sizes = '(max-width: 832px) 96vw, 72vw';
    image.srcset = candidates;
  }
  image.src = link.href;
}
const photo = find('.occasion-photo img');
const photos = all('.gallery-grid a');
const stories = all('.stories details');
stories.forEach(story => story.addEventListener('toggle', () => {
  if (!story.open) return;
  stories.forEach(other => { if (other !== story) other.open = false; });
  const id = story.dataset.id;
  const link = photos.find(a => a.getAttribute('href') === 'images/' + id + '.jpg');
  const width = {dusk:1536,concert:1838,wedding:1804,beacon:1890}[id];
  const medium = id === 'wedding' ? 'images/wedding-1200.jpg 1200w, ' : '';
  setPhoto(photo, link, 'images/' + id + '-800.jpg 800w, ' + medium + link.href + ' ' + width + 'w');
  photo.dataset.id = id;
}));

const viewer = find('#viewer');
const large = find('#large-img');
let index = 0;
let opener;
function show(at) {
  index = (at + photos.length) % photos.length;
  const link = photos[index];
  setPhoto(large, link);
  find('#view-name').textContent = find('figcaption', link).textContent;
  find('#view-details').textContent = link.dataset.note + ' · ' + (index+1) + ' of ' + photos.length;
}
if (typeof viewer.showModal === 'function') {
  photos.forEach((link, i) => link.addEventListener('click', event => {
    if (event.ctrlKey || event.altKey || event.metaKey || event.shiftKey) return;
    event.preventDefault();
    opener = link;
    show(i);
    viewer.showModal();
  }));
  find('.close', viewer).addEventListener('click', () => viewer.close());
  viewer.addEventListener('close', () => opener.focus({preventScroll:true}));
  find('.prev', viewer).addEventListener('click', () => show(index - 1));
  find('.next', viewer).addEventListener('click', () => show(index + 1));
  viewer.addEventListener('keydown', event => {
    if (event.key === 'ArrowLeft') show(index - 1);
    if (event.key === 'ArrowRight') show(index + 1);
    if (event.key === 'Home' || event.key === 'End') {
      event.preventDefault();
      show(event.key === 'Home' ? 0 : photos.length - 1);
    }
  });
}

