'use strict';
const MANUAL_KEY='friends-restaurant-manual-v1';
function readManualSave(){try{const value=JSON.parse(localStorage.getItem(MANUAL_KEY));if(!value||value.version!==1||!validRestaurantSave(value.state))return null;return value}catch{return null}}
function validSharedSave(shared){if(!shared)return true;const validItem=it=>it===null||it&&Number.isInteger(it.r)&&it.r>=0&&it.r<recipes.length&&Number.isInteger(it.n)&&it.n>=0&&it.n<recipes[it.r].stageCount;return shared.version===1&&Array.isArray(shared.board)&&shared.board.length===25&&shared.board.every(validItem)&&Array.isArray(shared.shelf)&&shared.shelf.length===3&&shared.shelf.every(validItem)&&Array.isArray(shared.backlog)&&shared.backlog.every(validItem)&&Number.isInteger(shared.nextOrder)&&shared.nextOrder>0&&shared.misses&&typeof shared.misses==='object'}
function validRestaurantSave(value){return !!(validSharedSave(value&&value.shared)&&value&&validProgressionSave(value)&&Number.isFinite(value.money)&&Number.isFinite(value.served)&&value.tools&&value.story&&Array.isArray(value.prices)&&value.prices.length>=4&&value.prices.length<=recipes.length&&value.prices.every(Number.isFinite)&&Array.isArray(value.guests)&&value.guests.length===5&&value.guests.every(g=>typeof g.name==='string'&&Number.isInteger(g.recipe)&&g.recipe>=0&&g.recipe<recipes.length&&(!g.board||(Array.isArray(g.board)&&g.board.length===25&&g.board.every(n=>n===null||Number.isInteger(n)&&n>=0&&n<recipes[g.recipe].stageCount))))) }
function saveMoment(timestamp){if(!timestamp)return 'Ще не збережено';return new Date(timestamp).toLocaleString('uk-UA',{day:'2-digit',month:'2-digit',year:'numeric',hour:'2-digit',minute:'2-digit'})}
function writeManualSave(){try{const snapshot={version:1,savedAt:Date.now(),state:JSON.parse(JSON.stringify(s))};localStorage.setItem(MANUAL_KEY,JSON.stringify(snapshot));if(!readManualSave())throw Error('verification');if(location.protocol==='https:'||location.protocol==='http:'){document.cookie=`restaurant_save=1; Max-Age=31536000; Path=/; SameSite=Lax${location.protocol==='https:'?'; Secure':''}`}return true}catch{return false}}
function startFreshState(){return {progression:{version:2,stars:0,stageStartServed:0},dishServed:{},money:0,served:0,tools:{},newServed:{},prices:recipes.map(r=>r.price),images:{},story:{},skipDialogs:s.skipDialogs||false,arrivalsVersion:1,guests:['Анна','Олівер','Софія','Лукас','Емма'].map((name,i)=>({name,face:['👩🏻','👨🏽','👩🏾','👨🏻','👩🏼'][i],recipe:i%2,status:i===0?'waiting':'absent',board:null}))}}
function replaceRestaurantState(state){try{if(!validRestaurantSave(state))throw Error('invalid state');localStorage.setItem(KEY,JSON.stringify(migrateRestaurantProgress(migrateRecipePrices(state),true)));location.reload();return true}catch{settingsMessage('Не вдалося завантажити гру. Перевір доступ до сховища браузера.');return false}}
function settingsMessage(text){const el=$('settings-message');if(el)el.textContent=text}
let closeSettingsConfirmation=null;
function settingsConfirm(kind){
 const manual=readManualSave();
 if(kind==='load'&&!manual){settingsMessage('Спочатку створіть ручне збереження.');return}
 if(closeSettingsConfirmation)return;
 const previous=document.activeElement,base=$('layer'),overlay=document.createElement('div');
 overlay.id='settings-confirm-overlay';overlay.className='settings-confirm-overlay';
 overlay.setAttribute('role','dialog');overlay.setAttribute('aria-modal','true');overlay.setAttribute('aria-labelledby','settings-confirm-title');
 overlay.innerHTML='<section class="settings-confirm-panel"><h2 id="settings-confirm-title">'+(kind==='new'?'Почати нову гру?':'Завантажити збереження?')+'</h2><p>'+(kind==='new'?'Ресторан почнеться з першого гостя. Ручне збереження залишиться доступним.':'Поточний прогрес буде замінено збереженням від '+saveMoment(manual.savedAt)+'.')+'</p><div class="settings-confirm-actions"><button id="settings-cancel">Ні, залишитися</button><button id="settings-proceed" class="'+(kind==='new'?'destructive':'positive')+'">'+(kind==='new'?'Так, почати заново':'Так, завантажити')+'</button></div></section>';
 base.setAttribute('inert','');document.body.appendChild(overlay);
 closeSettingsConfirmation=()=>{overlay.remove();base.removeAttribute('inert');closeSettingsConfirmation=null;if(previous?.isConnected)previous.focus()};
 $('settings-cancel').onclick=closeSettingsConfirmation;
 $('settings-proceed').onclick=()=>{if(replaceRestaurantState(kind==='new'?startFreshState():manual.state))closeSettingsConfirmation()};
 overlay.onkeydown=e=>{if(e.key==='Escape'){e.preventDefault();e.stopPropagation();closeSettingsConfirmation()}if(e.key==='Tab'){const first=$('settings-cancel'),last=$('settings-proceed');if(e.shiftKey&&document.activeElement===first){e.preventDefault();last.focus()}else if(!e.shiftKey&&document.activeElement===last){e.preventDefault();first.focus()}}};
 fitSettingsConfirmation();$('settings-cancel').focus();
}
function fitSettingsConfirmation(){
 const overlay=document.getElementById('settings-confirm-overlay');if(!overlay)return;
 const panel=overlay.querySelector('.settings-confirm-panel'),v=window.visualViewport,w=v?v.width:window.innerWidth,h=v?v.height:window.innerHeight;
 const scale=Math.min(1,(w-24)/panel.offsetWidth,(h-24)/Math.max(panel.offsetHeight,panel.scrollHeight));
 panel.style.transform='translate(-50%,-50%) scale('+Math.max(.1,scale)+')';
}
function openSettings(){
 if(busy||talking||$('layer').innerHTML)return;
 const manual=readManualSave();
 $('layer').innerHTML='<div class="overlay"><section class="modal settings-modal" role="dialog" aria-modal="true" aria-labelledby="settings-title"><div class="settings-heading"><h2 id="settings-title">Налаштування</h2><button class="settings-close" id="settings-close" aria-label="Закрити налаштування">✕</button></div><div class="settings-columns"><div class="settings-column">'+(typeof audioSettingsHTML==='function'?audioSettingsHTML():'')+'<section class="settings-section dialogue-settings"><h3>Діалоги</h3><p>Розмови персонажів під час гри.</p><button id="settings-dialogues" class="settings-dialogue-toggle"></button></section></div><div class="settings-column"><section class="settings-section save-settings"><h3>Збереження гри</h3><p>Прогрес зберігається автоматично. Створи окреме збереження, щоб повернутися до цього моменту.</p><div class="manual-save-stamp"><span>Останнє ручне збереження</span><b id="manual-date">'+(manual?saveMoment(manual.savedAt):'Ще немає')+'</b></div><div class="settings-save-actions"><button id="settings-save">Зберегти гру</button><button id="settings-load" '+(manual?'':'disabled')+'>Завантажити</button></div><p id="settings-message" role="status" aria-live="polite"></p></section><section class="settings-section new-game-settings"><div><h3>Нова гра</h3><p>Почати спочатку. Ручне збереження залишиться.</p></div><button id="settings-new">Почати заново</button></section></div></div><footer class="settings-footnote">Збереження діють у цьому браузері на цьому пристрої.</footer></section></div>';
 const panel=$('layer').querySelector('.settings-modal');
 $('settings-close').onclick=()=>leaveGamePanel();
 $('settings-save').onclick=()=>{if(writeManualSave()){const saved=readManualSave();$('manual-date').textContent=saveMoment(saved.savedAt);$('settings-load').disabled=false;settingsMessage('Гру збережено. Можна повернутися до цього моменту.')}else settingsMessage('Не вдалося зберегти. Перевірте вільне місце у браузері.');requestGameFit()};
 $('settings-load').onclick=()=>settingsConfirm('load');$('settings-new').onclick=()=>settingsConfirm('new');
 function showDialogueSetting(){const b=$('settings-dialogues');b.textContent=s.skipDialogs?'Діалоги вимкнені':'Діалоги увімкнені';b.setAttribute('role','switch');b.setAttribute('aria-checked',String(!s.skipDialogs))}
 $('settings-dialogues').onclick=()=>{s.skipDialogs=!s.skipDialogs;save();updateDialogueToggle();showDialogueSetting()};showDialogueSetting();
 if(typeof bindAudioSettings==='function')bindAudioSettings();
 panel.onkeydown=e=>{if(e.key==='Escape'){e.preventDefault();leaveGamePanel()}if(e.key==='Tab'){const a=[...panel.querySelectorAll('button:not([disabled]),input,a[href]')],first=a[0],last=a.at(-1);if(e.shiftKey&&document.activeElement===first){e.preventDefault();last.focus()}else if(!e.shiftKey&&document.activeElement===last){e.preventDefault();first.focus()}}};
 syncPanelNavigation();requestGameFit();$('settings-close').focus();
}
window.addEventListener('resize',fitSettingsConfirmation);
if(window.visualViewport)window.visualViewport.addEventListener('resize',fitSettingsConfirmation);

const settingsButton=document.createElement('button');settingsButton.id='settings-button';settingsButton.textContent='⚙ Налаштування';settingsButton.onclick=openSettings;document.querySelector('nav').appendChild(settingsButton);

function validProgressionSave(value){const p=value.progression;if(value.dishServed&&(!Object.keys(value.dishServed).every(k=>Number.isInteger(Number(k))&&Number(k)>=0&&Number(k)<recipes.length)||!Object.values(value.dishServed).every(n=>Number.isInteger(n)&&n>=0)))return false;return !p||[1,2].includes(p.version)&&Number.isInteger(p.stars)&&p.stars>=0&&p.stars<=3&&Number.isInteger(p.stageStartServed)&&p.stageStartServed>=0&&p.stageStartServed<=value.served}
