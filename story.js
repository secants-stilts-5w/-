'use strict';
// Story progress lives alongside the existing restaurant save; no reset required.
s.story=s.story||{};
const guestNames={'Оливер':'Олівер','София':'Софія','Эмма':'Емма'};s.guests.forEach(g=>{g.name=guestNames[g.name]||g.name});save();
// The legacy tommy key and portrait filenames now belong to Emily; keep them for manual asset replacement.
const cast={michael:{name:'Майкл',role:'Співвласник ресторану',skin:'#e7b591',shade:'#c78f6c',hair:'#513c32',shirt:'#e6d5b6',apron:'#55725d'},franklin:{name:'Франклін',role:'Друг дитинства · офіціант',skin:'#a76b48',shade:'#845033',hair:'#2c2927',shirt:'#faf0dc',apron:'#385b4a'},tommy:{name:'Емілі',role:'Наша подруга · офіціантка',skin:'#edc5a0',shade:'#d7a37c',hair:'#9a633e',shirt:'#d7e0dc',apron:'#74614e'}};
function portrait(key,emotion='calm'){const i={calm:0,happy:1,thoughtful:2,surprised:3,worried:4}[emotion]??0;return `<img class="dialogue-character character-${key}" src="assets/characters/dialogue/${key}-${i+1}.png" alt="${cast[key].name}">`}
const DIALOGUE_EMOTIONS=['calm','happy','thoughtful','surprised','worried'];
function dialogueEmotion(text,explicit){
 if(DIALOGUE_EMOTIONS.includes(explicit))return explicit;
 // Fallback for future lines; authored scenes specify their own emotion.
 if(/не вистачає|бракує|зачекають/iu.test(text))return 'worried';
 if(/погляньте|ось і перший|нова духова/iu.test(text))return 'surprised';
 if(/дякую|чудово|зробили це|отримав першу зірку|встановлено/iu.test(text))return 'happy';
 if(/поєднуй|кошик|назбираємо|перевірити|на робочому полі/iu.test(text))return 'thoughtful';
 return 'calm';
}
let talking=false;
function speak(lines,done=()=>{},lastLabel='Далі',flag,options={}){if(window.restaurantStartPending){window.RestaurantStart.defer(()=>speak(lines,done,lastLabel,flag,options));return}if(s.skipDialogs&&!options.decoration){if(flag){s.story[flag]=true;save()}done();return}if(talking)return;talking=true;let index=0;const root=document.createElement('div');root.className='story-overlay'+(options.decoration?' star-unlock-dialogue':'');root.tabIndex=-1;root.setAttribute('role','dialog');root.setAttribute('aria-modal','true');root.setAttribute('aria-label','Розмова з персонажем');document.body.appendChild(root);const previous=document.activeElement;function finish(){if(flag){s.story[flag]=true;save()}talking=false;root.remove();if(previous&&previous.isConnected)previous.focus();done()}function drawLine(){const [who,text,emotion]=lines[index],c=cast[who];root.innerHTML=`<button class="story-skip-top">Пропустити діалог ✕</button><div class="story-scene">${options.decoration||''}<div class="story-portrait">${portrait(who,dialogueEmotion(text,emotion))}</div><section class="story-box"><b class="story-name">${c.name}</b><small class="story-role">${c.role}</small><p class="story-line" aria-live="polite">${text}</p><div class="story-controls"><button class="story-skip">Пропустити розмову</button><span class="story-counter">${index+1} / ${lines.length}</span><button class="story-next">${index===lines.length-1?lastLabel:'Далі →'}</button></div></section></div>`;root.querySelector('.story-next').onclick=()=>{if(index<lines.length-1){index++;drawLine()}else finish()};root.querySelector('.story-skip').onclick=finish;root.querySelector('.story-skip-top').onclick=finish;root.querySelector('.story-next').focus()}root.onkeydown=e=>{if(e.key==='Escape'){e.preventDefault();finish()}if(e.key==='Tab'){let a=root.querySelectorAll('button');if(e.shiftKey&&document.activeElement===a[0]){e.preventDefault();a[a.length-1].focus()}else if(!e.shiftKey&&document.activeElement===a[a.length-1]){e.preventDefault();a[0].focus()}}};drawLine()}
const intro=[['franklin','Майкле, пам’ятаєш, як після школи ми вигадували меню на серветках? А сьогодні відкриваємо справжній ресторан!','happy'],['michael','Пам’ятаю. Ти ще обіцяв першим зустрічати гостей. Добре, що ми досі разом, друже.','thoughtful'],['tommy','Я Емілі. Столики вже підготувала й допоможу Франкліну зустріти гостей. Ви готуйте, а про подачу ми подбаємо.','calm'],['franklin','Ось і перший гість! Наше перше завдання — обслужити його. Натисни на гостя за столиком. Я допоможу з приготуванням, а завдання будуть у панелі ліворуч.','surprised']];
function hintGuest(){const b=document.querySelector('[data-guest]');if(b)b.classList.add('story-help')}
function playIntro(){speak(intro,hintGuest,'До гостей →','intro')}
const baseOpenOrder=openOrder;openOrder=function(id){if(talking||busy||['absent','delivery','eating'].includes(s.guests[id].status))return;if(!s.story.order){speak([['franklin',`${s.guests[id].name} хоче скуштувати нашу страву «${recipes[s.guests[id].recipe].name}». Приготуємо?`,'calm'],['michael','На робочому полі поєднуй два однакові предмети. Натисни на один, потім на другий — отримаєш наступний рівень.','thoughtful'],['tommy','Хрестик збереже це поле, а «Почати заново» скине лише поточне приготування. Спершу спробуй поєднати продукти на полі.','calm']],()=>baseOpenOrder(id),'Готувати →','order')}else baseOpenOrder(id)};
const baseCell=cell;cell=function(i){if(talking)return;let merging=selected!==null&&selected!==i&&s.guests[current].board[i]!==null&&s.guests[current].board[i]===s.guests[current].board[selected];baseCell(i);if(merging&&!busy&&!s.story.merge){speak([['franklin','Чудово, перше об’єднання! Продовжуй до останнього елемента в ланцюжку. Готова страва сама полетить до картки гостя, а я або Емілі віднесемо її до столика.','happy']],()=>{},'Зрозуміло','merge')}};

