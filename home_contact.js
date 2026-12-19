/* vexing.gudr main-page form integration.
   Designed for the existing #tgContactForm markup, keeps all site styles.
   Requires the existing contact.html page and deployed /contact Worker endpoint. */
(() => {
  'use strict';
  const API = 'https://vexing-gudr-bot.viratsmark.workers.dev/contact';
  const SITE_KEY = '0x4AAAAAAG3hiyQ4ul7NPi1G';
  const form = document.getElementById('tgContactForm');
  if (!form || form.dataset.liveContact === 'true') return;
  form.dataset.liveContact = 'true';

  const name = document.getElementById('tgName');
  const topic = document.getElementById('tgTopic');
  const message = document.getElementById('tgMessage');
  const button = document.getElementById('tgSubmitBtn');
  const status = document.getElementById('tgFormStatus');
  if (!name || !topic || !message || !button || !status) return;
  name.maxLength = 60;
  message.maxLength = 3000;
  topic.replaceChildren();
  ['Общий вопрос', 'MText+', 'Идея / баг-репорт'].forEach(k => {
    const option = document.createElement('option');
    option.value = option.textContent = k;
    topic.append(option);
  });
  const label = button.querySelector('span');
  if (label) label.textContent = 'Отправить сообщение';

  // Cloudflare Turnstile is validated by the Worker, never by the browser alone.
  const turnstile = document.createElement('div');
  turnstile.className = 'cf-turnstile';
  turnstile.dataset.sitekey = SITE_KEY;
  turnstile.dataset.theme = 'dark';
  turnstile.style.margin = '16px 0';
  const footer = button.closest('div.flex') || button.parentElement;
  footer.parentElement.insertBefore(turnstile, footer);
  const loader = document.createElement('script');
  loader.src = 'https://challenges.cloudflare.com/turnstile/v0/api.js';
  loader.async = true;
  loader.defer = true;
  document.head.append(loader);

  const output = document.createElement('div');
  output.id = 'siteTicketOutput';
  output.className = 'hidden mt-4 p-4 rounded-xl bg-emerald-500/10 border border-emerald-500/30 text-sm text-slate-200';
  output.setAttribute('aria-live', 'polite');
  form.insertAdjacentElement('afterend', output);

  // Capture-phase handler prevents the original demo Telegram handler firing.
  document.addEventListener('submit', async event => {
    if (event.target !== form) return;
    event.preventDefault();
    event.stopImmediatePropagation();
    if (button.disabled) return;
    const n = name.value.trim();
    const m = message.value.trim();
    const t = topic.value;
    const token = form.querySelector('[name="cf-turnstile-response"]')?.value || '';
    const showError = text => {
      status.textContent = text;
      status.className = 'text-xs text-rose-400 font-mono';
    };
    if (!n || !m) return showError('Заполни имя и сообщение.');
    if (!token) return showError('Пройди проверку Turnstile.');
    button.disabled = true;
    status.textContent = 'Отправка...';
    status.className = 'text-xs text-sky-400 font-mono';
    try {
      const response = await fetch(API, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({name: n, topic: t, message: m, turnstileToken: token})
      });
      const result = await response.json();
      if (!response.ok || !result.ok) throw new Error(result.error || 'Ошибка отправки');
      const ticketLink = new URL('contact.html', location.href);
      ticketLink.hash = `ticket=${result.id}.${result.access}`;
      output.replaceChildren();
      const note = document.createElement('p');
      note.textContent = '✅ Сообщение отправлено! Сохрани личную ссылку, чтобы читать ответы:';
      const link = document.createElement('a');
      link.href = ticketLink.href;
      link.textContent = 'Открыть моё обращение →';
      link.className = 'block mt-2 underline text-emerald-300 break-all';
      const warning = document.createElement('p');
      warning.textContent = 'Не публикуй эту ссылку: по ней можно читать твои ответы.';
      warning.className = 'text-xs text-slate-400 mt-2';
      output.append(note, link, warning);
      output.classList.remove('hidden');
      status.textContent = '✓ Готово';
      status.className = 'text-xs text-emerald-400 font-mono';
      form.reset();
    } catch (error) {
      showError(error.message || 'Ошибка сети. Попробуй ещё раз.');
    } finally {
      button.disabled = false;
      if (window.turnstile) window.turnstile.reset();
    }
  }, true);
})();
