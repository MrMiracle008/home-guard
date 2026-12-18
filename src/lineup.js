function picker(){
 if(run||t)return;
 menu(null);pick.hidden=false;
 pick.innerHTML='<button class="navback">‹ 选关</button><button class="scout">怪物情报</button><strong>'+modeLine+'　选择守护伙伴</strong><div class="petStage"><nav class="roster"></nav><div class="heroPanel"></div></div>';
 pick.querySelector('.scout').onclick=()=>guide('intel');
 pick.querySelector('.navback').onclick=()=>{clickNote();leave()};
 const grid=pick.querySelector('nav'),card=pick.querySelector('.heroPanel');
 function spotlight(i){
  friendIndex=i;const [,name,h,cool,title,desc]=pets[i];
  grid.querySelectorAll('button').forEach((b,j)=>b.classList.toggle('chosen',roster[j]===i));
  card.style.setProperty('--accent',colors[i]);
  card.innerHTML='<div class="petVista"><canvas width="360" height="312"></canvas></div><h2>'+name+' <span>♥ '+h+'</span></h2><div class="petTag">'+title+'　'+(cool?'主动 · '+cool+'秒':'被动')+'</div><p>'+desc+'</p><button class="join">带它出战　▶</button>';
  displayHero=card.querySelector('canvas');paintPortrait(displayHero,i);
  card.querySelector('button').onclick=()=>{clickNote();displayHero=null;selectPet(i)}
 }
 for(const i of roster){
  const b=document.createElement('button');b.style.setProperty('--accent',colors[i]);
  b.innerHTML='<canvas></canvas><span>'+pets[i][1]+'</span>';
  paintPortrait(b.querySelector('canvas'),i);
  if(!LAB&&!save.collection.includes(i)){
   b.disabled=true;b.classList.add('lockedPet');b.title='到家园图鉴收集伙伴';
   b.querySelector('span').textContent='🔒 '+pets[i][1]
  }
  b.onclick=()=>{clickNote();spotlight(i)};grid.append(b)
 }
 const note=document.createElement('div');note.className='mapCard';note.innerHTML='<span>第 '+L+' 关</span>'+names[L].split(' ·')[0]+'<br>'+routes.length+' 个出怪口 · 6 波'+(!LAB&&save.collection.length<pets.length?'<br>图鉴收集伙伴':'');grid.append(note);
 spotlight(LAB||save.collection.includes(friendIndex)?friendIndex:2)
}


