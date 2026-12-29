/* BE PREP // L.E.X. · Learning & Exam eXpert · 5.0.0
   Local WebLLM inference + deterministic course-search fallback.
   No BE PREP backend, API key, or remote user-data endpoint is used.
*/
(() => {
  'use strict';
  const D = window.EXAM_DATA || {};
  const CHAT_KEY = 'beprep-ai-chat-v1';
  const MODEL_URL = 'https://esm.run/@mlc-ai/web-llm@0.2.89';
  const MODEL_SMALL = 'Qwen2.5-0.5B-Instruct-q4f16_1-MLC';
  const MODEL_MAIN = 'Qwen2.5-1.5B-Instruct-q4f16_1-MLC';
  let engine = null, enginePromise = null, mode = 'fallback', busy = false;
  let history = loadHistory();
  let currentResults = [];

  function loadHistory() {
    try { const x = JSON.parse(localStorage.getItem(CHAT_KEY) || '[]'); return Array.isArray(x) ? x.slice(-30) : []; }
    catch (_) { return []; }
  }
  function saveHistory() { try { localStorage.setItem(CHAT_KEY, JSON.stringify(history.slice(-30))); } catch (_) {} }
  function esc(s) { return String(s ?? '').replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c])); }
  function norm(s) { return String(s || '').toLowerCase().replace(/ё/g,'е').replace(/[^a-zа-я0-9\s-]/gi,' ').replace(/\s+/g,' ').trim(); }
  function words(s) { return norm(s).split(' ').filter(x => x.length > 2); }
  function courseItems() {
    return [
      ...(D.questions || []).map((x,i)=>({kind:'Вопрос',page:'topics',title:x.question,body:x.answer,unit:x.unit,index:i})),
      ...(D.vocabulary || []).map((x,i)=>({kind:'Лексика',page:'vocabulary',title:x.en,body:x.ru,index:i})),
      ...(D.definitions || []).map((x,i)=>({kind:'Определение',page:'definitions',title:x.term,body:x.definition,index:i})),
      ...(D.translations || []).map((x,i)=>({kind:'Перевод',page:'practice',title:x.ru,body:x.en,index:i})),
      ...(D.readings || []).map((x,i)=>({kind:'Текст',page:'reading',title:x.title,body:x.text+' '+x.ru,unit:x.unit,index:i}))
    ];
  }
  const ITEMS = courseItems();
  function searchCourse(query, limit=7) {
    const q = norm(query), qWords = [...new Set(words(q))];
    if (!qWords.length) return [];
    return ITEMS.map(item => {
      const title = norm(item.title), body = norm(item.body), unit = norm(item.unit || '');
      let score = 0;
      for (const w of qWords) {
        if (title.includes(w)) score += 5;
        if (unit.includes(w)) score += 4;
        if (body.includes(w)) score += 1.2;
      }
      if (title.includes(q)) score += 8;
      return {...item, score};
    }).filter(x=>x.score>0).sort((a,b)=>b.score-a.score).slice(0,limit);
  }
  function detectLanguage(s) { return /[а-яё]/i.test(s) ? 'ru' : 'en'; }
  function getProgressContext() {
    try {
      const s = JSON.parse(localStorage.getItem('beprep-state') || '{}');
      const learned = Array.isArray(s.learned) ? s.learned.length : 0;
      const wordsKnown = Array.isArray(s.wordKnown) ? s.wordKnown.length : 0;
      const due = Object.values(s.wordMisses || {}).filter(v=>v>0).length;
      const name = localStorage.getItem('beprep-user') || 'студент';
      return `Профиль: ${name}. Отмечено изученными вопросов: ${learned}/${(D.questions||[]).length}. Знакомых слов: ${wordsKnown}/${(D.vocabulary||[]).length}. Слов с ошибками/на повторение: ${due}.`;
    } catch (_) { return 'Локальная статистика пока недоступна.'; }
  }
  function openItem(item) {
    const map = {topics:'topics',vocabulary:'vocabulary',definitions:'definitions',practice:'practice',reading:'reading'};
    if (typeof window.showPage === 'function') window.showPage(map[item.page] || 'topics');
    if (item.page === 'topics') {
      const el = document.getElementById('questionSearch'); if (el) { el.value = item.title; if (window.renderQuestions) window.renderQuestions(); }
    } else if (item.page === 'vocabulary') {
      const el = document.getElementById('vocabSearch'); if (el) { el.value = item.title; if (window.renderVocab) window.renderVocab(); }
    } else if (item.page === 'definitions') {
      const el = document.getElementById('defSearch'); if (el) { el.value = item.title; if (window.renderDefs) window.renderDefs(); }
    } else if (item.page === 'reading' && typeof window.showReading === 'function') window.showReading(item.index);
    closePanel();
  }
  function fallbackAnswer(text) {
    const q = norm(text);
    const results = searchCourse(text, 6);
    currentResults = results;
    if (/^(hi|hello|привет|здравствуй|добрый день|доброе утро|hey)\b/i.test(q)) {
      return {text:'Привет! Я L.E.X. в резервном режиме. Могу найти вопросы, слова, определения и тексты из курса. Для свободного диалога и развёрнутых объяснений включи локальную AI-модель WebLLM.',results:[]};
    }
    if (/прогресс|статистик|сколько.*выуч|progress|statistics/.test(q)) return {text:'Твой локальный прогресс: '+getProgressContext()+' Открой раздел «Progress & analytics», чтобы посмотреть подробную статистику.',results:[]};
    if (/экзамен|билет|трениров|практик|quiz|exam|practice/.test(q)) {
      const qn = (D.questions||[])[Math.floor(Math.random()*(D.questions||[]).length)];
      if (qn) return {text:`Давай потренируемся! Ответь на английском:\n\n${qn.question}\n\nПосле ответа включи локальную AI-модель для более содержательной проверки. В резервном режиме я могу показать образец ответа и ключевые идеи.`,results:[{...qn,kind:'Вопрос',page:'topics',title:qn.question,body:qn.answer}]};
    }
    if (results.length) {
      const top = results.slice(0,4);
      let lead = 'Нашёл подходящие материалы в BE PREP. Нажми «Открыть», чтобы перейти к нужному разделу.';
      if (top[0].kind === 'Лексика') lead = `Нашёл термин «${top[0].title}»: ${top[0].body}. Ниже — связанные материалы курса.`;
      if (top[0].kind === 'Определение') lead = `Нашёл определение «${top[0].title}»: ${top[0].body}`;
      if (top[0].kind === 'Вопрос') lead = `Подходящий экзаменационный вопрос: ${top[0].title}\n\nКраткий ответ из списка курса: ${top[0].body}`;
      if (top[0].kind === 'Перевод') lead = `Нашёл пример перевода:\n${top[0].title}\n${top[0].body}`;
      return {text:lead,results:top};
    }
    return {text:'В резервном режиме я могу искать только по материалам, встроенным в BE PREP: экзаменационные вопросы, словарь, определения, переводы и тексты. Попробуй сформулировать запрос иначе или запусти WebLLM для свободных объяснений и диалога.',results:[]};
  }

  function addStyles() {
    const css = `
      #beAiFab{position:fixed;right:22px;bottom:22px;z-index:1200;border:0;border-radius:999px;padding:13px 18px;background:linear-gradient(135deg,#536ff0,#8a69e8);color:#fff;font:750 14px/1.2 system-ui;box-shadow:0 10px 30px #4358c64d;display:flex;align-items:center;gap:9px;cursor:pointer}
      #beAiFab .be-ai-spark{font-size:20px}#beAiPanel{position:fixed;right:22px;bottom:82px;width:min(410px,calc(100vw - 24px));height:min(650px,calc(100dvh - 112px));z-index:1201;background:var(--panel,#fff);color:var(--text,#17233b);border:1px solid var(--line,#e6ebf3);border-radius:22px;box-shadow:0 20px 70px #101a3440;display:none;overflow:hidden;grid-template-rows:auto auto 1fr auto auto}
      #beAiPanel.open{display:grid;animation:beAiIn .18s ease}@keyframes beAiIn{from{opacity:0;transform:translateY(8px) scale(.98)}to{opacity:1;transform:none}}
      .be-ai-head{padding:14px 16px;display:flex;align-items:center;gap:10px;border-bottom:1px solid var(--line);background:var(--panel)}.be-ai-logo{width:37px;height:37px;display:grid;place-items:center;border-radius:13px;background:linear-gradient(135deg,#536ff0,#9872e9);color:#fff;font-size:20px}.be-ai-head strong{display:block;font-size:14px}.be-ai-head small{display:block;color:var(--muted);font-size:10px}.be-ai-head button{margin-left:auto;border:0;background:var(--panel2);color:var(--text);border-radius:9px;padding:7px 10px}
      .be-ai-status{padding:9px 13px;background:var(--panel2);font-size:11px;color:var(--muted);display:flex;align-items:center;gap:8px;flex-wrap:wrap}.be-ai-dot{width:7px;height:7px;border-radius:50%;background:#e2a443;display:inline-block}.be-ai-status.ready .be-ai-dot{background:#20a77a}.be-ai-status.error .be-ai-dot{background:#e46e78}.be-ai-status button{border:1px solid var(--line);background:var(--panel);color:var(--text);border-radius:8px;padding:5px 8px;font-size:10px;font-weight:700}
      .be-ai-msgs{padding:13px;overflow:auto;display:flex;flex-direction:column;gap:10px;overscroll-behavior:contain}.be-ai-msg{max-width:92%;padding:10px 12px;border-radius:15px;background:var(--panel2);font-size:12px;line-height:1.55;white-space:pre-wrap;overflow-wrap:anywhere}.be-ai-msg.user{align-self:flex-end;background:var(--blue2);color:var(--text)}.be-ai-msg.assistant{align-self:flex-start}.be-ai-msg .be-ai-results{display:grid;gap:7px;margin-top:9px}.be-ai-result{padding:9px;border:1px solid var(--line);border-radius:10px;background:var(--panel);font-size:11px}.be-ai-result b{display:block;margin-bottom:3px}.be-ai-result button{margin-top:6px;border:0;background:var(--blue);color:white;border-radius:8px;padding:5px 9px;font-size:10px;font-weight:700}
      .be-ai-quick{padding:8px 12px;display:flex;gap:6px;overflow:auto;border-top:1px solid var(--line)}.be-ai-quick button{white-space:nowrap;border:1px solid var(--line);background:var(--panel);color:var(--text);border-radius:999px;padding:6px 9px;font-size:10px}
      .be-ai-compose{padding:10px 12px 12px;border-top:1px solid var(--line);display:flex;gap:7px;align-items:flex-end}.be-ai-compose textarea{resize:none;min-height:42px;max-height:110px;flex:1;min-width:0;border:1px solid var(--line);border-radius:13px;background:var(--bg);color:var(--text);padding:10px;font:12px/1.4 system-ui;outline:none}.be-ai-compose textarea:focus{border-color:var(--blue)}.be-ai-compose button{height:42px;width:43px;border:0;border-radius:12px;background:var(--blue);color:white;font-size:18px}.be-ai-footnote{font-size:9px;color:var(--muted);padding:0 13px 8px}
      @media(max-width:600px){#beAiFab{right:13px;bottom:14px;padding:12px 15px}#beAiPanel{right:8px;bottom:72px;width:calc(100vw - 16px);height:min(72dvh,640px);border-radius:19px}.be-ai-msg{font-size:12px}}
    `;
    const style=document.createElement('style');style.textContent=css;document.head.appendChild(style);
  }
  function mount() {
    addStyles();
    const fab=document.createElement('button');fab.id='beAiFab';fab.innerHTML='<span class="be-ai-spark">✦</span><span>L.E.X.</span>';fab.setAttribute('aria-label','Открыть L.E.X.');
    const panel=document.createElement('section');panel.id='beAiPanel';panel.setAttribute('aria-label','L.E.X.');
    panel.innerHTML=`<div class="be-ai-head"><div class="be-ai-logo">✦</div><div><strong>L.E.X.</strong><small>Твой помощник по Business English</small></div><button id="beAiClose" aria-label="Закрыть">✕</button></div>
      <div class="be-ai-status" id="beAiStatus"><i class="be-ai-dot"></i><span id="beAiStatusText">Резервный поиск готов · AI-модель не загружена</span><button id="beAiLoad">Загрузить локальный AI</button></div>
      <div class="be-ai-msgs" id="beAiMessages" aria-live="polite"></div>
      <div class="be-ai-quick"><button data-prompt="Найди вопросы по Banking">🏦 Banking</button><button data-prompt="Объясни важные термины из Global economy">🌍 Global economy</button><button data-action="practice">🎤 Тренировка</button><button data-prompt="Покажи мой прогресс подготовки">📊 Мой прогресс</button></div>
      <div><div class="be-ai-compose"><textarea id="beAiInput" rows="1" placeholder="Спроси о теме, термине или подготовке…"></textarea><button id="beAiSend" aria-label="Отправить">➤</button></div><div class="be-ai-footnote">Локальная модель скачивается один раз и хранится в кэше браузера. Чат и учебный прогресс остаются на этом устройстве.</div></div>`;
    document.body.append(fab,panel);
    fab.addEventListener('click',openPanel);panel.querySelector('#beAiClose').addEventListener('click',closePanel);
    panel.querySelector('#beAiLoad').addEventListener('click',loadModel);
    panel.querySelector('#beAiSend').addEventListener('click',send);
    panel.querySelector('#beAiInput').addEventListener('keydown',e=>{if(e.key==='Enter'&&!e.shiftKey){e.preventDefault();send();}});
    panel.querySelectorAll('[data-prompt]').forEach(b=>b.addEventListener('click',()=>{panel.querySelector('#beAiInput').value=b.dataset.prompt;send();}));
    panel.querySelector('[data-action="practice"]').addEventListener('click',startPractice);
    if(history.length) history.forEach(m=>drawMessage(m.role,m.content,m.results||[]));
    else drawMessage('assistant','Привет! Я помогу найти материалы курса, объяснить темы и подготовиться к устному экзамену. Можно начать с кнопок ниже или написать свой вопрос.');
  }
  function openPanel(){document.getElementById('beAiPanel').classList.add('open');setTimeout(()=>document.getElementById('beAiInput')?.focus(),80);}
  function closePanel(){document.getElementById('beAiPanel')?.classList.remove('open');}
  function setStatus(text,kind='') {const s=document.getElementById('beAiStatus');s.className='be-ai-status '+kind;document.getElementById('beAiStatusText').textContent=text;}
  function drawMessage(role,content,results=[]) {
    const box=document.getElementById('beAiMessages');if(!box)return;
    const div=document.createElement('div');div.className='be-ai-msg '+(role==='user'?'user':'assistant');
    const text=document.createElement('div');text.textContent=content;div.appendChild(text);
    if(results.length){const list=document.createElement('div');list.className='be-ai-results';results.forEach((r,i)=>{const card=document.createElement('div');card.className='be-ai-result';const title=document.createElement('b');title.textContent=(r.kind||'Материал')+' · '+(r.title||'');const desc=document.createElement('div');desc.textContent=String(r.body||'').slice(0,230);const btn=document.createElement('button');btn.textContent='Открыть раздел';btn.addEventListener('click',()=>openItem(r));card.append(title,desc,btn);list.appendChild(card);});div.appendChild(list);currentResults=results;}
    box.appendChild(div);box.scrollTop=box.scrollHeight;
  }
  function record(role,content,results=[]) {history.push({role,content,results:results.map(r=>({kind:r.kind,title:r.title,body:r.body,page:r.page,index:r.index,unit:r.unit})),at:Date.now()});history=history.slice(-30);saveHistory();drawMessage(role,content,results);}
  async function loadModel() {
    if(engine){setStatus('Локальный AI готов · '+engine.modelId,'ready');return;}
    if(enginePromise)return enginePromise;
    if(!('gpu' in navigator)){setStatus('WebGPU не поддерживается · доступен резервный поиск','error');return;}
    const button=document.getElementById('beAiLoad');button.disabled=true;button.textContent='Загрузка…';
    setStatus('Проверка устройства и загрузка движка…');
    enginePromise=(async()=>{
      try {
        const webllm=await import(MODEL_URL);
        const deviceMemory=Number(navigator.deviceMemory||4);
        const selected=deviceMemory<=4?MODEL_SMALL:MODEL_MAIN;
        const modelName=selected;
        engine=await webllm.CreateMLCEngine(modelName,{
          initProgressCallback:(p)=>{const pct=Number.isFinite(p.progress)?Math.round(p.progress*100):0;setStatus((p.text||'Подготовка модели…')+(pct?' · '+pct+'%':''));}
        });
        mode='local';setStatus('Локальный AI активен · '+modelName,'ready');button.textContent='AI загружен';button.disabled=false;
        record('assistant','Модель успешно загружена. Теперь можно задавать свободные вопросы, тренировать ответы и просить объяснения. Первый запуск может занять время; файлы модели кэшируются браузером.');
      } catch(err) {
        engine=null;mode='fallback';const msg=String(err?.message||err).slice(0,180);
        setStatus('Не удалось запустить AI · резервный поиск работает','error');button.disabled=false;button.textContent='Повторить загрузку';
        record('assistant','Не удалось запустить локальную модель на этом устройстве. Это может быть связано с WebGPU, памятью, браузером или загрузкой файлов модели. Резервный поиск по материалам BE PREP продолжает работать. Подробность: '+msg);
      } finally {enginePromise=null;}
    })();return enginePromise;
  }
  function courseContext(query) {
    const results=searchCourse(query,8);
    return results.map((r,i)=>`[${i+1}] ${r.kind}${r.unit?' / '+r.unit:''}: ${r.title}\n${r.body}`).join('\n\n');
  }
  async function askLocal(text) {
    const context=courseContext(text);
    const system=`You are L.E.X., a patient bilingual Business English exam tutor for a second-year university student. Answer in the language of the user's message unless they ask otherwise. Prioritize the supplied BE PREP course material. If relevant material is supplied, use it accurately and distinguish course facts from your own general explanation. Do not invent exam-list content or claim a result is in the course when it is not. Explain clearly and concisely, give English examples when useful, correct grammar gently, and encourage the student to answer in English. For exam practice, ask one question at a time and wait for the student's response. The user's local progress: ${getProgressContext()}.\n\nRelevant course excerpts (may be empty):\n${context||'No directly matching course excerpt found. Say so and then offer a general explanation clearly labelled as general knowledge.'}`;
    const prior=history.filter(m=>m.role==='user'||m.role==='assistant').slice(-9);if(prior.length&&prior[prior.length-1].role==='user'&&prior[prior.length-1].content===text)prior.pop();const msgs=[{role:'system',content:system},...prior.slice(-8).map(m=>({role:m.role,content:m.content})),{role:'user',content:text}];
    const result=await engine.chat.completions.create({messages:msgs,temperature:0.35,max_tokens:420});
    return result.choices?.[0]?.message?.content?.trim()||'Не удалось получить ответ. Попробуй ещё раз.';
  }
  async function send() {
    if(busy)return;const input=document.getElementById('beAiInput'),text=input.value.trim();if(!text)return;input.value='';busy=true;document.getElementById('beAiSend').disabled=true;record('user',text);
    const wait=document.createElement('div');wait.id='beAiTyping';wait.className='be-ai-msg assistant';wait.textContent=engine?'AI формирует ответ…':'Ищу в материалах курса…';document.getElementById('beAiMessages').appendChild(wait);
    try {
      if(engine){const answer=await askLocal(text);wait.remove();record('assistant',answer);}
      else {const out=fallbackAnswer(text);wait.remove();record('assistant',out.text,out.results||[]);}
    } catch(err) {wait.remove();record('assistant','Возникла ошибка при ответе. Переключаюсь на резервный поиск по материалам BE PREP.');engine=null;mode='fallback';setStatus('AI временно недоступен · резервный режим активен','error');const out=fallbackAnswer(text);record('assistant',out.text,out.results||[]);}
    finally {busy=false;document.getElementById('beAiSend').disabled=false;input.focus();}
  }
  function startPractice() {
    const q=(D.questions||[])[Math.floor(Math.random()*(D.questions||[]).length)];if(!q)return;
    openPanel();const prompt='Проведи тренировку по этому экзаменационному вопросу. Сначала задай вопрос на английском, не показывай образец ответа, дождись моего ответа и затем проверь его: '+q.question;
    document.getElementById('beAiInput').value=prompt;send();
  }
  window.BEPREPAI={open:openPanel,close:closePanel,loadModel,search:(q)=>searchCourse(q,10),get mode(){return mode;}};
  if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',mount);else mount();
})();
