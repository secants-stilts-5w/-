'use strict';
// Prototype v2: one persistent board, accepted orders and a three-slot shelf.
const MAX_ORDERS=3;
let mergeFlights=0;
function recipeLast(r){return recipes[r].stageCount-1}
function sharedInit(){if(s.shared&&s.shared.version===1)return;const items=[];s.guests.forEach((g,r)=>{if(g.board)g.board.forEach(level=>{if(level!==null)items.push({r:g.recipe,n:level})});g.board=null});if(!items.length&&s.served===0)for(let i=0;i<4;i++)items.push({r:0,n:0});s.shared={version:1,board:Array(25).fill(null),shelf:Array(3).fill(null),backlog:[],nextOrder:1,misses:{},draws:0};items.forEach((it,i)=>{if(i<25)s.shared.board[i]=it;else if(i<28)s.shared.shelf[i-25]=it;else s.shared.backlog.push(it)});s.guests.forEach(g=>{if(g.status==='cooking')g.acceptedAt=s.shared.nextOrder++});save()}
sharedInit();let sharedSelection=null;
function activeOrders(){return s.guests.map((g,id)=>({g,id})).filter(o=>o.g.status==='cooking').sort((a,b)=>(a.g.acceptedAt||0)-(b.g.acceptedAt||0))}
function itemName(it){return foodStages[it.r][it.n]}
function itemMarkup(it){return it?foodSprite(it.r,it.n)+`<small>${it.n+1}</small>`:''}
function sharedOrdersHTML(){return activeOrders().map(({g,id})=>`<div class="shared-order" id="order-${id}"><span class="order-avatar">${g.face}</span><div><b>${g.name} · стіл ${id+1}</b><small>${recipes[g.recipe].name}</small><small>${s.prices[g.recipe]} монет</small></div><span class="order-picture">${foodSprite(g.recipe,recipeLast(g.recipe))}</span></div>`).join('')||'<div class="empty-orders">Немає прийнятих замовлень. Повернися до залу й натисни на гостя.</div>'}
function sharedNotice(text){notice=text;draw()}
function openSharedBoard(){if(busy||talking)return;current=-1;sharedSelection=null;notice='';draw();autoServe()}
openOrder=function(id){if(busy||talking)return;let g=s.guests[id];if(!g||['absent','delivery','eating'].includes(g.status))return;if(g.status==='waiting'){if(activeOrders().length>=MAX_ORDERS){speak([['franklin','У нас уже три прийняті замовлення. Спершу приготуємо одне з них — інші гості спокійно зачекають.','worried']]);return}g.status='cooking';g.acceptedAt=s.shared.nextOrder++;save();render()}if(!s.story.sharedIntro){speak([['franklin','Тепер готуємо на одному спільному полі. Зверху — усі прийняті замовлення. Хрестик збереже продукти й дозволить повернутися до гостей.','thoughtful'],['tommy','Кошик видає різні продукти. Поєднуй лише однакові — і страви, і рівня. Полиця на три місця допоможе звільнити клітинки.','thoughtful'],['michael','Готова страва сама полетить до найдавнішого відповідного замовлення. А без замовлення вона залишиться на полі.','calm']],openSharedBoard,'До приготування →','sharedIntro')}else openSharedBoard()};
draw=function(){if(current!==-1)return;let b=s.shared.board;const selected=sharedSelection&&s.shared[sharedSelection.place][sharedSelection.i];$('layer').innerHTML=`<div class="overlay"><section class="modal shared-modal cooking-modal" role="dialog" aria-modal="true" aria-label="Спільне поле приготування"><div class="top"><div><small>СПІЛЬНА КУХНЯ · ПОЛЕ 5 × 5</small><h2>Готуємо разом</h2></div><button id="shared-close" class="secondary" aria-label="До залу">✕</button></div><div class="shared-orders">${sharedOrdersHTML()}</div><p class="shared-instructions">Обери предмет, потім такий самий для об’єднання або порожнє місце для переміщення. Готові страви залишаються на полі до появи замовлення.</p><div class="board">${b.map((it,i)=>`<button class="cell ${sharedSelection&&sharedSelection.place==='board'&&sharedSelection.i===i?'selected':''}" data-shared-cell="${i}" aria-label="${it?itemName(it):'Порожня клітинка'}">${itemMarkup(it)}</button>`).join('')}</div><div class="shelf-wrap"><div><b>Полиця</b><small>Три запасні місця</small></div><div class="shared-shelf">${s.shared.shelf.map((it,i)=>`<button class="cell ${sharedSelection&&sharedSelection.place==='shelf'&&sharedSelection.i===i?'selected':''}" data-shelf="${i}" aria-label="Полиця ${i+1}: ${it?itemName(it):'вільно'}">${itemMarkup(it)}</button>`).join('')}</div></div><div class="notice" role="status">${notice||'Без таймерів і штрафів за очікування.'}</div><div class="actions"><button id="shared-spawn" ${busy?'disabled':''}>🧺 Взяти продукт</button><button id="shared-delete" class="secondary" ${!selected?'disabled':''}>Прибрати вибране</button><button id="shared-reset" class="secondary">↻ Очистити поле</button></div>${s.shared.backlog.length?`<p class="shared-instructions">Збережені заготовки зі старої версії: ${s.shared.backlog.length}. Кошик спершу поверне їх на поле.</p>`:''}<small class="shared-odds">Безкоштовний кошик враховує замовлення та продукти на полі.</small><div id="shared-confirm"></div></section></div>`;$('shared-close').onclick=()=>{if(busy)return;current=null;sharedSelection=null;$('layer').innerHTML='';render()};$('shared-spawn').onclick=sharedSpawn;$('shared-delete').onclick=()=>{if(!sharedSelection||busy||talking)return;sharedConfirm('Прибрати вибраний предмет?','Цей предмет буде видалено. Ресторан та інші заготовки залишаться.',()=>{s.shared[sharedSelection.place][sharedSelection.i]=null;sharedSelection=null;save();draw()})};$('shared-reset').onclick=()=>{if(busy||talking)return;sharedConfirm('Очистити спільне поле?','Продукти на полі буде прибрано. Полиця, замовлення, гроші й обладнання збережуться.',()=>{s.shared.board=Array(25).fill(null);sharedSelection=null;notice='Поле очищено. Візьми нові продукти з кошика.';save();draw()})};document.querySelectorAll('[data-shared-cell]').forEach(el=>el.onclick=()=>sharedCell('board',+el.dataset.sharedCell));document.querySelectorAll('[data-shelf]').forEach(el=>el.onclick=()=>sharedCell('shelf',+el.dataset.shelf))}
function sharedConfirm(title,text,action){
 if(document.getElementById('merge-confirm-overlay'))return;
 const previous=document.activeElement;
 const overlay=document.createElement('div');overlay.id='merge-confirm-overlay';
 overlay.className='merge-confirm-overlay';overlay.setAttribute('role','alertdialog');
 overlay.setAttribute('aria-modal','true');overlay.setAttribute('aria-labelledby','merge-confirm-title');
 overlay.setAttribute('aria-describedby','merge-confirm-text');
 overlay.innerHTML=`<section class="merge-confirm-panel"><h2 id="merge-confirm-title">${title}</h2><p id="merge-confirm-text">${text}</p><div class="merge-confirm-buttons"><button id="shared-cancel" class="confirm-no">Ні, залишити</button><button id="shared-proceed" class="confirm-yes">${title.includes('Очистити')?'Так, очистити':'Так, прибрати'}</button></div></section>`;
 const gameLayer=$('layer');gameLayer.setAttribute('inert','');
 let closed=false;
 function close(){if(closed)return;closed=true;overlay.remove();gameLayer.removeAttribute('inert');if(previous&&previous.isConnected)previous.focus()}
 document.body.appendChild(overlay);
 $('shared-cancel').onclick=close;
 $('shared-proceed').onclick=()=>{if(closed)return;close();action()};
 overlay.onkeydown=e=>{if(e.key==='Escape'){e.preventDefault();close()}if(e.key==='Tab'){const no=$('shared-cancel'),yes=$('shared-proceed');if(e.shiftKey&&document.activeElement===no){e.preventDefault();yes.focus()}else if(!e.shiftKey&&document.activeElement===yes){e.preventDefault();no.focus()}}};
 $('shared-cancel').focus();
}

