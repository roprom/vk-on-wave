'use strict';
const $=id=>document.getElementById(id);
const svg=(body,viewBox='0 0 24 24')=>'<svg viewBox="'+viewBox+'" aria-hidden="true">'+body+'</svg>';
const I={
 wave:svg('<path d="M2 9c4-7 7-7 11 0s7 7 11 0M2 16c4-7 7-7 11 0s7 7 11 0"/>'),
 back:svg('<path d="m15 5-7 7 7 7"/>'),
 info:svg('<circle cx="12" cy="12" r="9"/><path d="M12 11v5M12 8h.01"/>'),
 stack:svg('<rect x="3" y="6" width="15" height="15" rx="3"/><path d="M7 3h12a2 2 0 0 1 2 2v12M9 10l5 3.5L9 17z"/>'),
 spark:svg('<path d="m12 2 2.2 7.8L22 12l-7.8 2.2L12 22l-2.2-7.8L2 12l7.8-2.2L12 2zM19 3v4m-2-2h4"/>'),
 clip:svg('<rect x="3" y="4" width="18" height="16" rx="5"/><path d="m10 8 6 4-6 4z"/>'),
 send:svg('<path d="m3 4 18 8-18 8 4-8-4-8zM7 12h14"/>'),
 chevron:svg('<path d="m6 9 6 6 6-6"/>'),
 chat:svg('<path d="M20 11.5a8 8 0 0 1-8 8c-1.6 0-3-.4-4.1-1L3 20l1.5-4A8 8 0 1 1 20 11.5z"/><path d="M8 11h8M8 14h5"/>'),
 reply:svg('<path d="M8 8 3 13l5 5M3 13h12a5 5 0 0 0 0-10"/>'),
 play:svg('<path d="m8 5 12 7-12 7z"/>'),
 pause:svg('<path d="M7 5h4v14H7zM14 5h4v14h-4z"/>'),
 up:svg('<path d="m5 15 7-7 7 7"/>'),
 down:svg('<path d="m5 9 7 7 7-7"/>'),
 close:svg('<path d="M6 6l12 12M18 6 6 18"/>'),
 shield:svg('<path d="M12 3 4 6v7c0 3 3.5 6 8 8 4.5-2 8-5 8-8V6zM9 12l2 2 4-4"/>'),
 check:svg('<path d="m5 12 5 5L19 7"/>')
};
const iconMap={'group-back':'back','chat-info':'info','widget-icon':'wave','stack-icon':'stack','spark-icon':'spark','compose-clip':'clip','send-icon':'send','clip-back':'back','chevron-icon':'chevron','play-state':'play','reply-icon':'reply','share-icon':'send','end-icon':'wave','prev':'up','next':'down','nav-chat-icon':'chat','nav-clips-icon':'clip'};
Object.entries(iconMap).forEach(([id,k])=>$(id).innerHTML=I[k]);
const clips=[
{id:1,title:'Когда сказал «я быстро»',sub:'Небольшие истории · #работа',author:'Макс',initial:'М',color:'m',reactions:3,post:'Это ты вчера 😂'},
{id:2,title:'Понедельник. Нужен кофе',sub:'Небольшие истории · #жиза',author:'Аня',initial:'А',color:'a',reactions:2,post:'Ровно моё состояние'},
{id:3,title:'Первая тренировка',sub:'Небольшие истории · #спорт',author:'Кирилл',initial:'К',color:'k',reactions:4,post:'Все так начинали'},
{id:4,title:'Пропустил один вечер в чате',sub:'Небольшие истории · #друзья',author:'Маша',initial:'М',color:'m',reactions:1,post:'У нас также'},
{id:5,title:'Друг уже выходит',sub:'Небольшие истории · #юмор',author:'Аня',initial:'А',color:'a',reactions:2,post:'Это про нас'},
{id:6,title:'Три часа сна',sub:'Небольшие истории · #жиза',author:'Кирилл',initial:'К',color:'k',reactions:3,post:'Понимаю'}
];
const groups={
 kolhoz:{name:'Колхоз',emoji:'🌾',members:5,shared:[1,2,3],rec:[4,5,6],topics:'друзья · юмор · повседневность',messages:[],seen:new Set(),joined:false},
 friends:{name:'Выходные',emoji:'☕',members:4,shared:[5,6],rec:[3,2,4],topics:'спорт · кофе · юмор',messages:[],seen:new Set(),joined:false}
};
let group='kolhoz',screen='chat',tab='friends',mode='shared',index=0,ended=false,toastTimer,openedSheet='',openedPlaying=false,reacted=new Set(),lastWheel=0,swipeStart=null,watchToken=0;
const g=()=>groups[group];
const c=id=>clips.find(x=>x.id===id);
const list=()=>tab==='friends'?(mode==='shared'?g().shared:g().rec):({foryou:[6,5,4,3,2,1],shops:[5,2],trends:[4,1,6],following:[2,3,5]}[tab]||[1,2,3]);
const cur=()=>c(list()[index]);
const key=()=>group+':'+cur()?.id;
const escapeHtml=s=>String(s).replace(/[&<>"']/g,x=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[x]));
function number(n,forms){let m=n%100,k=n%10;return n+' '+forms[m>=11&&m<=14?2:k===1?0:k>=2&&k<=4?1:2]}
function unread(){return g().shared.filter(id=>!g().seen.has(id)).length}
function avatar(item){return '<span class="av '+item.color+'">'+item.initial+'</span>'}
function toast(text){$('toast').textContent=text;$('toast').classList.remove('hidden');clearTimeout(toastTimer);toastTimer=setTimeout(()=>$('toast').classList.add('hidden'),2000)}
function chatMessage(m){if(m.kind==='clip'){const v=c(m.id);return '<div class="msg me"><div class="bubble attachment"><div class="attach-top">Вы · клип в беседе</div><button class="attach-media" data-id="'+v.id+'" aria-label="Смотреть клип: '+escapeHtml(v.title)+'"><img src="assets/clip'+v.id+'.jpg" alt=""><span class="playcircle">'+I.play+'</span></button><div class="clipdata">'+escapeHtml(v.title)+'</div><div class="clipmeta">Только что · 0:04</div></div></div>'}
return '<div class="msg me"><div class="bubble">'+(m.clip?'<span class="name">Ответ на клип · '+escapeHtml(c(m.clip).title)+'</span>':'')+escapeHtml(m.text)+'<span class="time">Только что ✓</span></div></div>'}
function renderChat(scroll=false){$('chat-icon').textContent=g().emoji;$('chat-title').textContent=g().name;$('chat-members').textContent=number(g().members,['участник','участника','участников']);$('widget-count').textContent=unread()?number(unread(),['новый клип','новых клипа','новых клипов']):'Все просмотрены';
const first=c(g().shared[0]);const intro='<div class="date-divider">Сегодня</div><div class="msg">'+avatar(first)+'<div class="bubble"><span class="name">'+first.author+'</span>Ребята, это буквально мы 😂<span class="time">18:41</span></div></div>';
const items=g().shared.slice(0,group==='kolhoz'?3:2).map((id,j)=>{let v=c(id);return '<div class="msg">'+avatar(v)+'<div class="bubble attachment"><div class="attach-top"><b>'+v.author+'</b> · клип</div><button class="attach-media" data-id="'+id+'" aria-label="Смотреть клип: '+escapeHtml(v.title)+'"><img src="assets/clip'+id+'.jpg" alt=""><span class="playcircle">'+I.play+'</span></button><div class="clipdata">'+escapeHtml(v.title)+'</div><div class="clipmeta">0:04 · '+(g().seen.has(id)?'просмотрено':'новое')+'</div><span class="reaction-chip">😂 '+(v.reactions+(reacted.has(group+':'+id)?1:0))+'</span></div></div>'+(j===0?'<div class="msg me"><div class="bubble">Ахахах, жизненно!<span class="time">18:43 ✓</span></div></div>':'')}).join('');
$('chatlog').innerHTML=intro+items+g().messages.map(chatMessage).join('');$('chatlog').querySelectorAll('[data-id]').forEach(b=>b.onclick=()=>openFeed('shared',g().shared.indexOf(+b.dataset.id)));if(scroll)$('chatlog').scrollTop=$('chatlog').scrollHeight;else $('chatlog').scrollTop=0;}
function setScreen(s){screen=s;$('chat').classList.toggle('hidden',s!=='chat');$('clips').classList.toggle('hidden',s!=='clips');$('nav-chat').classList.toggle('active',s==='chat');$('nav-clips').classList.toggle('active',s==='clips');$('guide-chat').classList.toggle('active',s==='chat');$('guide-shared').classList.toggle('active',s==='clips'&&mode==='shared');$('guide-blend').classList.toggle('active',s==='clips'&&mode==='blend');if(s==='chat'){$('video').pause();watchToken++;renderChat();}}
function goChat(scroll=false){closeSheet(false);setScreen('chat');if(scroll)renderChat(true)}
function updateContext(){$('feed-avatar').textContent=g().emoji;$('feed-group').textContent=g().name;$('feed-count').textContent=mode==='shared'?unread()+' непросмотренных':'Подборка для '+(g().members)+' участников';$('feedbar').classList.toggle('hidden',tab!=='friends');$('mode-shared').classList.toggle('selected',mode==='shared');$('mode-blend').classList.toggle('selected',mode==='blend');$('tabs').querySelectorAll('button').forEach(b=>b.classList.toggle('selected',b.dataset.tab===tab));}
function openFeed(m='shared',i=null){tab='friends';mode=m;ended=false;setScreen('clips');if(m==='blend'&&!g().joined){mode='shared';index=Math.max(0,g().shared.findIndex(id=>!g().seen.has(id)));renderClip();showConsent();return}
index=i===null?(m==='shared'?Math.max(0,g().shared.findIndex(id=>!g().seen.has(id))):0):Math.max(0,i);renderClip();}
function renderClip(){watchToken++;const arr=list();index=Math.max(0,Math.min(index,arr.length-1));updateContext();$('endstate').classList.add('hidden');$('video').classList.remove('hidden');$('viewer').querySelectorAll('.actions,.vid-info,.shade,.video-area,.vid-top,.progress-track').forEach(el=>el.classList.remove('hidden'));const v=cur();if(!v)return;const video=$('video');video.poster='assets/clip'+v.id+'.jpg';video.src='assets/clip'+v.id+'.mp4';$('progress').style.width='0%';$('clip-count').textContent=(index+1)+' / '+arr.length;
const shared=tab==='friends'&&mode==='shared';$('sourcebadge').innerHTML=shared?I.stack+' Из беседы':tab==='friends'?I.spark+' Общая рекомендация':I.clip+' Демо-подборка';$('sender-av').textContent=shared?v.initial:'✦';$('sender-av').className='av '+v.color;$('sender').innerHTML=shared?'Прислал(а) <strong>'+v.author+'</strong> · '+g().name:tab==='friends'?'Подборка для «'+g().name+'»':'Короткие истории';$('clip-caption').textContent=v.title;$('clip-sub').textContent=shared?v.post:tab==='friends'?'По общим интересам · '+g().topics:v.sub;$('react-count').textContent=v.reactions+(reacted.has(key())?1:0);$('react').classList.toggle('active',reacted.has(key()));$('prev').disabled=index===0;$('next').disabled=false;$('next').setAttribute('aria-label',index===arr.length-1?'Завершить подборку':'Следующий клип');$('toggle-play').classList.remove('paused');$('play-state').innerHTML=I.pause;video.play().catch(()=>{$('toggle-play').classList.add('paused');$('play-state').innerHTML=I.play;});}
function endFeed(){ended=true;watchToken++;$('video').pause();$('viewer').querySelectorAll('.actions,.vid-info,.shade,.video-area,.vid-top,.progress-track,video').forEach(el=>el.classList.add('hidden'));$('endstate').classList.remove('hidden');$('endstate').querySelector('h2').textContent='Вы дошли до конца';$('endstate').querySelector('p').textContent=mode==='shared'&&tab==='friends'?'Все клипы в этой подборке пролистаны. Откройте новые вместе с друзьями.':'Вы просмотрели демонстрационную подборку. Вернитесь к клипам друзей или начните сначала.';$('end-blend').textContent=mode==='shared'?'Общая волна':'Клипы от друзей';$('next').disabled=true;$('prev').disabled=false;}
function next(n){if(openedSheet)return;if(ended){if(n<0){ended=false;renderClip()}return}let x=index+n;if(x<0)return;if(x>=list().length){endFeed();return}index=x;renderClip()}
function selectMode(m){if(m==='blend'&&!g().joined){showConsent();return}mode=m;index=m==='shared'?Math.max(0,g().shared.findIndex(id=>!g().seen.has(id))):0;ended=false;setScreen('clips');renderClip()}
function showSheet(kind,html){openedSheet=kind;openedPlaying=!$('video').paused;$('video').pause();$('sheet-content').innerHTML=html;$('sheet').classList.remove('hidden');const close=$('sheet').querySelector('[data-close]');if(close)close.onclick=()=>closeSheet(); }
function closeSheet(resume=true){if(!openedSheet)return;openedSheet='';$('sheet').classList.add('hidden');if(resume&&screen==='clips'&&openedPlaying&&!ended)$('video').play().catch(()=>{});}
const sheetHead=t=>'<div class="sheethead"><h3>'+t+'</h3><button data-close class="iconbtn" aria-label="Закрыть">'+I.close+'</button></div>';
function showConsent(){showSheet('consent',sheetHead('Общая волна')+'<p>Присоединяйтесь к общей подборке. Клипы будут подбираться по интересам тех участников беседы, которые дали согласие.</p><div class="consentnote">'+I.shield+'<span>Личные предпочтения не раскрываются друзьям. Присоединение добровольное — режим можно отключить в любой момент.</span></div><button id="join" class="full">Присоединиться к общей волне</button><button id="not-now" class="secondary">Не сейчас</button><small>Демо: персональные данные не используются.</small>');$('join').onclick=()=>{g().joined=true;closeSheet(false);tab='friends';selectMode('blend');toast('Вы подключились к подборке')};$('not-now').onclick=()=>closeSheet()}
function selectGroup(){showSheet('groups',sheetHead('Выберите беседу')+'<p>У каждой компании своя подборка.</p>'+Object.entries(groups).map(([id,v])=>'<button class="group-option" data-group="'+id+'"><div class="avatar">'+v.emoji+'</div><div><strong>'+v.name+'</strong><small>'+v.shared.length+' клипа · '+v.members+' участника</small></div>'+(id===group?I.check:'')+'</button>').join(''));$('sheet').querySelectorAll('[data-group]').forEach(b=>b.onclick=()=>{group=b.dataset.group;closeSheet(false);if(screen==='chat')renderChat();else openFeed(mode);});}
function sendClip(id,showToast=true){if(!g().shared.includes(id)){g().shared.push(id);g().messages.push({kind:'clip',id});if(showToast)toast('Клип отправлен в «'+g().name+'»');}else if(showToast)toast('Этот клип уже есть в беседе');updateContext();}
function reply(){const v=cur();if(!v)return;showSheet('reply',sheetHead('Ответить в «'+g().name+'»')+'<p>Клип: '+escapeHtml(v.title)+'</p><textarea id="reply-text" placeholder="Например: Ахахах, это про нас!"></textarea><button class="full" id="reply-send">Отправить ответ</button><button class="secondary" data-close-extra>Отмена</button>');$('reply-send').onclick=()=>{const text=$('reply-text').value.trim();if(!text){$('reply-text').focus();return}sendClip(v.id,false);g().messages.push({kind:'reply',clip:v.id,text});closeSheet();toast('Ответ отправлен в беседу');};$('sheet').querySelector('[data-close-extra]').onclick=()=>closeSheet()}
$('open-shared').onclick=()=>openFeed();$('open-blend').onclick=()=>openFeed('blend');$('guide-chat').onclick=()=>goChat();$('guide-shared').onclick=()=>openFeed();$('guide-blend').onclick=()=>openFeed('blend');$('clip-back').onclick=()=>goChat();$('nav-chat').onclick=()=>goChat(true);$('nav-clips').onclick=()=>openFeed();$('group-back').onclick=selectGroup;$('select-group').onclick=selectGroup;$('mode-shared').onclick=()=>selectMode('shared');$('mode-blend').onclick=()=>selectMode('blend');
$('tabs').querySelectorAll('[data-tab]').forEach(b=>b.onclick=()=>{tab=b.dataset.tab;mode='shared';index=0;ended=false;renderClip();});
$('react').onclick=()=>{const k=key();if(reacted.has(k))reacted.delete(k);else reacted.add(k);$('react').classList.toggle('active',reacted.has(k));$('react-count').textContent=cur().reactions+(reacted.has(k)?1:0);};$('reply').onclick=reply;$('share').onclick=()=>sendClip(cur().id);$('prev').onclick=()=>next(-1);$('next').onclick=()=>next(1);
$('toggle-play').onclick=()=>{const v=$('video');if(v.paused){v.play().catch(()=>{});$('toggle-play').classList.remove('paused');$('play-state').innerHTML=I.pause}else{v.pause();$('toggle-play').classList.add('paused');$('play-state').innerHTML=I.play;}};
$('video').addEventListener('timeupdate',()=>{const v=$('video');if(v.duration&&Number.isFinite(v.duration))$('progress').style.width=(100*v.currentTime/v.duration)+'%';if(screen==='clips'&&tab==='friends'&&mode==='shared'&&!ended&&v.currentTime>=1&&cur()&&!g().seen.has(cur().id)){g().seen.add(cur().id);updateContext()}});
$('viewer').addEventListener('wheel',e=>{if(Math.abs(e.deltaY)<15)return;e.preventDefault();if(Date.now()-lastWheel<400)return;lastWheel=Date.now();next(e.deltaY>0?1:-1)},{passive:false});
$('viewer').addEventListener('touchstart',e=>{swipeStart=e.touches[0].clientY;},{passive:true});$('viewer').addEventListener('touchend',e=>{if(swipeStart===null)return;const dy=swipeStart-e.changedTouches[0].clientY;swipeStart=null;if(Math.abs(dy)>45){e.preventDefault();next(dy>0?1:-1);}},{passive:false});
document.addEventListener('keydown',e=>{if(openedSheet&&e.key==='Escape'){closeSheet();return}if(screen!=='clips'||openedSheet||['INPUT','TEXTAREA'].includes(document.activeElement.tagName))return;if(e.key==='ArrowDown'||e.key==='PageDown'){e.preventDefault();next(1)}if(e.key==='ArrowUp'||e.key==='PageUp'){e.preventDefault();next(-1)}});
$('end-blend').onclick=()=>{tab='friends';selectMode(mode==='shared'?'blend':'shared')};$('end-chat').onclick=()=>goChat();$('end-review').onclick=()=>{ended=false;index=0;renderClip()};
$('chat-form').onsubmit=e=>{e.preventDefault();let t=$('chat-input').value.trim();if(!t)return;g().messages.push({kind:'text',text:t});$('chat-input').value='';renderChat(true)};
$('compose-clip').onclick=()=>openFeed('blend');
$('chat-info').onclick=()=>{showSheet('info',sheetHead('На одной волне')+'<p>Продуктовый концепт для VK Мессенджера: смотрите клипы из беседы или открывайте общие рекомендации по интересам компании.</p><div class="consentnote">'+I.shield+'<span>Участие в общей подборке: '+(g().joined?'подключено':'не подключено')+'. Данные вымышлены, реальные сообщения не отправляются.</span></div>'+(g().joined?'<button id="leave" class="secondary">Отключить общие рекомендации</button>':'<button id="leave" class="secondary">Закрыть</button>'));$('leave').onclick=()=>{if(g().joined){g().joined=false;toast('Общие рекомендации отключены')}closeSheet()}};
renderChat();
