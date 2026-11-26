"use strict";
// Approved local music/ambience recordings and synthesized gameplay effects.
const RestaurantAudio=(()=>{
 const key='friends-restaurant-audio-v1',defaults={music:25,ambience:30,effects:55};
 let levels={...defaults},context,buses={};
 const samples={click:"assets/audio/ui-click.wav?v=2",merge:"assets/audio/ui-merge.wav?v=2",ready:"assets/audio/dish-ready.wav?v=2",door:"assets/audio/door-chime.wav"},pools={},activeSamples=new Set();
 let suppressClickUntil=0,hasAudioGesture=false,pendingDoor=s.guests.some(g=>g.arrivedAt&&Date.now()-g.arrivedAt<1800);
 const tracks={music:{src:"assets/audio/gymnopedie-no-1.mp3",gain:.65},ambience:{src:"assets/audio/restaurant-ambience.m4a",gain:1}};
 try{const saved=JSON.parse(localStorage.getItem(key));for(const k of Object.keys(defaults))if(saved&&Number.isFinite(saved[k]))levels[k]=Math.max(0,Math.min(100,saved[k]))}catch{}
 function tone(bus,hz,when,duration,volume=.1,type='sine'){
  if(!context||context.state!=='running'||document.hidden)return;
  const oscillator=context.createOscillator(),gain=context.createGain();
  oscillator.type=type;oscillator.frequency.setValueAtTime(hz,when);
  gain.gain.setValueAtTime(0,when);gain.gain.linearRampToValueAtTime(volume,when+.015);
  gain.gain.exponentialRampToValueAtTime(.0001,when+duration);
  oscillator.connect(gain);gain.connect(buses[bus]);oscillator.start(when);oscillator.stop(when+duration+.03);
  oscillator.onended=()=>{oscillator.disconnect();gain.disconnect()};
 }
 function playTrack(channel){
  const track=tracks[channel];
  if(document.hidden||!levels[channel]){if(track.audio)track.audio.pause();return}
  if(!track.audio&&window.Audio){track.audio=new window.Audio(track.src);track.audio.loop=true;track.audio.preload='none'}
  if(track.audio){track.audio.volume=levels[channel]/100*track.gain;if(track.audio.paused){const promise=track.audio.play();if(promise)promise.catch(()=>{})}}
 }
 async function unlock(){
  if(window.restaurantStartPending||document.hidden)return;
  hasAudioGesture=true;
  if(pendingDoor){pendingDoor=false;effect('door')}
  playTrack('music');playTrack('ambience');
  try{
   if(!context){const Audio=window.AudioContext||window.webkitAudioContext;if(!Audio)return;
    context=new Audio();for(const k of Object.keys(defaults)){buses[k]=context.createGain();buses[k].gain.value=levels[k]/100;buses[k].connect(context.destination)}

   }
   if(context.state==='suspended')await context.resume();
  }catch{/* The game remains usable when audio is unavailable. */}
 }
 function set(channel,value){if(!(channel in levels))return;levels[channel]=Math.max(0,Math.min(100,Number(value)||0));try{localStorage.setItem(key,JSON.stringify(levels))}catch{}if(context)buses[channel].gain.setTargetAtTime(levels[channel]/100,context.currentTime,.035);if(tracks[channel])playTrack(channel);if(channel==='effects')activeSamples.forEach(voice=>{voice.volume=levels.effects/100;if(!levels.effects){voice.pause();activeSamples.delete(voice)}})}
 function sampleEffect(name){
  if(!window.Audio)return;
  const pool=pools[name]||(pools[name]=[]);
  let voice=pool.find(audio=>audio.paused||audio.ended);
  if(!voice&&pool.length<4){voice=new window.Audio(samples[name]);voice.preload='auto';pool.push(voice)}
  if(!voice){voice=pool.shift();voice.pause();pool.push(voice)}
  voice.currentTime=0;voice.volume=levels.effects/100;activeSamples.add(voice);
  voice.onended=()=>activeSamples.delete(voice);
  const promise=voice.play();if(promise)promise.catch(()=>activeSamples.delete(voice));
 }
 function effect(name){
  if(window.restaurantStartPending||!levels.effects||document.hidden)return;
  if(name==='door'&&!hasAudioGesture){pendingDoor=true;return}
  if(name==='click'&&Date.now()<suppressClickUntil)return;
  if(name==='merge'||name==='ready')suppressClickUntil=Date.now()+60;
  if(samples[name]){sampleEffect(name);return}
  if(!context||context.state!=='running')return;
  const t=context.currentTime,notes={coins:[1318.51,1567.98],star:[523.25,659.25,783.99,1046.5]}[name]||[];
  notes.forEach((hz,i)=>tone('effects',hz,t+i*.085,.24,.24));
 }
 document.addEventListener('pointerdown',unlock,{passive:true});document.addEventListener('keydown',unlock);
 document.addEventListener('click',event=>{if(event.target.closest&&event.target.closest('button:not(:disabled)'))effect('click')});
 document.addEventListener('visibilitychange',()=>{if(document.hidden){activeSamples.forEach(voice=>voice.pause());activeSamples.clear();Object.values(tracks).forEach(track=>{if(track.audio)track.audio.pause()});if(context)context.suspend().catch(()=>{})}else if(context||Object.values(tracks).some(track=>track.audio))unlock()});
 return {levels,set,effect,unlock};
})();
function audioSettingsHTML(){return `<div class="settings-section audio-settings"><b>Звук</b>${[['music','Музика'],['ambience','Атмосфера ресторану'],['effects','Ігрові ефекти']].map(([key,label])=>`<label class="audio-row" for="audio-${key}"><span>${label}</span><input id="audio-${key}" data-audio-channel="${key}" type="range" min="0" max="100" step="1" value="${RestaurantAudio.levels[key]}"><output id="audio-value-${key}" for="audio-${key}">${RestaurantAudio.levels[key]}%</output></label>`).join('')}<small>0% — вимкнено. Налаштування зберігаються автоматично.</small><small class="audio-credit">Музика: «Gymnopedie No. 1» — Erik Satie, виконання <a href="https://incompetech.com/music/royalty-free/index.html?isrc=USUAN1100787" target="_blank" rel="noopener noreferrer">Kevin MacLeod</a> · <a href="https://creativecommons.org/licenses/by/3.0/" target="_blank" rel="noopener noreferrer">CC BY 3.0</a>.</small></div>`}
function bindAudioSettings(){document.querySelectorAll('[data-audio-channel]').forEach(input=>input.oninput=()=>{const key=input.dataset.audioChannel;RestaurantAudio.set(key,input.value);$('audio-value-'+key).textContent=RestaurantAudio.levels[key]+'%';RestaurantAudio.unlock()})}
const audioMerge=playMergeFeedback;playMergeFeedback=function(...args){audioMerge(...args);RestaurantAudio.effect('merge')};
const audioServe=autoServe;autoServe=function(...args){const result=audioServe(...args);if(result)RestaurantAudio.effect('ready');return result};
const audioDelivery=finishSharedDelivery;finishSharedDelivery=function(id){const payable=s.guests[id]&&s.guests[id].status==='delivery';audioDelivery(id);if(payable)RestaurantAudio.effect('coins')};
const audioCelebrate=celebrate;celebrate=function(...args){RestaurantAudio.effect('star');return audioCelebrate(...args)};
let audioArrivals=s.guests.map(g=>g.arrivedAt);
const audioRender=render;render=function(...args){const result=audioRender(...args);s.guests.forEach((g,i)=>{if(g.arrivedAt&&g.arrivedAt!==audioArrivals[i])RestaurantAudio.effect('door');audioArrivals[i]=g.arrivedAt});return result};
