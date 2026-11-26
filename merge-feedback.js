"use strict";
function playMergeFeedback(place,index){
 const cell=document.querySelector(place==='shelf'?`[data-shelf="${index}"]`:`[data-shared-cell="${index}"]`);
 if(!cell)return;
 const localWidth=cell.clientWidth||cell.offsetWidth||86;
 const localHeight=cell.clientHeight||cell.offsetHeight||86;
 const reduced=window.matchMedia&&window.matchMedia('(prefers-reduced-motion: reduce)').matches;
 const image=cell.querySelector('.food-sprite');
 if(image&&!reduced){image.classList.add('merge-item-pulse');image.onanimationend=()=>image.classList.remove('merge-item-pulse')}
 const effect=document.createElement('div');effect.className='merge-feedback'+(reduced?' reduced':'');effect.setAttribute('aria-hidden','true');
 effect.innerHTML='<span class="merge-glow"></span>'+(reduced?'':[[.33,-.36],[-.32,-.24],[.37,.24],[-.26,.34]].map(([x,y],i)=>`<span class="merge-star" style="--spark-x:${x*localWidth}px;--spark-y:${y*localHeight}px;--spark-delay:${i*18}ms"></span>`).join(''));
 cell.appendChild(effect);setTimeout(()=>effect.remove(),550);
}
let lastCookingNotice='';
function showCookingToast(text){const old=document.getElementById('cooking-toast');if(old)old.remove();const toast=document.createElement('div');toast.id='cooking-toast';toast.setAttribute('role','status');toast.setAttribute('aria-live','polite');toast.textContent=text;document.body.appendChild(toast);setTimeout(()=>toast.remove(),2600)}
const feedbackDraw=draw;draw=function(){feedbackDraw();const text=notice.trim();if(current===-1&&text&&text!==lastCookingNotice)showCookingToast(text);lastCookingNotice=text};