// Explain the basket at the first actual shortage, rather than before play.
function needsBasketHint(){if(current===null||s.served>0||busy)return false;const board=s.guests[current].board;if(!board||!board.includes(null))return false;const items=board.filter(n=>n!==null);return new Set(items).size===items.length&&items.reduce((total,n)=>total+2**n,0)<8}
function showBasketHint(){if(talking||s.story.basketHint||s.story.basketUsed||!needsBasketHint())return;speak([['franklin','На полі вже не вистачає продуктів для страви. Натисни на кошик «Взяти продукт» — він додасть продукт у вільну клітинку. Потім продовжуй об’єднувати!','worried']],()=>{notice='Натисни 🧺 «Взяти продукт», щоб додати продукти на поле.';draw()},'До кошика →','basketHint')}
const baseDraw=draw;draw=function(){baseDraw();const basket=$('spawn');if(needsBasketHint()&&s.story.basketHint&&!s.story.basketUsed){basket.classList.add('story-help');document.querySelector('.notice').textContent='Натисни 🧺 «Взяти продукт», щоб додати продукти на поле.'}const spawn=basket.onclick; basket.onclick=()=>{if(talking||busy)return;const before=s.guests[current].board.filter(n=>n!==null).length;spawn();const after=s.guests[current].board.filter(n=>n!==null).length;if(after>before){s.story.basketUsed=true;notice='';save();draw()}};showBasketHint()};

