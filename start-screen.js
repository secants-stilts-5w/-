'use strict';
// Gate the existing game in-place so browser saves keep the same origin and URL.
window.restaurantStartPending=true;
document.documentElement.classList.add('start-pending');
window.RestaurantStart=(()=>{
 const callbacks=[],cache=new Map();
 let ready=false,entered=false,root;
 const background='assets/art/start/dynamic-v3.png';
 function hasSavedProgress(){try{const state=JSON.parse(localStorage.getItem('friends-restaurant-v1'));return !!(state&&Array.isArray(state.guests)&&(state.served>0||state.money>0||state.story?.intro))}catch{return false}}
 const resume=hasSavedProgress();
 function preloadImage(src){
  if(cache.has(src))return cache.get(src);
  const promise=new Promise((resolve,reject)=>{const image=new Image();image.onload=()=>{if(image.decode)image.decode().then(()=>resolve(src),()=>resolve(src));else resolve(src)};image.onerror=()=>reject(new Error(src));image.src=src});
  cache.set(src,promise);promise.catch(()=>cache.delete(src));return promise;
 }
 function criticalImages(){
  const files=[background,'assets/food/cappuccino-4.png','art-direction/hall-background-states-v2.png','art-direction/table-states-preview.png',
   'assets/characters/emily-idle-standing.png','assets/characters/emily-walk-front-guest-2.png','assets/characters/emily-walk-back-guest-2.png','assets/characters/emily-walk-side-guest-3.png',
   'assets/characters/franklin-idle-headmatched.png','assets/characters/franklin-walk-front-guest-2.png','assets/characters/franklin-walk-back-guest-2.png','assets/characters/franklin-walk-side-headmatched-3.png'];
  if(typeof recipes!=='undefined')recipes.forEach(r=>{if(r.tier===0)for(let n=1;n<=r.stageCount;n++)files.push('assets/food/'+r.slug+'-'+n+'.png')});
  if(typeof intro!=='undefined')intro.forEach(([who,text,emotion])=>{const value=typeof dialogueEmotion==='function'?dialogueEmotion(text,emotion):'calm',index=['calm','happy','thoughtful','surprised','worried'].indexOf(value);files.push('assets/characters/dialogue/'+who+'-'+(Math.max(0,index)+1)+'.png')});
  return [...new Set(files)];
 }
 async function prepare(){
  ready=false;
  const button=document.getElementById('restaurant-start-button'),loader=document.getElementById('restaurant-start-loading'),error=document.getElementById('restaurant-start-error');
  button.hidden=true;loader.hidden=false;error.textContent='';
  const results=await Promise.allSettled(criticalImages().map(preloadImage));
  loader.hidden=true;
  if(results.some(r=>r.status==='rejected')){error.textContent='Не вдалося завантажити частину зображень. Спробуймо ще раз.';button.textContent='Спробувати ще';button.onclick=prepare}
  else{ready=true;button.textContent=resume?'Продовжити':'Почати';button.onclick=enter}
  button.hidden=false;button.focus();
 }
 function enter(){
  if(!ready||entered)return;entered=true;window.restaurantStartPending=false;
  document.documentElement.classList.remove('start-pending');
  document.querySelector('.game-shell')?.removeAttribute('inert');document.getElementById('layer')?.removeAttribute('inert');
  root.remove();
  if(typeof RestaurantAudio!=='undefined')RestaurantAudio.unlock();
  if(typeof render==='function')render();
  const pending=callbacks.splice(0);pending.forEach(fn=>fn());
  if(!document.querySelector('.story-overlay'))document.getElementById('game-cook')?.focus();
  const later=()=>{preloadImage('assets/art/kitchen/background.png').catch(()=>{});if(typeof recipes!=='undefined')recipes.forEach(r=>preloadImage('assets/food/'+r.slug+'-'+r.stageCount+'.png').catch(()=>{}))};
  if(window.requestIdleCallback)window.requestIdleCallback(later,{timeout:2500});else setTimeout(later,0);
 }
 function mount(){
  root=document.createElement('div');root.id='restaurant-start';root.setAttribute('role','dialog');root.setAttribute('aria-modal','true');root.setAttribute('aria-label','Вітаємо в нашому ресторані');
  root.innerHTML='<div class="start-scene"><img class="start-background" src="'+background+'" alt="Майкл, Франклін та Емілі запрошують до ресторану"><div class="start-controls"><div class="start-loading" id="restaurant-start-loading" role="status" aria-live="polite"><span class="cup-wrap"><img src="assets/food/cappuccino-4.png" alt=""><svg class="steam" viewBox="0 0 32 40" aria-hidden="true"><path d="M8 36c-9-10 8-13 0-23M23 33c-8-9 8-14 0-26"/></svg></span><span>Готуємо ресторан…</span></div><button class="start-button" id="restaurant-start-button" hidden>Почати</button><p class="start-error" id="restaurant-start-error" role="alert"></p></div></div>';
  document.body.appendChild(root);document.querySelector('.game-shell')?.setAttribute('inert','');document.getElementById('layer')?.setAttribute('inert','');
  root.onkeydown=event=>{if(event.key==='Tab'){event.preventDefault();const button=document.getElementById('restaurant-start-button');if(!button.hidden)button.focus()}};
  prepare();
 }
 if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',mount,{once:true});else mount();
 return {defer(fn){if(window.restaurantStartPending)callbacks.push(fn);else fn()},criticalImages};
})();
