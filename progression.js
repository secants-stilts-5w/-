'use strict';
const KITCHEN_TOOLS={
coffee:{name:'Кавомашина',cost:90,stars:1,icon:'☕',line:'Кавомашина встановлена! Тепер подамо капучино трьом гостям.'},
juicer:{name:'Ручний соковитискач',cost:60,stars:1,icon:'🍊',line:'Тепер можемо вичавлювати свіжий сік. Подамо його трьом гостям!'},
grill:{name:'Контактний гриль',cost:100,stars:1,icon:'🥪',line:'Гриль встановлено! Приготуємо три брускети. Згодом він знадобиться для стейка.'},
oven:{name:'Духова шафа',cost:200,stars:2,icon:'♨️',line:'Духовка відкриває пиріг і фондан. Спробуймо всі страви цього рівня!'},
mixer:{name:'Планетарний міксер',cost:240,stars:3,icon:'🥣',line:'Тепер можемо збивати ніжний крем для тірамісу!'},
blender:{name:'Занурювальний блендер',cost:180,stars:3,icon:'🔌',line:'Блендер допоможе приготувати грибний суп-пюре.'}};
const QUEST_STAGES=[
 {tier:0,target:3,tools:[]},
 {tier:1,target:3,tools:['coffee','juicer','grill']},
 {tier:2,target:1,tools:['oven']},
 {tier:3,target:1,tools:['mixer','blender']}
];
function migrateRestaurantProgress(state,legacy=false){
 state.tools=state.tools||{};state.newServed=state.newServed||{};
 if(state.progression?.version!==2){
  const old=state.progression,earned=old?old.stars:legacy&&state.tools.oven&&state.tools.grill&&state.newServed[2]&&state.newServed[3]?1:0;
  if(state.tools.fridge)state.tools.mixer=true;
  if(legacy){const seen=r=>state.newServed[r]||state.guests?.some(g=>g.recipe===r&&g.status!=='absent');if(seen(17))state.tools.coffee=true;if(seen(15))state.tools.juicer=true;if(seen(16))state.tools.grill=true}
  const counts=state.dishServed||{};recipes.forEach((r,i)=>{if(!Number.isInteger(counts[i])||counts[i]<0)counts[i]=state.newServed[i]?1:0});
  state.dishServed=counts;state.progression={version:2,stars:Math.max(0,Math.min(3,earned||0)),stageStartServed:state.served};
 }
 state.dishServed=state.dishServed||{};return state;
}
function restaurantStars(){return s.progression.stars}
function stageRecipeIds(tier){return recipes.flatMap((r,i)=>r.tier===tier?[i]:[])}
function recipeServiceCount(r){return s.dishServed[r]||0}
function recordRecipeService(r){s.newServed[r]=true;s.dishServed[r]=recipeServiceCount(r)+1}
function questSteps(){
 const level=restaurantStars(),stage=QUEST_STAGES[level],ids=stageRecipeIds(level),steps=[];
 function prepare(r){steps.push({key:'serve-'+level+'-'+r,type:'serve',r,target:stage.target,title:recipes[r].name,text:'Подати гостям: '+Math.min(recipeServiceCount(r),stage.target)+' / '+stage.target,done:recipeServiceCount(r)>=stage.target})}
 function purchase(k){steps.push({key:'buy-'+k,type:'buy',tool:k,title:KITCHEN_TOOLS[k].name,text:'Придбати на кухні · '+KITCHEN_TOOLS[k].cost+' монет',done:!!s.tools[k]})}
 if(level===1){for(const [k,r] of [['coffee',17],['juicer',15],['grill',16]]){purchase(k);prepare(r)}}
 else{stage.tools.forEach(purchase);ids.forEach(prepare)}
 return steps;
}
function currentQuest(){return questSteps().find(q=>!q.done)||null}
function stageProgress(){const steps=questSteps(),stage=QUEST_STAGES[restaurantStars()],ids=stageRecipeIds(stage.tier);return {stage,ids,steps,served:Math.max(0,s.served-s.progression.stageStartServed),tasted:ids.filter(i=>recipeServiceCount(i)>=stage.target).length}}
function advanceRestaurantProgress(){if(restaurantStars()>=3||questSteps().some(q=>!q.done))return false;s.progression.stars++;s.progression.stageStartServed=s.served;return true}
function recipeMissingRequirements(i){const r=recipes[i],missing=[];if(restaurantStars()<r.tier)missing.push('Отримайте зірок ресторану: '+r.tier);if(r.tool&&!s.tools[r.tool])missing.push('Придбайте: '+KITCHEN_TOOLS[r.tool].name);return missing}
function toolPurchaseBlock(k){const t=KITCHEN_TOOLS[k];if(restaurantStars()<t.stars)return 'Потрібно зірок ресторану: '+t.stars;const q=currentQuest();if(!s.tools[k]&&q&&q.type==='buy'&&q.tool!==k&&t.stars===restaurantStars())return 'Спочатку: '+q.title;if(!s.tools[k]&&q&&q.type==='serve'&&t.stars===restaurantStars())return 'Спочатку завершіть завдання: '+q.title;return ''}
function progressionTasksPanel(){
 const steps=questSteps(),q=currentQuest(),level=restaurantStars(),completed=steps.filter(v=>v.done).length;
 if(!q)return '<aside class="task-panel quest-panel"><div class="quest-notebook-title"><small>НАШ РЕСТОРАН</small><b>Книга справ</b></div><div class="quest-finished">★★★<b>Мрію здійснено!</b><p>Усі завдання виконані. Продовжуй тішити гостей.</p></div></aside>';
 const visible=level===0?steps:steps.filter(v=>!v.done).slice(0,3);
 return '<aside class="task-panel quest-panel" aria-label="Завдання ресторану"><div class="quest-notebook-title"><small>НАШ РЕСТОРАН</small><b>Книга справ</b><span>'+completed+' / '+steps.length+'</span></div><div class="quest-chapter">'+(level===0?'Наша перша зірка':level<3?'Шлях до '+(level+1)+'-ї зірки':'Ресторан мрії')+'</div><div class="quest-note-list">'+visible.map(v=>{
 const now=v.key===q.key,amount=v.type==='serve'?Math.min(recipeServiceCount(v.r),v.target):v.done?1:0,total=v.type==='serve'?v.target:1;
 const art=v.type==='buy'?'<img src="assets/art/kitchen/'+v.tool+'.png" alt="">':typeof approvedRecipes!=='undefined'&&typeof foodSprite==='function'?foodSprite(v.r,recipes[v.r].stageCount-1):'<span aria-hidden="true">🍽</span>';
 return '<button type="button" class="quest-note '+(v.done?'done':now?'quest-current':'quest-next')+'" data-quest-detail="'+v.key+'" aria-label="'+v.title+'. '+v.text+'. Відкрити подробиці"><span class="quest-note-art">'+art+'</span><span class="quest-note-copy"><span class="quest-note-state">'+(v.done?'Виконано':level===0||now?'Завдання':'Далі за планом')+'</span><b>'+v.title+'</b><span class="quest-note-count">'+(v.type==='serve'?amount+' / '+total+' подач':v.done?'✓ Придбано':KITCHEN_TOOLS[v.tool].cost+' монет')+'</span><span class="quest-note-meter" aria-hidden="true"><i style="width:'+(100*amount/total)+'%"></i></span></span><span class="quest-note-open" aria-hidden="true">↗</span></button>';
 }).join('')+'</div><div class="task-foot">Натисни на запис — відкриємо деталі</div></aside>';
}
function openQuestTarget(key){
 const q=typeof key==='string'?questSteps().find(v=>v.key===key):currentQuest();if(!q||q.done)return;
 navigateGamePanel(q.type==='buy'?'kitchen':'hall');
 if(q.type==='buy')openEquipmentDetails(q.tool);
}
function openQuestDetails(key){
 const q=questSteps().find(v=>v.key===key);if(!q)return;
 const current=currentQuest(),ready=!q.done&&(restaurantStars()===0||current?.key===q.key),previous=document.activeElement;
 const amount=q.type==='serve'?Math.min(recipeServiceCount(q.r),q.target):q.done?1:0,total=q.type==='serve'?q.target:1;
 const art=q.type==='buy'?'<img src="assets/art/kitchen/'+q.tool+'.png" alt="'+q.title+'">':foodSprite(q.r,recipeLast(q.r));
 const instruction=q.type==='buy'?'Встановіть '+q.title.toLocaleLowerCase('uk')+' на кухні. Вартість — '+KITCHEN_TOOLS[q.tool].cost+' монет.':'Прийміть замовлення на «'+q.title+'», зберіть страву на спільному полі та подайте гостю. Потрібно подач: '+q.target+'.';
 const reward=q.type==='buy'?'Відкриває: '+recipes.filter(r=>r.tool===q.tool).map(r=>r.name).join(', '):restaurantStars()===0?'Три подачі кожної стартової страви принесуть першу зірку ресторану.':restaurantStars()<3?'Виконайте завдання цього етапу, щоб отримати наступну зірку.':'Завершіть колекцію найскладніших страв нашого ресторану.';
 $('layer').innerHTML='<div class="overlay"><section class="modal quest-detail" role="dialog" aria-modal="true" aria-labelledby="quest-detail-title"><header class="quest-detail-heading"><div><small>КНИГА СПРАВ · '+(q.done?'ВИКОНАНО':ready?'ПОТОЧНЕ ЗАВДАННЯ':'НАСТУПНЕ ЗАВДАННЯ')+'</small><h2 id="quest-detail-title">'+q.title+'</h2></div><button id="quest-detail-close" class="menu-close" aria-label="Закрити завдання">✕</button></header><div class="quest-detail-body"><div class="quest-detail-art">'+art+'</div><div class="quest-detail-copy"><p>'+instruction+'</p><div class="quest-detail-progress"><span>Ваш прогрес</span><b>'+amount+' / '+total+'</b><div><i style="width:'+(amount/total*100)+'%"></i></div></div></div></div><p class="quest-detail-reward">'+reward+'</p><footer class="quest-detail-footer"><span>'+(q.done?'✓ Завдання виконано':ready?'Усе готово — можна починати!':'Спочатку завершіть: '+(current?.title||''))+'</span><button id="quest-detail-action" '+(ready?'':'disabled')+'>'+(q.done?'Виконано':!ready?'Пізніше':q.type==='buy'?'На кухню →':'До гостей →')+'</button></footer></section></div>';
 const close=()=>{leaveGamePanel();if(previous?.isConnected)previous.focus()};
 $('quest-detail-close').onclick=close;$('quest-detail-action').onclick=()=>{close();openQuestTarget(key)};
 const popup=$('layer').querySelector('.quest-detail');popup.onkeydown=e=>{if(e.key==='Escape'){e.preventDefault();close()}if(e.key==='Tab'){const a=[...popup.querySelectorAll('button:not([disabled])')],first=a[0],last=a.at(-1);if(e.shiftKey&&document.activeElement===first){e.preventDefault();last.focus()}else if(!e.shiftKey&&document.activeElement===last){e.preventDefault();first.focus()}}};
 syncPanelNavigation();requestGameFit();$('quest-detail-close').focus();
}
function offerQuestRecipe(){
 const q=currentQuest();if(!q||q.type!=='serve'||!recipeUnlocked(q.r))return;
 if(s.guests.some(g=>['waiting','cooking'].includes(g.status)&&g.recipe===q.r)||s.guests.filter(g=>g.status!=='absent'&&g.recipe===q.r).length>=2)return;
 const guest=s.guests.find(g=>g.status==='waiting');if(guest)guest.recipe=q.r;
}
let questHintPending=null,questHintTimer=null;
function notifyQuestChange(previous){
 const q=currentQuest();if(!q||q.key===previous||restaurantStars()===0)return;
 questHintPending=q.key;flushQuestHint();
}
function flushQuestHint(){
 if(!questHintPending)return;
 if(talking||document.getElementById('settings-confirm-overlay')||document.getElementById('merge-confirm-overlay')){
  if(questHintTimer===null)questHintTimer=setTimeout(()=>{questHintTimer=null;flushQuestHint()},400);return;
 }
 const q=currentQuest();questHintPending=null;if(!q||s.story['quest-'+q.key])return;
 s.story['quest-'+q.key]=true;save();offerQuestRecipe();render();
 const line=q.type==='buy'?'Чудово! Наступне завдання — '+q.title+'. На кухні подивимося, які страви відкриє ця покупка.':'Тепер приготуємо «'+q.title+'». '+q.text+'. Я подбаю, щоб гості замовляли цю страву.';
 speak([['franklin',line,'happy']],q.type==='buy'?openQuestTarget:()=>{},q.type==='buy'?'На кухню →':'До гостей →');
}
const KITCHEN_ART={"blender": {"height": 18.597236981934113, "left": 27.870813397129186, "top": 53.8788522848034, "width": 3.827751196172249}, "coffee": {"height": 20.935175345377257, "left": 75.83732057416267, "top": 53.028692879914985, "width": 9.92822966507177}, "grill": {"height": 12.858660998937301, "left": 77.27272727272727, "top": 25.292242295430395, "width": 8.492822966507177}, "juicer": {"height": 10.73326248671626, "left": 88.21770334928229, "top": 61.95536663124336, "width": 6.638755980861244}, "mixer": {"height": 12.858660998937301, "left": 29.1866028708134, "top": 24.97343251859724, "width": 7.715311004784689}, "oven": {"height": 15.94048884165781, "left": 40.19138755980861, "top": 39.00106269925611, "width": 10.526315789473683}};
function progressionKitchenHTML(){return '<section class="kitchen-art-scene" aria-label="Наша кухня"><img class="kitchen-background" src="assets/art/kitchen/background.png" alt="Кухня з плитою, холодильником і робочими столами">'+Object.entries(KITCHEN_TOOLS).map(([k,t])=>{const owned=s.tools[k],locked=!!toolPurchaseBlock(k),p=KITCHEN_ART[k],target=currentQuest()?.tool===k&&!s.story?.['equipment-seen-'+k];return '<button class="kitchen-device '+(owned?'owned':'unowned')+(locked?' stage-locked':'')+(target?' quest-target':'')+'" data-equipment="'+k+'" style="left:'+p.left+'%;top:'+p.top+'%;width:'+p.width+'%;height:'+p.height+'%" aria-label="'+t.name+' · '+(owned?'Установлено':locked?'Потрібно зірок: '+t.stars:t.cost+' монет')+'"><img src="assets/art/kitchen/'+k+'.png" alt="" draggable="false"><span class="device-badge">'+(owned?'✓':locked?(restaurantStars()<t.stars?'🔒 '+t.stars+' ★':'Пізніше'):'+ '+t.cost)+'</span></button>'}).join('')+'<div class="kitchen-help">Натисни на техніку, щоб дізнатися про страви й покупку</div></section>'}