swap.textContent='换阵容';swap.onclick=()=>{if(towers.length){foot.textContent="请先出售已布置的建筑再换阵容";return}picker()};
function loadout(){
initTeam();
const poolTowers=poolNow(),slots=Math.min(limit,poolTowers.length),required=slots;
pick.hidden=false;pick.innerHTML='/*LAB*/<button class="navback modeLab">'+(chapterMode?'切换全解锁':'按关卡解锁')+'</button>/*END*/<button class="scout">怪物情报</button><strong>'+pets[pet][0]+' '+pets[pet][1]+' · '+modeLine+' · '+slots+' 槽</strong><div class="tipLine">'+(recommend()?'推荐 '+latest+' · '+hints[L]+'　可自由取消':previous()?'已恢复上次阵容 · 可自由更换':hard?'怪物强化　'+boostLine:'每波间隔 24～34 秒 · 清场后预告下一波')+'</div><div class="slots"></div><div class="grid"></div><div class="actions"><button>返回选动物</button>/*LAB*/<select id="waveLab" aria-label="起始波次"><option value="1">第 1 波起</option><option value="2">第 2 波起</option><option value="3">第 3 波起</option><option value="4">第 4 波起</option><option value="5">第 5 波起</option><option value="6">第 6 波起</option></select><select id="mobLab" aria-label="出怪类型"><option value="-1">原版出怪</option><option value="0">只出红帽菇</option><option value="1">只出疾风狐</option><option value="2">只出紫岩巨怪</option><option value="3">只出青羽蝠</option><option value="4">只出重甲飞龙</option></select><select id="fundLab" aria-label="初始圣水"><option value="1">99999 圣水</option><option value="0">原版圣水</option></select><label class="quick"><input type="checkbox" id="quick">技能速测</label>/*END*/<button>进入布阵</button></div>';
pick.querySelector('.scout').onclick=()=>guide('intel');
/*LAB*/if(progression)pick.querySelector('.modeLab').hidden=true;
pick.querySelector('.modeLab').onclick=()=>{
 chapterTesting=chapterMode=!chapterMode;
 if(chapterMode){

  rich=false;startWave=1;kindTest=-1;fastSkills=false
 }
 loadout()
};
/*END*/let [back,ok]=pick.querySelectorAll('.actions button');back.onclick=picker;ok.disabled=!deck.length;
if(L===4&&kindTest<0)pick.querySelector('.tipLine').textContent='翅膀标记表示能直接对空 · 试试先建箭塔或火法塔 · 可自由搭配';
/*LAB*/const fast=pick.querySelector('#quick');fast.checked=fastSkills;const tip=pick.querySelector('.tipLine'),initialTip=tip.textContent;
function showRate(){tip.textContent=fastSkills?'速测中 · 主动技能开场就绪，冷却 3～5 秒，鼹鼠每 3 秒开挖':initialTip}
fast.onchange=()=>{fastSkills=fast.checked;showRate()};showRate();
const w=pick.querySelector('#waveLab'),m=pick.querySelector('#mobLab'),f=pick.querySelector('#fundLab');
if(progression)w.disabled=m.disabled=f.disabled=fast.disabled=true;
w.value=startWave;m.value=kindTest;f.value=+rich;
w.onchange=()=>startWave=+w.value;m.onchange=()=>kindTest=+m.value;f.onchange=()=>rich=f.value==='1';
/*END*/ok.onclick=()=>{progress().teams[teamKey()]={deck:deck.slice(),pet};persist();ready=initialReady();nextDig=fastSkills?2:16;money=baseMoney;prepareTest();sound();music(true);[72,76,79].forEach((n,i)=>tone(n,.32,.065,i*.085));pick.hidden=true;foot.textContent=pets[pet][1]+'　｜　'+deck.join(' · ')+'　｜　点击＋建造'};
for(let j=0;j<slots;j++){let b=document.createElement('button');b.textContent=deck[j]?deck[j]+' ×':'＋';b.onclick=()=>{deck.splice(j,1);loadout()};pick.querySelector('.slots').append(b)}
poolTowers.forEach(k=>{let i=list.indexOf(k);let b=document.createElement('button'),idx=deck.indexOf(k);b.innerHTML='<strong class="name">'+k+'</strong>'+(tips[i]||'每秒 3 圣水')+'<small>💧 '+types[k].cost+'</small>';let art=document.createElement('canvas');art.width=160;art.height=166;let ctx=art.getContext('2d');ctx.scale(2,2);miniature(ctx,{kind:k,level:1},40,54);b.prepend(art);b.className=idx>=0?'held':'';
if(L===4&&k!=='采集器'&&!groundOnly.has(k)&&k!=='X连弩')b.classList.add('airReady');if(recommend()&&k===latest)b.className+=' suggested';b.disabled=idx<0&&deck.length===required;b.onclick=()=>{if(idx>=0)deck.splice(idx,1);else deck.push(k);loadout()};pick.querySelector('.grid').append(b)})}

let aim=null,carrots=0,seeds=0,shield=-2,nextDig=16,dig=null,honey=null,roll=null,rewind=-5,performed=-10;
const clamp=z=>Math.min(1,Math.max(0,z)),mix=(a,b,f)=>a+(b-a)*f;
const moving=e=>e.back&&t<e.back.end,bubbled=e=>e.bubble>t&&t>=e.bubble-8,ground=e=>e.k!==3||bubbled(e);
const beatBonus=()=>[0,3,6,8,10,11,12][Math.min(6,new Set(towers.filter(a=>a.kind!=='采集器').map(a=>a.kind)).size)];
const freePad=p=>!obstacles.some(o=>dist(o,p)<1)&&!towers.some(a=>dist(a,p)<1);
const sourceOK=a=>a&&!a.mirror&&!a.carry&&(pet===5||a.kind!=='采集器'&&!a.shift);
function closestRoad(p){
 let gap=Infinity,spot;
 for(const path of routes)for(let i=1;i<path.length;i++){
  let [u,v]=path[i-1],dx=path[i][0]-u,dy=path[i][1]-v;
  const f=clamp(((p.x-u)*dx+(p.y-v)*dy)/(dx*dx+dy*dy||1));
  const q={x:u+dx*f,y:v+dy*f};if(dist(p,q)<gap){gap=dist(p,q);spot=q}
 }
 return gap<=52?spot:null
}
