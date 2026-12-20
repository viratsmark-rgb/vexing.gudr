(() => {
'use strict';
const $=id=>document.getElementById(id);
const setTheme=theme=>{document.documentElement.dataset.theme=theme;try{localStorage.setItem('vexing-theme',theme)}catch{}; $('themeBtn').setAttribute('aria-pressed',String(theme==='dark'));};
let saved='light';try{saved=localStorage.getItem('vexing-theme')==='dark'?'dark':'light'}catch{};
setTheme(saved);$('themeBtn').addEventListener('click',()=>setTheme(document.documentElement.dataset.theme==='dark'?'light':'dark'));
$('year').textContent=new Date().getFullYear();
const active=location.pathname.split('/').pop()||'index.html';document.querySelectorAll('.nav a').forEach(a=>{if(a.getAttribute('href')===active)a.classList.add('active-nav')});
const overlay=$('accountOverlay');const close=()=>overlay.classList.remove('open');
$('accountBtn').addEventListener('click',()=>{overlay.classList.add('open');$('accountEmail').focus()});$('closeAccount').addEventListener('click',close);overlay.addEventListener('click',e=>{if(e.target===overlay)close()});document.addEventListener('keydown',e=>{if(e.key==='Escape')close()});
function chooseAuth(reg){$('signInTab').classList.toggle('sel',!reg);$('signUpTab').classList.toggle('sel',reg);$('nickField').classList.toggle('hidden',!reg);$('authSubmit').textContent=reg?'Зарегистрироваться':'Войти';$('accountPassword').autocomplete=reg?'new-password':'current-password';$('authStatus').textContent=''}
$('signInTab').addEventListener('click',()=>chooseAuth(false));$('signUpTab').addEventListener('click',()=>chooseAuth(true));
$('authPreview').addEventListener('submit',e=>{e.preventDefault();$('authStatus').textContent='Пока это макет формы. Для настоящей регистрации и прав автора нужен защищённый сервер. Пароль никуда не отправлен.';$('accountPassword').value=''});
const projects=$('programCards');if(projects){
  // Пишите новые проекты ниже. Никакой панели публикации для программ не нужно.
  const PROJECTS=[
    {name:'MText+ (Windows)',version:'v1.0',description:'Текстовый и кодовый редактор на Python.',url:'https://github.com/viratsmark-rgb/vexing.gudr/releases/download/mtext%2B_1.0/MTextPlus_Setup.exe',tags:'Python · Windows (.exe)'},
    {name:'Htmler (Windows)',version:'v1.0',description:'Редактор HTML на Python с подсветкой синтаксиса, автозакрытием тегов и объяснением строк.',url:'https://github.com/viratsmark-rgb/vexing.gudr/releases/download/htmler-exe-1%2F0/htmler.exe',tags:'Python · Windows (.exe)'},
    {name:'Htmler (macOS)',version:'v1.0',description:'Редактор HTML на Python с подсветкой синтаксиса, автозакрытием тегов и объяснением строк.',url:'https://github.com/viratsmark-rgb/htmler/actions/runs/50610241844/artifacts/17358749636',tags:'Python · macOS (.app)'}
  ];
  PROJECTS.forEach(p=>{const card=document.createElement('article');card.className='panel card';const badge=document.createElement('span');badge.className='pill';badge.textContent=p.tags||'Проект';const h=document.createElement('h3');h.textContent=p.name;const d=document.createElement('p');d.textContent=p.description;const bottom=document.createElement('div');bottom.className='card-footer';const version=document.createElement('small');version.className='muted';version.textContent=p.version||'';bottom.append(version);if(p.url){const link=document.createElement('a');link.href=p.url;link.target='_blank';link.rel='noopener noreferrer';link.className='outline';link.textContent='Скачать ↗';bottom.append(link)}card.append(badge,h,d,bottom);projects.append(card)});
}
const API='https://vexing-gudr-bot.viratsmark.workers.dev';
const contact=$('contactForm');if(contact){
 contact.addEventListener('submit',async e=>{e.preventDefault();const button=$('sendBtn'),status=$('contactStatus'), result=$('ticketResult');if(button.disabled)return;const token=contact.querySelector('[name="cf-turnstile-response"]')?.value||'';if(!token){status.textContent='Пройди проверку Turnstile.';return}button.disabled=true;status.textContent='Отправляем...';result.replaceChildren();try{const payload={name:$('contactName').value.trim(),topic:$('contactTopic').value,message:$('contactMessage').value.trim(),turnstileToken:token};if(!payload.name||!payload.message)throw Error('Заполни имя и сообщение.');const server=await fetch(API+'/contact',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(payload)});const data=await server.json();if(!server.ok||!data.ok)throw Error(data.error||'Ошибка отправки');const link=document.createElement('a');link.href=`contact.html#ticket=${data.id}.${data.access}`;link.textContent='Открыть личную ссылку для ответов ↗';result.append(link);status.textContent='✅ Доставлено! Сохрани ссылку на обращение.';$('contactMessage').value='';}catch(error){status.textContent=error.message||'Ошибка сети'}finally{button.disabled=false;if(window.turnstile)window.turnstile.reset()}});
 const match=location.hash.match(/^#ticket=([0-9a-f-]{36})\.([0-9a-f-]{72})$/);
 if(match){const ticket=$('ticketViewer');ticket.classList.remove('hidden');const check=async()=>{const status=$('ticketStatus'),list=$('ticketReplies');status.textContent='Проверяем...';try{const r=await fetch(`${API}/ticket?id=${encodeURIComponent(match[1])}&access=${encodeURIComponent(match[2])}`);const data=await r.json();if(!r.ok)throw Error(data.error||'Не удалось загрузить');list.replaceChildren();if(!data.replies?.length)status.textContent='Ответов пока нет.';else{status.textContent='';data.replies.forEach(entry=>{const item=document.createElement('div');item.className='reply-entry';item.textContent=entry.text;list.append(item)})}}catch(error){status.textContent=error.message||'Ошибка связи'}};$('refreshTicket').addEventListener('click',check);check();}
}
})();