function sharedCell(place,i){if(busy||talking)return;let didMerge=false;const target=s.shared[place][i];if(!sharedSelection){if(target)sharedSelection={place,i}}else{const from=sharedSelection,source=s.shared[from.place][from.i];if(from.place===place&&from.i===i)sharedSelection=null;else if(!target){s.shared[place][i]=source;s.shared[from.place][from.i]=null;sharedSelection=null}else if(source.r===target.r&&source.n===target.n&&source.n<recipeLast(source.r)){didMerge=true;s.shared[place][i]={r:target.r,n:target.n+1};s.shared[from.place][from.i]=null;sharedSelection=null}else{sharedSelection={place,i};notice=source.n===recipeLast(source.r)&&target.n===recipeLast(target.r)?'Готові страви не об’єднуються. Збережи їх для гостей.':'Для об’єднання потрібні та сама страва й однаковий рівень.'}}save();draw();if(didMerge&&typeof playMergeFeedback==='function')playMergeFeedback(place,i);if(autoServe())return;if(s.served===0&&!s.story.sharedBasket&&!hasSharedPairs()){speak([['franklin','На полі не вистачає продуктів. Натисни 🧺 «Взяти продукт» — додамо нові й продовжимо готувати.','worried']],()=>{notice='Натисни на кошик, щоб додати продукт.';draw();$('shared-spawn').classList.add('story-help')},'До кошика →','sharedBasket')}}
function hasSharedPairs(){const items=[...s.shared.board,...s.shared.shelf].filter(it=>it&&it.n<recipeLast(it.r));return items.some((it,i)=>items.slice(i+1).some(other=>it.r===other.r&&it.n===other.n))}
// Orders and basket share one view of the board; the basket never spends coins.
function balanceState(){
 const b=s.shared.balance;
 if(!b||b.version!==1)s.shared.balance={version:1,orderHistory:[],spawns:0,completed:0,lastDeliverySpawn:0,samples:[],maxOccupied:0};
 return s.shared.balance;
}
function weightedChoice(values,weight,rng){
 const weights=values.map(v=>Math.max(0,weight(v))),sum=weights.reduce((a,b)=>a+b,0);
 if(!values.length)return null;if(!sum)return values[0];
 let roll=Math.min(.999999999,Math.max(0,rng()))*sum;
 for(let i=0;i<values.length;i++){roll-=weights[i];if(roll<0)return values[i]}
 return values.at(-1);
}
function kitchenStock(){return [...s.shared.board,...s.shared.shelf].filter(Boolean)}
function chooseGuestRecipe(guest,rng=Math.random){
 const pool=available(),others=s.guests.filter(g=>g!==guest&&g.status!=='absent'),count=r=>others.filter(g=>g.recipe===r).length;
 let candidates=pool.filter(r=>count(r)<2);if(!candidates.length)candidates=pool.filter(r=>count(r)===Math.min(...pool.map(count)));
 const fresh=candidates.filter(r=>!others.some(g=>g.status==='cooking'&&g.recipe===r));if(fresh.length)candidates=fresh;
 const stock=kitchenStock(),b=balanceState(),tier=restaurantStars();
 const r=weightedChoice(candidates,r=>{
  const history=b.orderHistory.filter(v=>v===r).length,ready=stock.filter(it=>it.r===r&&it.n===recipeLast(r)).length;
  const started=stock.filter(it=>it.r===r&&it.n<recipeLast(r)).length;
  const objective=recipes[r].tier===tier&&recipeServiceCount(r)<QUEST_STAGES[tier].target;const quest=currentQuest();
  return (1+(objective?3:0)+(quest?.type==='serve'&&quest.r===r?8:0)+(ready?5:0)+Math.min(2,started*.35)+(recipes[r].tier===tier?1:0))/(1+count(r)*4+history*1.5);
 },rng);
 if(r!==null){b.orderHistory.push(r);b.orderHistory=b.orderHistory.slice(-10)}
 return r;
}
function productLevel(r,rng,stock,pressure){
 const last=recipeLast(r),weights=last>=6?[45,35,15,5]:last>=5?[50,30,15,5]:last>=4?[65,25,10]:[75,20,5];
 const levels=weights.map((_,i)=>i).filter(n=>n<last);
 const pairLevels=[...new Set(stock.filter(it=>it.r===r&&it.n<last).map(it=>it.n))];
 if(pairLevels.length&&rng()<(pressure?.9:.55))return weightedChoice(pairLevels,n=>1/(1+n*.35),rng);
 return weightedChoice(levels,n=>weights[n],rng);
}
function chooseSharedProduct(rng=Math.random){
 const orders=activeOrders(),needed=[...new Set(orders.map(o=>o.g.recipe))];
 if(s.served===0)return {r:orders[0]?.g.recipe??0,n:0};
 const pool=[...new Set([...available(),...needed])],stock=kitchenStock(),pressure=s.shared.board.filter(Boolean).length>=20;
 s.shared.misses=s.shared.misses||{};
 const overdue=needed.filter(r=>(s.shared.misses[r]||0)>=3).sort((a,b)=>(s.shared.misses[b]||0)-(s.shared.misses[a]||0));
 const started=pool.filter(r=>stock.some(it=>it.r===r&&it.n<recipeLast(r)));
 const current=pool.filter(r=>recipes[r].tier===restaurantStars());
 let r=overdue[0];
 if(r===undefined){
  let source;
  const roll=rng(),share=needed.length===1?.85:.70;
  if(pressure){const useful=needed.filter(r=>started.includes(r));source=useful.length?useful:started.length?started:needed}
  else if(needed.length&&roll<share)source=needed;
  else if(started.length&&roll<(needed.length===1?.95:.90))source=started;
  else source=current.length?current:pool;
  if(!source?.length)source=needed.length?needed:pool;
  r=weightedChoice(source,r=>1+(s.shared.misses[r]||0)*.7,rng);
 }
 const n=productLevel(r,rng,stock,pressure);
 needed.forEach(k=>s.shared.misses[k]=k===r?0:(s.shared.misses[k]||0)+1);
 Object.keys(s.shared.misses).forEach(k=>{if(!needed.includes(Number(k)))delete s.shared.misses[k]});
 return {r,n};
}
function recordBasketProduct(){
 const b=balanceState();b.spawns++;b.maxOccupied=Math.max(b.maxOccupied,s.shared.board.filter(Boolean).length);
}
function recordBalancedDelivery(){
 const b=balanceState();b.completed++;b.samples.push(b.spawns-b.lastDeliverySpawn);b.samples=b.samples.slice(-30);b.lastDeliverySpawn=b.spawns;
}

