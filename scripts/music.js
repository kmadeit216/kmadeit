"use strict";
const get = selector => document.querySelector(selector);
const menu = get('.menu'), nav = get('.nav');
function setMenu(open) {
  menu.setAttribute('aria-expanded', String(open));
  nav.classList.toggle('open',open);
}
menu.addEventListener('click', () => {
  const next = !nav.classList.contains('open');
  setMenu(next);
  if(next && !matchMedia('(pointer:coarse)').matches) nav.querySelector('a').focus();
});
document.addEventListener('click', e => {if (!menu.contains(e.target)) setMenu(false);});
document.addEventListener('keydown', e => {
  if (e.key === 'Escape' && nav.classList.contains('open')) { setMenu(false); menu.focus(); }
});
document.addEventListener('focusin', e => {if(!e.target.closest('header')) setMenu(false)});
window.addEventListener('pageshow', () => setMenu(false));
const audio = get('#clip'), seek = get('#seek'), wave = get('.wave');
const playText = get('#playtext'), product = get('.product, .cover');

const duration = 15;
function showProgress() {
  const t = Math.min(duration, audio.currentTime || 0);
  wave.style.setProperty('--progress', (100*t/duration) + '%');
  seek.value = String(t);
  seek.setAttribute('aria-valuetext', Math.round(t) + ' of 15 seconds');
  get('.time').textContent = '0:' + String(Math.ceil(duration-t)).padStart(2,'0');
}
function reflectPlayState() {
  const playing = !audio.paused && !audio.ended;
  document.body.classList.toggle('playing', playing);
  const verb = playing ? 'Pause' : 'Play';
  playText.textContent = verb + ' preview';
  product.setAttribute('aria-label', verb + ' Off My Mind preview');
}
async function toggle() {
  if (!audio.paused) { audio.pause(); return; }
  get('#error').hidden = true;
  if (audio.currentTime >= duration || audio.ended) audio.currentTime = 0;
  try { await audio.play(); }
  catch (err) {
    if (err.name !== 'AbortError') get('#error').hidden = false;
    reflectPlayState();
  }
}
document.querySelectorAll('[data-toggle]').forEach(el => el.addEventListener('click', toggle));
audio.addEventListener('play', reflectPlayState);
audio.addEventListener('pause', reflectPlayState);
audio.addEventListener('timeupdate', showProgress);
audio.addEventListener('ended', () => {audio.currentTime = 0; reflectPlayState(); showProgress();});
seek.addEventListener('input', () => {audio.currentTime = Number(seek.value); showProgress();});
document.querySelectorAll('a[target="_blank"]').forEach(el => el.addEventListener('click', () => audio.pause()));
window.addEventListener('pagehide',()=>audio.pause());

const film = get('#film'), movie = get('#film video');
get('.watch').addEventListener('click', () => {
  audio.pause();
  film.showModal();
  if(movie.readyState) movie.currentTime = 0;
  movie.play().catch(()=>{ /* Native controls remain available. */ });
});
get('#film button').addEventListener('click', () => film.close());
film.addEventListener('close', () => {movie.pause();});
film.addEventListener('click', event => {if(event.target === film) film.close()});
window.addEventListener('pagehide', () => {movie.pause();if (film.open) film.close()});
