'use strict';
const approvedRecipes=[
{file:'approved-fish.png',cols:2,rows:2,names:['Ціла риба','Сире філе','Риба на сковороді','Риба з овочами']},
{file:'approved-meat.png',cols:2,rows:2,names:['Шматок м’яса','Нарізане м’ясо','Рагу в каструлі','М’ясо з картоплею']},
{file:'approved-pie.png',cols:3,rows:2,names:['Борошно','Тісто з рибою','Сирий пиріг','Спечений пиріг','Порція пирога']},
{file:'approved-steak.png',cols:3,rows:2,names:['Пакунок від м’ясника','Сирий стейк','Підготовлений стейк','Стейк на грилі','Стейк з овочами']},
{names:['Сира куряча ніжка','Курка в маринаді','Курка в рукаві','Курка в духовці','Запечена курка у формі','Запечена курка']},
{names:['Пакунок пасти','Паста й томати','Інгредієнти соусу','Відварена паста','Томатний соус','Паста в соусі','Паста з томатами']},
{names:['Листи лазаньї та фарш','М’ясний соус','Соус бешамель','Шари лазаньї','Лазанья із сиром','Лазанья']},
{names:['Печериці','Гриби й овочі','Нарізані інгредієнти','Обсмажені овочі з грибами','Грибний суп','Суп-пюре в каструлі','Грибний суп-пюре']},
{names:['Ананас','Чаша з ананаса','Нарізані фрукти','Фрукти з йогуртом','Фруктовий салат']},
{names:['Лимон','Лимон і полуниця','Нарізані фрукти','Лимонад у глечику','Полуничний лимонад']},
{names:['Червоний перець','Очищений перець','Рис із фаршем','Перець із начинкою','Перець із сиром у формі','Фарширований перець']},
{names:['Печиво савоярді','Печиво й еспресо','Крем маскарпоне','Печиво з кремом у формі','Тірамісу у скляній формі','Тірамісу']},
{names:['Плитка шоколаду','Шоколад і масло','Шоколадне тісто','Тісто у формочці','Шоколадний фондан']},
{names:['Сирі креветки','Підготовлені креветки','Обсмажені креветки','Салат із соусом','Цезар із креветками']},
{names:['Кошик полуниці','Очищена полуниця','Полуниця з вершками']},
{names:['Апельсин','Апельсини на соковитискачі','Апельсиновий сік']},
{names:['Багет','Скибочки хліба','Тости й нарізані томати','Брускета з томатами']},
{names:['Кавові зерна','Мелена кава в ріжку','Еспресо й молоко','Капучино']}];
// Old level-4 dishes remain completed dishes after adding a fifth stage.
if(s.recipeArtVersion!==2){for(const list of [s.shared.board,s.shared.shelf,s.shared.backlog])list.forEach(it=>{if(it&&(it.r===2||it.r===3)&&it.n===3)it.n=4});s.recipeArtVersion=2;save()}
approvedRecipes.forEach((d,i)=>{foodStages[i]=d.names;recipes[i].icons=d.names.map((_,n)=>String(n+1))});
foodSprite=function(r,n,extra=''){const d=approvedRecipes[r],slug=recipes[r].slug,assetVersion=(slug==='lemonade'||slug==='lasagna')&&n===2?'?v=20261125':'';return `<span class="food-sprite ${extra}" role="img" aria-label="${d.names[n]}" style="background-image:url('assets/food/${slug}-${n+1}.png${assetVersion}');background-size:contain;background-position:center;background-repeat:no-repeat"></span>`};
function tableDishMarkup(r){const slug=recipes[r].slug;return `<img class="served-plate" src="assets/table-food/${slug}.png" alt="${recipes[r].name}" draggable="false">`}
function uiIcon(i,extra=''){return `<span class="game-ui-icon ${extra}" aria-hidden="true" style="background-position:${i%4*100/3}% ${Math.floor(i/4)*50}%"></span>`}
const shell=document.createElement('div');shell.className='game-shell';document.body.appendChild(shell);const header=document.querySelector('header'),nav=document.querySelector('nav');shell.appendChild(header);shell.appendChild($('app'));shell.appendChild(nav);const fullButton=$('fullscreen-button');header.innerHTML=`<div class="game-logo">${uiIcon(0)}<span>Друзі за столом</span></div><div id="game-wallet"></div><div id="game-stars"></div><button id="game-settings" aria-label="Налаштування">${uiIcon(8)}</button>`;if(fullButton)header.appendChild(fullButton);$('game-settings').onclick=openSettings;
nav.innerHTML=`<button id="game-hall">${uiIcon(1)}Зал</button><button id="game-kitchen">${uiIcon(2)}Кухня</button><button id="game-menu">${uiIcon(3)}Меню</button><button id="game-cook">${uiIcon(0)}Готувати <small id="game-count"></small></button>`;
$('game-hall').onclick=()=>go('hall');$('game-kitchen').onclick=()=>go('kitchen');$('game-menu').onclick=()=>menu();$('game-cook').onclick=openSharedBoard;
const entryTimers=new Map();
if(!s.presentationArrivals){if(s.served===0){const first=s.guests.find(g=>g.status==='waiting');if(first)first.arrivedAt=Date.now()}s.presentationArrivals=true;save()}
function markArrivalEnd(i,g){if(entryTimers.has(i))return;entryTimers.set(i,setTimeout(()=>{entryTimers.delete(i);if(view==='hall')render()},Math.max(0,g.arrivedAt+1900-Date.now())))}
function guestStatusBubble(status){
 if(!['waiting','cooking','delivery'].includes(status))return '';
 const waiting=status==='waiting';
 const icon=waiting?'<path d="M20 10v14"/><circle cx="20" cy="31" r="2" fill="currentColor" stroke="none"/>':'<circle cx="20" cy="20" r="13"/><path d="M20 11v10l6 4"/>';
 return `<span class="guest-status-bubble ${waiting?'needs-order':'awaiting-meal'}" aria-hidden="true"><svg viewBox="0 0 40 40" fill="none" stroke="currentColor" stroke-width="3.3" stroke-linecap="round" stroke-linejoin="round">${icon}</svg></span>`;
}
function gameTasks(){return tasksPanel().replace('📋 Наші завдання',uiIcon(7)+'Завдання')}
render=function(){if(!$('game-wallet'))return;scheduleArrival();$('game-wallet').innerHTML=uiIcon(4)+`<b>${s.money}</b>`;$('game-stars').innerHTML=[0,1,2].map(i=>uiIcon(5,i<star()?'earned':'unearned')).join('');$('game-count').textContent=`${activeOrders().length}/3`;$('game-hall').classList.toggle('active',view==='hall');$('game-kitchen').classList.toggle('active',view==='kitchen');
if(view==='hall'){const now=Date.now(),entry=s.guests.findIndex(g=>g.status!=='absent'&&g.arrivedAt&&now-g.arrivedAt<1800);const entering=entry>=0;const top=[30,30,30,51,51],left=[38,60,82,48,72];
$('app').innerHTML=`${gameTasks()}<section id="game-room" class="final-room route-scene ${entering?'door-open':''}" aria-label="Зал ресторану">${s.guests.map((g,i)=>{const arriving=g.status!=='absent'&&g.arrivedAt&&now-g.arrivedAt<1800;if(arriving)markArrivalEnd(i,g);const empty=g.status==='absent'||arriving;const cell=empty?0:i+1;const label=empty?'Вільний столик':g.status==='delivery'?'Офіціант уже несе':g.status==='eating'?'Смачного!':g.status==='cooking'?'Замовлення прийнято':'Прийняти замовлення';
return `<button class="game-table" data-guest="${i}" ${empty?'disabled':''} style="left:${left[i]}%;top:${top[i]}%;z-index:${RoutePlan.tables[i].y}" aria-label="${empty?'Вільний столик':g.name+', '+label}"><span class="table-composite" style="background-position:${cell%3*50}% ${Math.floor(cell/3)*100}%"></span>${g.status==='eating'?tableDishMarkup(g.recipe):''}${empty?'':guestStatusBubble(g.status)}</button>`}).join('')}
${entering?`<img class="door-guest" src="assets/characters/guest-standing-${entry+1}.png" alt="">`:''}
${RoutePlan.homes.map((_,id)=>`<div class="route-waiter" id="route-worker-${id}"><span class="route-character"></span></div>`).join('')}</section>`;
document.querySelectorAll('[data-guest]').forEach(el=>el.onclick=()=>openOrder(+el.dataset.guest));
}else{$('app').innerHTML=progressionKitchenHTML();document.querySelectorAll('[data-equipment]').forEach(b=>b.onclick=()=>openEquipmentDetails(b.dataset.equipment))}
document.querySelectorAll('.task-kitchen').forEach(b=>b.onclick=()=>go('kitchen'));document.querySelectorAll('.task-quest').forEach(b=>b.onclick=openQuestTarget);document.querySelectorAll('[data-quest-detail]').forEach(b=>b.onclick=()=>openQuestDetails(b.dataset.questDetail));
if(s.served>0&&!s.story.firstService&&!talking&&!star()){s.story.firstService=true;save();setTimeout(()=>speak([['franklin','Перше замовлення подано! Для першої зірки приготуємо рибу, м’ясо та полуницю з вершками — кожну страву по три рази. Прогрес видно в завданнях ліворуч.','happy']],()=>{},'Продовжити →'),0)}
};
// Keep existing interactions; change only their art and cell scale.
const presentationDraw=draw;draw=function(){presentationDraw();if(current!==-1)return;const spawn=$('shared-spawn');if(spawn)spawn.innerHTML=uiIcon(0)+'Взяти продукт';const text=document.querySelector('.shared-odds');if(text)text.textContent='Кошик безкоштовний · продукти під замовлення · без таймерів.'};
const presentationMenu=menu;menu=function(){presentationMenu();document.querySelectorAll('#layer .card').forEach((card,i)=>{if(i>=4||s.images[i])return;const el=card.querySelector('.food');if(el)el.innerHTML=foodSprite(i,recipeLast(i))})};$('game-menu').onclick=menu;
render();

const styledSettings=openSettings;openSettings=function(){styledSettings();const saveButton=$('settings-save'),loadButton=$('settings-load');if(saveButton)saveButton.innerHTML=uiIcon(9)+'Зберегти гру';if(loadButton)loadButton.innerHTML=uiIcon(10)+'Завантажити збереження'};$('game-settings').onclick=openSettings;
