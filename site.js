(() => {
  'use strict';
  const $ = id => document.getElementById(id);

  // 1. Тема
  const themeBtn = $('themeBtn');
  const setTheme = theme => {
    const next = theme === 'dark' ? 'dark' : 'light';
    document.documentElement.dataset.theme = next;
    try { localStorage.setItem('vexing-theme', next); } catch {}
    if (themeBtn) themeBtn.setAttribute('aria-pressed', String(next === 'dark'));
  };

  let saved = 'light';
  try {
    saved = localStorage.getItem('vexing-theme') === 'dark' ? 'dark' : 'light';
  } catch {}
  setTheme(saved);

  themeBtn?.addEventListener('click', () => {
    const current = document.documentElement.dataset.theme === 'dark' ? 'dark' : 'light';
    setTheme(current === 'dark' ? 'light' : 'dark');
  });

  // 2. Год и активная ссылка
  const yearEl = $('year');
  if (yearEl) yearEl.textContent = String(new Date().getFullYear());

  const active = location.pathname.split('/').pop() || 'index.html';
  document.querySelectorAll('.nav a').forEach(a => {
    if (a.getAttribute('href') === active) a.classList.add('active-nav');
  });

  // 3. Модалка аккаунта (безопасно, если её нет на странице)
  const overlay = $('accountOverlay');
  const accountBtn = $('accountBtn');
  const closeAccount = $('closeAccount');
  const closeOverlay = () => overlay?.classList.remove('open');

  accountBtn?.addEventListener('click', () => {
    overlay?.classList.add('open');
    $('accountEmail')?.focus();
  });
  closeAccount?.addEventListener('click', closeOverlay);
  overlay?.addEventListener('click', e => {
    if (e.target === overlay) closeOverlay();
  });
  document.addEventListener('keydown', e => {
    if (e.key === 'Escape') closeOverlay();
  });

  function chooseAuth(reg) {
    $('signInTab')?.classList.toggle('sel', !reg);
    $('signUpTab')?.classList.toggle('sel', reg);
    $('nickField')?.classList.toggle('hidden', !reg);
    const submitBtn = $('authSubmit');
    if (submitBtn) submitBtn.textContent = reg ? 'Зарегистрироваться' : 'Войти';
    const pass = $('accountPassword');
    if (pass) pass.autocomplete = reg ? 'new-password' : 'current-password';
    const status = $('authStatus');
    if (status) status.textContent = '';
  }

  $('signInTab')?.addEventListener('click', () => chooseAuth(false));
  $('signUpTab')?.addEventListener('click', () => chooseAuth(true));
  $('authPreview')?.addEventListener('submit', e => {
    e.preventDefault();
    const status = $('authStatus');
    if (status) {
      status.textContent = 'Пока это макет формы. Для настоящей регистрации и прав автора нужен защищённый сервер. Пароль никуда не отправлен.';
    }
    const pass = $('accountPassword');
    if (pass) pass.value = '';
  });

  // 4. Проекты
  const projects = $('programCards');
  if (projects) {
    const PROJECTS = [
      {
        name: 'MText+',
        version: 'v1.0',
        description: 'Текстовый и кодовый редактор на Python.',
        url: 'https://github.com/viratsmark-rgb/vexing.gudr/releases/download/mtext%2B_1.0/MTextPlus_Setup.exe',
        tags: 'Python · Утилита'
      },
      {
        name: 'Minesweeper',
        version: 'v1.0',
        description: 'Обычный сапёр без установщика',
        url: 'https://github.com/viratsmark-rgb/vexing.gudr/releases/download/minesweeper1.0/Minesweeper.exe',
        tags: 'Python · Игра'
      }
    ];

    projects.replaceChildren();
    PROJECTS.forEach(p => {
      const card = document.createElement('article');
      card.className = 'panel card';

      const badge = document.createElement('span');
      badge.className = 'pill';
      badge.textContent = p.tags || 'Проект';

      const h = document.createElement('h3');
      h.textContent = p.name;

      const d = document.createElement('p');
      d.textContent = p.description;

      const bottom = document.createElement('div');
      bottom.className = 'card-footer';

      const version = document.createElement('small');
      version.className = 'muted';
      version.textContent = p.version || '';
      bottom.append(version);

      if (p.url) {
        const link = document.createElement('a');
        link.href = p.url;
        link.target = '_blank';
        link.rel = 'noopener noreferrer';
        link.className = 'outline';
        link.textContent = 'Скачать ↗';
        bottom.append(link);
      }

      card.append(badge, h, d, bottom);
      projects.append(card);
    });
  }

  // 5. Форма обратной связи
  const API = 'https://vexing-gudr-bot.viratsmark.workers.dev';
  const contact = $('contactForm');
  if (contact) {
    contact.addEventListener('submit', async e => {
      e.preventDefault();
      const button = $('sendBtn');
      const status = $('contactStatus');
      const result = $('ticketResult');
      if (!button || button.disabled) return;

      const token = contact.querySelector('[name="cf-turnstile-response"]')?.value || '';
      if (!token) {
        if (status) status.textContent = 'Пройди проверку Turnstile.';
        return;
      }

      button.disabled = true;
      if (status) status.textContent = 'Отправляем...';
      result?.replaceChildren();

      try {
        const payload = {
          name: $('contactName')?.value.trim() || '',
          topic: $('contactTopic')?.value || '',
          message: $('contactMessage')?.value.trim() || '',
          turnstileToken: token
        };
        if (!payload.name || !payload.message) throw new Error('Заполни имя и сообщение.');

        const server = await fetch(API + '/contact', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(payload)
        });
        const data = await server.json();
        if (!server.ok || !data.ok) throw new Error(data.error || 'Ошибка отправки');

        const link = document.createElement('a');
        link.href = `contact.html#ticket=${data.id}.${data.access}`;
        link.textContent = 'Открыть личную ссылку для ответов ↗';
        result?.append(link);

        if (status) status.textContent = '✅ Доставлено! Сохрани ссылку на обращение.';
        const msg = $('contactMessage');
        if (msg) msg.value = '';
      } catch (error) {
        if (status) status.textContent = error.message || 'Ошибка сети';
      } finally {
        button.disabled = false;
        if (window.turnstile) window.turnstile.reset();
      }
    });

    const match = location.hash.match(/^#ticket=([0-9a-f-]{36})\.([0-9a-f-]{72})$/);
    if (match) {
      const ticket = $('ticketViewer');
      ticket?.classList.remove('hidden');
      const check = async () => {
        const status = $('ticketStatus');
        const list = $('ticketReplies');
        if (status) status.textContent = 'Проверяем...';
        try {
          const r = await fetch(`${API}/ticket?id=${encodeURIComponent(match[1])}&access=${encodeURIComponent(match[2])}`);
          const data = await r.json();
          if (!r.ok) throw new Error(data.error || 'Не удалось загрузить');
          list?.replaceChildren();
          if (!data.replies?.length) {
            if (status) status.textContent = 'Ответов пока нет.';
          } else {
            if (status) status.textContent = '';
            data.replies.forEach(entry => {
              const item = document.createElement('div');
              item.className = 'reply-entry';
              item.textContent = entry.text;
              list?.append(item);
            });
          }
        } catch (error) {
          if (status) status.textContent = error.message || 'Ошибка связи';
        }
      };
      $('refreshTicket')?.addEventListener('click', check);
      check();
    }
  }
})();