const baseGo=go;go=function(v){if(talking)return;baseGo(v)};
const baseMenu=menu;menu=function(){if(!talking)baseMenu()};$('menu').onclick=menu;
const baseBuy=buy;buy=function(k){
 if(talking)return false;const previous=currentQuest()?.key,ok=baseBuy(k);if(!ok)return false;
 offerQuestRecipe();save();render();
 const q=currentQuest(),lines=[['franklin',KITCHEN_TOOLS[k].line,'happy']];
 if(q?.type==='serve')lines.push(['tommy','Наступне завдання — «'+q.title+'». '+q.text+'. Прогрес буде ліворуч.','thoughtful']);
 speak(lines,()=>{},'До гостей →');return true;
};
function starAwardBackdrop(level){
 const tools=Object.entries(KITCHEN_TOOLS).filter(([,t])=>t.stars===level),dishes=recipes.map((r,i)=>({r,i})).filter(v=>v.r.tier===level);
 return `<aside class="star-unlock-card" aria-label="Новинки ${level}-ї зірки"><div class="star-unlock-stars" aria-label="${level} із 3 зірок">${[1,2,3].map(n=>`<span class="${n<=level?'earned':''} ${n===level?'new-star':''}" aria-hidden="true">★</span>`).join('')}</div><h2>${['','Наша перша зірка!','Наша друга зірка!','У нас три зірки!'][level]}</h2><h3>Тепер можна придбати</h3><div class="star-unlock-tools">${tools.map(([k,t])=>`<div><img src="assets/art/kitchen/${k}.png" alt=""><b>${t.name}</b></div>`).join('')}</div><h3>Нові страви рівня</h3><div class="star-unlock-dishes">${dishes.map(({r,i})=>`<div>${foodSprite(i,recipeLast(i))}<span>${r.name}</span></div>`).join('')}</div><p>Для частини страв спершу придбаємо техніку на кухні.</p></aside>`;
}
let starCelebrationQueued=false;
function showStarCelebration(level){
 if(level<1||level>3||document.querySelector('.star-unlock-dialogue'))return;
 if(window.restaurantStartPending){window.RestaurantStart.defer(()=>showStarCelebration(level));return}
 if(talking||document.getElementById('settings-confirm-overlay')||document.getElementById('merge-confirm-overlay')){if(!starCelebrationQueued){starCelebrationQueued=true;setTimeout(()=>{starCelebrationQueued=false;showStarCelebration(level)},400)}return}
 questHintPending=null;
 const opening=['','Майкле, наша перша зірка! Ми зробили це! Тепер можемо розширити меню й облаштувати кухню. Ходімо, покажу наші нові можливості!','Друга зірка наша! Гості полюбили наші напої та брускету. Тепер на нас чекають нові страви й власна духовка!','Три зірки! Наша дитяча мрія здійснилася. А тепер підкоримо найскладніші рецепти — разом у нас усе вийде!'][level];
 speak([['franklin',opening,'happy']],()=>beginStarKitchenTour(level),'На кухню →','star'+level,{decoration:starAwardBackdrop(level)});
}
function beginStarKitchenTour(level){
 const q=currentQuest();if(!q||q.type!=='buy')return;
 const tool=q.tool,t=KITCHEN_TOOLS[tool];
 // Persist the hint until the player opens this appliance, rather than until purchase.
 s.story['kitchen-highlight-'+tool]=true;save();navigateGamePanel('kitchen');
 const emily=level===1?'Ось наша кухня! Почнімо з кавомашини — з нею готуватимемо капучино. Потім додамо свіжий сік і брускету.':level===2?'Час придбати духовку! Вона відкриє рибний пиріг і шоколадний фондан. Решту новинок приготуємо на техніці, яка вже є.':'Для тірамісу потрібен міксер, а для грибного супу-пюре — блендер. Спершу встановимо міксер!';
 speak([['tommy',emily,'happy'],['michael','Чудовий план! Натисни на підсвічений прилад «'+t.name+'». Там побачимо ціну й страви, які зможемо готувати.','thoughtful']],()=>{render();const button=document.querySelector('[data-equipment="'+tool+'"]');button?.focus()},'Обрати прилад →');
}
celebrate=function(){showStarCelebration(star())};


const baseRender=render;render=function(){baseRender();if(view==='hall'){const b=document.createElement('button');b.className='story-replay';b.textContent='💬 Згадати день відкриття';b.onclick=playIntro;$('app').appendChild(b)}if(s.served>0&&s.story.intro&&s.story.order&&!s.story.firstService&&!talking&&!star()){s.story.firstService=true;save();setTimeout(()=>speak([['tommy','Перше замовлення подано! Коли гість поїсть, ми підготуємо столик для наступного.','happy'],['franklin','Спочатку приготуємо три стартові страви: рибу, м’ясо та полуницю з вершками. Кожну подамо по три рази.','thoughtful'],['michael','Тоді отримаємо першу зірку й разом познайомимося з покупками на кухні. Завдання допоможуть стежити за прогресом.','thoughtful']],()=>{},'Продовжити →'),0)}};
const dialogueToggle=document.createElement('button');dialogueToggle.id='dialogue-toggle';function updateDialogueToggle(){dialogueToggle.textContent=s.skipDialogs?'💬 Діалоги: вимкнено':'💬 Діалоги: увімкнено';dialogueToggle.setAttribute('aria-pressed',String(!s.skipDialogs))}dialogueToggle.onclick=()=>{s.skipDialogs=!s.skipDialogs;save();updateDialogueToggle()};updateDialogueToggle();document.querySelector('nav').appendChild(dialogueToggle);
render();