function sharedSpawn(){if(busy||talking)return;const index=s.shared.board.indexOf(null);if(index<0){sharedNotice(hasSharedPairs()?'Поле заповнене. Об’єднай однакові предмети або перенеси щось на полицю.':'Поле заповнене. Використай полицю або прибери непотрібний предмет.');return}const it=s.shared.backlog.length?s.shared.backlog.shift():chooseSharedProduct();s.shared.board[index]=it;s.shared.draws++;recordBasketProduct();sharedSelection=null;notice='';save();draw();autoServe()}
function findReadyOrder(){for(const {g,id} of activeOrders())for(const place of ['board','shelf']){const i=s.shared[place].findIndex(it=>it&&it.r===g.recipe&&it.n===recipeLast(it.r));if(i>=0)return {id,place,i}}return null}
function autoServe(){if(busy||talking||current!==-1)return false;const match=findReadyOrder();if(!match)return false;const {id,place,i}=match,g=s.guests[id];mergeFlights++;busy=true;sharedSelection=null;const source=document.querySelector(place==='board'?`[data-shared-cell="${i}"]`:`[data-shelf="${i}"]`),target=$('order-'+id);const token=document.createElement('div');token.className='shared-flying';token.innerHTML=foodSprite(g.recipe,recipeLast(g.recipe));if(source&&target&&source.getBoundingClientRect){const a=source.getBoundingClientRect(),b=target.getBoundingClientRect();token.style.left=a.left+'px';token.style.top=a.top+'px';token.style.setProperty('--fly-x',(b.left+b.width/2-a.left-30)+'px');token.style.setProperty('--fly-y',(b.top-a.top)+'px')}document.body.appendChild(token);s.shared[place][i]=null;g.status='delivery';save();if(source)source.innerHTML='';setTimeout(()=>{token.remove();mergeFlights=Math.max(0,mergeFlights-1);busy=mergeFlights>0;if(current===-1){current=null;$('layer').innerHTML='';view='hall'}render();if(typeof dispatchRestaurantDelivery==='function'){dispatchRestaurantDelivery(id);return}requestAnimationFrame(()=>{const w=$(id%2?'tommy':'franklin');if(w){w.style.left=[10,42,74,25,59][id]+'%';w.style.top=[29,27,29,64,64][id]+'%'}});setTimeout(()=>finishSharedDelivery(id),1700)},850);return true}
function finishSharedDelivery(id){const g=s.guests[id];if(g.status!=='delivery')return;const before=star(),previousQuest=currentQuest()?.key;recordBalancedDelivery();s.money+=Number(s.prices[g.recipe]);s.served++;recordRecipeService(g.recipe);g.status='eating';busy=mergeFlights>0;advanceRestaurantProgress();save();render();if(before<star())celebrate();else notifyQuestChange(previousQuest);setTimeout(()=>{if(g.status!=='eating')return;g.status='absent';g.arrivedAt=null;delete g.acceptedAt;save();render();scheduleArrival(5000)},3500)}
// Arrivals continue behind the cooking popup; accepted orders remain a manual choice.
scheduleArrival=function(delay=9000){if(arrivalTimer!==null||s.served<1||!s.guests.some(g=>g.status==='absent'))return;arrivalTimer=setTimeout(()=>{arrivalTimer=null;if(window.restaurantStartPending||document.hidden||busy||talking||current===null&&$('layer').innerHTML){scheduleArrival(2000);return}const g=s.guests.find(g=>g.status==='absent');if(g){g.recipe=chooseGuestRecipe(g);g.status='waiting';g.arrivedAt=Date.now();save();render()}scheduleArrival()},delay)};
const sharedRenderBase=render;render=function(){sharedRenderBase();if(view==='hall'){const button=document.createElement('button');button.id='shared-open';button.textContent=`🧺 Готувати · ${activeOrders().length}/${MAX_ORDERS} замовлення`;button.onclick=openSharedBoard;$('app').prepend(button);const hint=$('app').querySelector('.heading small');if(hint)hint.textContent='Приймай до трьох замовлень і готуй на спільному полі.'}else if(current===null){/* Equipment purchases still use the existing kitchen. */}};
// Preserve the independently accepted orders when equipment unlocks a recipe.
// Accepted and waiting orders retain their recipe when equipment is purchased.
render();