function openEquipmentDetails(k){
 const t=KITCHEN_TOOLS[k];if(!t)return;
 s.story=s.story||{};s.story['equipment-seen-'+k]=true;delete s.story['kitchen-highlight-'+k];save();document.querySelector('[data-equipment="'+k+'"]')?.classList.remove('quest-target');
 const owned=!!s.tools[k],block=toolPurchaseBlock(k),dishes=recipes.map((r,i)=>({r,i})).filter(v=>v.r.tool===k);
 $('layer').innerHTML='<div class="overlay"><section class="modal equipment-detail purchase-card" role="dialog" aria-modal="true" aria-labelledby="equipment-title"><header class="purchase-heading"><div><small>ОБЛАДНАННЯ КУХНІ</small><h2 id="equipment-title">'+t.name+'</h2></div><button id="equipment-close" class="menu-close" aria-label="Закрити">✕</button></header><div class="purchase-body"><div class="purchase-showcase"><img src="assets/art/kitchen/'+k+'.png" alt="'+t.name+'"><span class="purchase-price">'+(owned?'✓ Уже встановлено':t.cost+' монет')+'</span></div><section class="purchase-recipes"><h3>Що зможемо готувати</h3><div class="purchase-recipe-list'+(dishes.length>3?' many':'')+'">'+dishes.map(({r,i})=>'<div class="purchase-recipe">'+foodSprite(i,recipeLast(i))+'<div><b>'+r.name+'</b><small>'+('★'.repeat(r.tier)||'Без зірок')+(restaurantStars()<r.tier?' · після '+r.tier+' зірки':'')+'</small></div></div>').join('')+'</div></section></div><footer class="purchase-footer"><p>'+(owned?'Ця техніка вже працює на нашій кухні.':block||'Покупка назавжди відкриває техніку для нових рецептів.')+'</p><button id="equipment-buy" '+(owned||block||s.money<t.cost?'disabled':'')+'>'+(owned?'Установлено':block?'Ще недоступно':s.money<t.cost?'Бракує '+(t.cost-s.money)+' монет':'Придбати · '+t.cost+' монет')+'</button></footer></section></div>';
 $('equipment-close').onclick=()=>leaveGamePanel();$('equipment-buy').onclick=()=>{leaveGamePanel();buy(k)};
 const panel=$('layer').querySelector('.equipment-detail');panel.onkeydown=e=>{if(e.key==='Escape'){e.preventDefault();leaveGamePanel()}if(e.key==='Tab'){const a=[...panel.querySelectorAll('button:not([disabled])')],first=a[0],last=a.at(-1);if(e.shiftKey&&document.activeElement===first){e.preventDefault();last.focus()}else if(!e.shiftKey&&document.activeElement===last){e.preventDefault();first.focus()}}};
 syncPanelNavigation();requestGameFit();$('equipment-close').focus();
}
