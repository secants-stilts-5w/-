"use strict";
function calculateGameFit(width,height){
 const gap=12,usableW=Math.max(1,width-gap*2),usableH=Math.max(1,height-gap*2);
 const sceneScale=Math.min(width/1920,height/1080);
 const cookingScale=Math.min(1,usableW/820,usableH/800);
 return {sceneScale,cookingScale};
}
function fitGameWindows(){
 const viewport=window.visualViewport;
 const width=viewport?viewport.width:window.innerWidth;
 const height=viewport?viewport.height:window.innerHeight;
 const fit=calculateGameFit(width,height);
 document.documentElement.style.setProperty('--viewport-width',width+'px');
 document.documentElement.style.setProperty('--viewport-height',height+'px');
 document.documentElement.style.setProperty('--scene-fit',fit.sceneScale);
 document.querySelectorAll('#layer .modal').forEach(modal=>{
  const title=modal.querySelector('h2');
  if(title&&title.textContent.includes('Меню'))modal.classList.add('restaurant-menu');
  modal.style.removeProperty('transform');
  modal.style.removeProperty('zoom');
  modal.style.setProperty('--window-fit','1');
  // Measure the full panel, not the clipped scroll viewport.
  const naturalWidth=modal.offsetWidth;
  const naturalHeight=Math.max(modal.offsetHeight,modal.scrollHeight);
  const scale=Math.min(1,(width-24)/Math.max(1,naturalWidth),(height-24)/Math.max(1,naturalHeight));
  modal.style.setProperty('--window-fit',Math.max(.1,scale));
  modal.style.transform='translate(-50%, -50%) scale('+Math.max(.1,scale)+')';
 });
}
let fitPending=false;
function requestGameFit(){if(fitPending)return;fitPending=true;requestAnimationFrame(()=>{fitPending=false;fitGameWindows()})}
window.addEventListener('resize',requestGameFit);
window.addEventListener('load',requestGameFit);
if(document.fonts&&document.fonts.ready)document.fonts.ready.then(requestGameFit);
window.addEventListener('orientationchange',requestGameFit);
document.addEventListener('fullscreenchange',requestGameFit);
if(window.visualViewport){window.visualViewport.addEventListener('resize',requestGameFit);window.visualViewport.addEventListener('scroll',requestGameFit)}
new MutationObserver(requestGameFit).observe(document.getElementById('layer'),{childList:true,subtree:true});
requestGameFit();
