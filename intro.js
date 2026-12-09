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
