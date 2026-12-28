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
let copyTimer;
get('.copy').addEventListener('click',async () => {
  const link = get('#email'), notice = get('.notice');
  clearTimeout(copyTimer);
  try {
    await navigator.clipboard.writeText(link.textContent);
    notice.textContent = 'Email copied';
  } catch {
    const range = document.createRange();
    range.selectNodeContents(link);
    const selection = window.getSelection();
    selection.removeAllRanges(); selection.addRange(range);
    let copied = false;
    try { copied = document.execCommand('copy'); } catch {}
    if (copied) selection.removeAllRanges();
    notice.textContent = copied ? 'Email copied' : 'Select Copy to copy the email';
  }
  copyTimer = setTimeout(() => { notice.textContent = ''; }, 3000);
});
