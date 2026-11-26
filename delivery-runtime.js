"use strict";
// World coordinates: 1000 × 600. Locations are feet positions.
const RoutePlan={width:1000,height:600,radius:18,speed:130,homes:[[430,270],[780,270]],tables:[{x:380,y:399},{x:600,y:399},{x:820,y:399},{x:480,y:525},{x:720,y:525}],routes:[[[430,270],[430,294],[250,294],[250,384],[280,384]],[[430,270],[430,294],[490,294],[490,384]],[[780,270],[780,294],[950,294],[950,384],[920,384]],[[430,270],[430,294],[250,294],[250,450],[360,450],[360,516]],[[780,270],[780,294],[950,294],[950,450],[840,450],[840,516]]],owners:[0,0,1,0,1]};
function routeObstacleHit(point){return RoutePlan.tables.some(t=>Math.abs(point[0]-t.x)<65+RoutePlan.radius&&point[1]>t.y-22-RoutePlan.radius&&point[1]<t.y+12+RoutePlan.radius)}
function planRouteSegments(id){const path=RoutePlan.routes[id];return path.slice(1).map((b,i)=>({a:path[i],b}))}
function sameSegment(a,b){return a.a[0]===b.b[0]&&a.a[1]===b.b[1]&&a.b[0]===b.a[0]&&a.b[1]===b.a[1]||a.a[0]===b.a[0]&&a.a[1]===b.a[1]&&a.b[0]===b.b[0]&&a.b[1]===b.b[1]}
function routeCanAdvance(worker,next,others){return !others.some(other=>other!==worker&&Math.hypot(next[0]-other.x,next[1]-other.y)<RoutePlan.radius*2)}
const restaurantFleet=RoutePlan.homes.map((p,id)=>({id,x:p[0],y:p[1],phase:'idle',queue:[],path:null,step:0,segment:null,delay:0,wait:0,walking:false,dir:1,walkDistance:0}));
function dispatchRestaurantDelivery(id){const w=restaurantFleet[RoutePlan.owners[id]];if(w.table===id||w.queue.includes(id))return;w.queue.push(id);startRestaurantJob(w)}
function startRestaurantJob(w){if(w.path||w.phase==='serving'||!w.queue.length)return;w.table=w.queue.shift();w.path=RoutePlan.routes[w.table].map(p=>[...p]);w.step=1;w.delay=.2;w.phase='outbound'}
let fleetPrevious=0;
function restaurantFleetTick(now){const dt=Math.min((now-fleetPrevious)/1000||0,.04);fleetPrevious=now;
for(const w of restaurantFleet){w.walking=false;if(w.phase==='serving'){w.wait-=dt;if(w.wait<=0){w.path=[...RoutePlan.routes[w.table]].reverse().map(p=>[...p]);w.step=1;w.phase='return'}continue}if(!w.path)continue;if(w.delay>0){w.delay-=dt;continue}const target=w.path[w.step],dx=target[0]-w.x,dy=target[1]-w.y,d=Math.hypot(dx,dy),step=Math.min(d,RoutePlan.speed*dt),next=d?[w.x+dx/d*step,w.y+dy/d*step]:[...target];const seg={a:w.path[w.step-1],b:target};if(restaurantFleet.some(o=>o!==w&&o.segment&&sameSegment(seg,o.segment))||!routeCanAdvance(w,next,restaurantFleet))continue;{const facing=Math.abs(dx)>Math.abs(dy)?'side':dy>0?'front':'back';if(w.view!==facing)w.walkDistance=0;w.view=facing}w.segment=seg;w.x=next[0];w.y=next[1];w.walking=d>.1;if(w.walking)w.walkDistance+=step;if(Math.abs(dx)>.1)w.dir=dx<0?-1:1;if(d<=step+.01){w.segment=null;w.step++;if(w.step>=w.path.length){w.path=null;w.walking=false;if(w.phase==='outbound'){w.phase='serving';w.wait=1.2;finishSharedDelivery(w.table)}else{w.phase='idle';w.table=null;startRestaurantJob(w)}}}}
for(const w of restaurantFleet){const el=document.getElementById('route-worker-'+w.id);if(!el)continue;el.style.left=w.x/10+'%';el.style.top=w.y/6+'%';el.style.zIndex=String(Math.round(w.y));el.classList.toggle('carrying',w.phase==='outbound');const sprite=el.querySelector('.route-character');
if(!w.walking)w.walkDistance=0;
if(w.id===1){
 const views={front:{file:'emily-walk-front-guest-2.png',cols:2,phases:[0,1],distance:24},back:{file:'emily-walk-back-guest-2.png',cols:2,phases:[0,1],distance:24,offsets:[-1.46484375,2.63671875]},side:{file:'emily-walk-side-guest-3.png',cols:3,phases:[0,1,2,1],distance:16}};
 if(w.phase==='idle'&&!w.path){sprite.style.backgroundImage="url('assets/characters/emily-idle-standing.png?v=guest-style-1')";sprite.style.backgroundSize='100% 100%';sprite.style.backgroundPosition='0% 0%';sprite.style.transform='none'}
 else{const direction=w.view||'front',v=views[direction],frame=w.walking?v.phases[Math.floor(w.walkDistance/v.distance)%v.phases.length]:0;sprite.style.backgroundImage="url('assets/characters/"+v.file+"')";sprite.style.backgroundSize=(v.cols*100)+'% 100%';sprite.style.backgroundPosition=(frame*100/(v.cols-1))+'% 0%';sprite.style.transform=direction==='side'?'scaleX('+w.dir+')':direction==='back'?'translateX('+v.offsets[frame]+'%)':'none'}
}else{
 const views={"front":{"file":"franklin-walk-front-guest-2.png","cols":2,"phases":[0,1],"distance":24,"offsets":[1.26953125,1.26953125]},"back":{"file":"franklin-walk-back-guest-2.png","cols":2,"phases":[0,1],"distance":24,"offsets":[-0.390625,-0.390625]},"side":{"file":"franklin-walk-side-headmatched-3.png","cols":3,"phases":[0,1,2,1],"distance":16,"offsets":[5.46875,5.2734375,4.4921875]}};
 if(w.phase==='idle'&&!w.path){sprite.style.backgroundImage="url('assets/characters/franklin-idle-headmatched.png')";sprite.style.backgroundSize='100% 100%';sprite.style.backgroundPosition='0% 0%';sprite.style.transform='none'}
 else{const direction=w.view||'front',v=views[direction],frame=w.walking?v.phases[Math.floor(w.walkDistance/v.distance)%v.phases.length]:0;sprite.style.backgroundImage="url('assets/characters/"+v.file+"')";sprite.style.backgroundSize=(v.cols*100)+'% 100%';sprite.style.backgroundPosition=(frame*100/(v.cols-1))+'% 0%';sprite.style.transform=(direction==='side'?'scaleX('+w.dir+') ':'')+'translateX('+v.offsets[frame]+'%)'}
}
}

requestAnimationFrame(restaurantFleetTick)}
requestAnimationFrame(restaurantFleetTick);
