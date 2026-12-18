function frame(now){if(pausePanel){last=now;raf=requestAnimationFrame(frame);return}let dt=Math.min(.05,(now-last)/1000);last=now;artTime+=dt;if(!pick.hidden&&displayHero){
 const g=displayHero.getContext('2d');g.clearRect(-60,-62,120,104);g.save();g.translate(0,-1.5*Math.sin(artTime*3));petArt(g,friendIndex,artTime);g.restore()
} if(!started&&pick.hidden)previewTime+=dt;if(won||!alive)for(let i=shots.length-1;i>=0;i--){shots[i].life-=dt*(mult===2?1.45:1);if(shots[i].life<=0)shots.splice(i,1)}if(run&&!draft&&!aim&&!coachPanel)update(dt*mult);else if((won||!alive)&&t-breath<flight+trailTime)breath-=dt;draw();checkLessons();raf=requestAnimationFrame(frame)}
const lobby=document.querySelector('#lobby');
function paintPortrait(canvas,i){canvas.width=240;canvas.height=208;let g=canvas.getContext('2d');g.scale(2,2);g.translate(60,62);petArt(g,i,0)}

// Share battle portraits and combat data with the field guide.
function portrait(canvas,tower,id,known,level=1){
 canvas.width=canvas.height=300;
 const g=canvas.getContext('2d'),old=x;
 g.save();g.translate(150,150);
 try{
  if(tower){g.scale(3.12,3.12);miniature(g,{kind:unlock[id],level},0,20)}
  else{
   x=g;
   if(id>=5&&id<=7){g.scale(2.6,2.6);bossArt({x:0,y:6},(id-4)*5)}
   else{g.scale(4.15,4.15);critter({x:0,y:4,k:id===8?2:id,dragon:id===4,skeleton:id===9,lane:0})}
  }
 }finally{x=old;g.restore()}
 if(!known){g.globalCompositeOperation='source-in';g.fillStyle='#3c3752';g.fillRect(0,0,300,300);g.globalCompositeOperation='source-over'}
}
const towerNotes={
 '加农炮':'对地单体重击，适合打厚血怪和清障。',
 '箭塔':'高塔射程远。降塔后射程 4 格，单次伤害提高至 ',
 '火法塔':'灼烧持续 6 秒，每秒损失最大生命的 3%。',
 '冰法塔':'冻伤 4 秒，移动与攻击速度降低 30%。',
 'X连弩':'默认只对地。切换地空模式后射程 5 格，伤害不变。',
 '地狱塔':'单头优先首领，每秒增加一档伤害，9 秒封顶。三头射程 4.5 格，每束伤害 ',
 '巨型之塔':'优先最大生命最高的地面怪，百分比伤害上限 ',
 '电法塔':'最多命中 4 只。每跳不超过 2.5 格，伤害递减 30%。',
 '激光炮':'直线贯穿全图，只伤害地面怪。沿途障碍物受到 150% 伤害。',
 '炸弹塔':'对地爆炸，伤害向外递减，边缘为中心伤害的 70%。',
 '特斯拉电磁塔':'只电击地面怪。先扣血再麻痹，8 秒内再命中只扣血。',
 '防空火箭':'优先当前生命最高的空中怪物，同血量选最近目标。',
 '空中炸弹发射器':'向空中怪群投弹，只伤害爆炸范围内的空中目标。',
 '回旋镖发射器':'飞出 6 格后沿原路返回，往返各命中一次。收回后短暂冷却。',
 '采集器':'占用一个建筑卡槽，每局最多建造 3 座。'
};
const mobNotes=['沿道路成群前进。','移动迅速，容易冲过短射程防线。','行动缓慢，生命较高。','沿道路飞行，避开纯对地攻击。','厚甲空军，生命随关卡和波次提高。','半血以下狂暴，移速提高 35%，攻击速度提高 40%。','击败后分裂出 2 只小石头人。','出场 3 秒后首次召唤，之后每 5 秒召唤 3 只小骷髅，场上最多 12 只。','由戈仑石人分裂产生。','由女巫召唤，成群推进。'];
const num=n=>+n.toFixed(2);
function statRows(rows,note){
 return '<div class="fields">'+rows.map(([k,v])=>'<div><small>'+k+'</small>'+v+'</div>').join('')+'</div><p>'+note+'</p>'
}
function towerInfo(id,lv){
 const k=unlock[id],q=types[k],cost=lv?Math.round(q.cost*(lv===1?.7:1.2)):q.cost;
 let note=towerNotes[k],rows=[[lv?'升级消耗':'建造消耗',cost+' 圣水']];
 if(k==='采集器')return statRows([...rows,['生产速度','3 圣水/秒']],note);
 let dmg=num(q.damage*(1+.35*lv)),rate=q.rate/(1+.25*lv);
 if(k==='箭塔')note+=num(700*(1+.35*lv))+'。';
 if(k==='地狱塔'){dmg=45*(1+.25*lv)+'～'+450*(1+.25*lv);note+=75*(1+.25*lv)+'。'}
 if(k==='巨型之塔'){dmg=(550+lv*90)+' + '+(9+lv)+'% 最大生命';note+=(3000+300*lv)+'。'}
 if(k==='特斯拉电磁塔'){dmg=[550,720,900][lv];rate=1;rows.push(['电圈伤害',pulseDamage[lv]],['电圈间隔',pulseDelay[lv]+' 秒']);note+=' 麻痹 '+pulseHold[lv]+' 秒，增伤 '+Math.round((pulseAmp[lv]-1)*100)+'%。'}
 if(k==='回旋镖发射器')rate+=2.4;
 rows.push(['攻击目标',groundOnly.has(k)?'仅地面':airOnly.has(k)?'仅空中':k==='X连弩'?'对地 / 地空':'地面和空中'],['射程',num(q.range/35)+' 格'],['攻击间隔',num(rate)+' 秒'],[k==='地狱塔'?'单头每次伤害':'每次伤害',dmg]);
 if(q.aoe)rows.push(['爆炸半径',num(q.aoe/35+lv*.25)+' 格']);
 return statRows(rows,note)
}
function mobInfo(id,group,level,queryHard){
 const samples=group?group.hp:id<5?[mobStats(id,1,level,queryHard)[0],mobStats(id,6,level,queryHard)[0]]:[mobStats(id,1,level,queryHard)[0]];
 const [,speed,d,r]=mobStats(id,1,level,queryHard),min=Math.min(...samples),max=Math.max(...samples);
 return statRows([['生命值',min===max?min:min+'～'+max],['移速',num(speed/35)+' 格/秒'],['每秒伤害',num(d)],['击败奖励',r+' 圣水']],mobNotes[id])
}
function lineup(){
 const groups=new Map();
 function add(id,w){if(!groups.has(id))groups.set(id,{n:0,hp:[]});let o=groups.get(id);o.n++;o.hp.push(mobStats(id,w)[0])}
 schedule.forEach((e,j)=>{const w=1+Math.floor(j/count);if(w>=startWave)add(kindTest<0?(e.dragon?4:e.k):kindTest,w)});
 if(kindTest<0&&bossId!=null)add(bossId,waves);
 return groups
}

// All pointers use the same 1080 × 600 playfield as the battle canvas.
const learned=save.lessons??={};
let coachPanel=null,teaching=false,tourClock=0;
function remember(k){learned[k]=true;persist()}
function closeTip(){coachPanel?.remove();coachPanel=null}
function bounds(el){
 const a=el.getBoundingClientRect(),r=main.getBoundingClientRect();
 return [(a.left+a.width/2-r.left)*1080/r.width,(a.top+a.height/2-r.top)*600/r.height,a.width*1080/r.width+10,a.height*600/r.height+10]
}
function tip(title,body,boxes=[],next='知道啦',done=()=>{},skip=null,position){
 closeTip();
 const el=coachPanel=document.createElement('div');
 el.className='coach';
 const [cx,cy]=position||(boxes.length?[540,boxes[0][1]<300?466:134]:[540,300]);
 el.innerHTML='<div class="talk" style="left:'+cx/10.8+'%;top:'+cy/6+'%"><canvas></canvas><div><strong>'+title+'</strong><p>'+body+'</p><div class="responses">'+(skip?'<button class="pass">跳过</button>':'')+(next?'<button class="accept">'+next+'</button>':'<span>点一点发光的地方</span>')+'</div></div></div>';
 main.append(el);paintPortrait(el.querySelector('canvas'),2);
 function end(fn){if(coachPanel!==el)return;closeTip();clickNote();fn()}
 if(skip)el.querySelector('.pass').onclick=()=>end(skip);
 if(next)el.querySelector('.accept').onclick=()=>end(done);
 for(const [x,y,w=86,h=86] of boxes){
  const ring=document.createElement(next?'div':'button');ring.className='beamRing';
  ring.style.cssText='left:'+x/10.8+'%;top:'+y/6+'%;width:'+w/10.8+'%;height:'+h/6+'%';
  if(!next){ring.setAttribute('aria-label',title);ring.innerHTML='<i style="'+(y>440?'bottom:74%;transform:rotate(180deg)':'top:78%')+'"><svg viewBox="0 0 46 54" width="100%" aria-hidden="true"><g stroke="#713613" stroke-width="3" stroke-linejoin="round"><path fill="#fff8db" d="M14 42 4 29 Q1 21 9 23 L15 28 V7 C15 0 24 0 24 7 V19 Q30 14 32 21 Q38 18 39 25 Q46 25 42 35 L38 44 Z"/><path d="M13 41 H39 Q43 41 41 50 H14 Q10 50 13 41" fill="#ffc542"/></g></svg></i>';ring.onclick=()=>end(done)}
  el.append(ring)
 }
}
function flags(n){
 const active=new Set(schedule.slice(n*count,(n+1)*count).map(e=>e.route));
 return routes.flatMap((r,i)=>active.has(i)?[flagBounds(r)]:[])
}
function routeTip(n){
 const entrants=flags(n);
 const ids=routes.flatMap((r,i)=>entrants.some(f=>f[0]===flagBounds(r)[0]&&f[1]===flagBounds(r)[1])?[i+1]:[]);
 const text='第 '+(n+1)+' 波从 '+ids.join('、')+' 号口来。';
 const key=started?'forecast':'fork';
 tip(started?'下一波，看这里！':'有好几个出怪口！',text+(started?'每波入口可能变化。看旗子旁的虚影，没虚影的入口这波不出怪。':'认准旗子旁的怪物虚影，跟着它看路线。试试在路口汇合处建塔！'),entrants,'知道啦',()=>remember(key),null,[540,300])
}
function airLesson(){
 const scout=pick.querySelector('.scout');
 tip('月光营地 · 空军来了！','有些怪物会飞！点「怪物情报」，先找出本关的空中怪物。',[bounds(scout)],'',()=>{
  scout.click();
  const book=main.querySelector('.fieldbook'),tile=book.querySelector('.airTile');
  tip('别让它飞过去！','带翅膀标记的是空军。箭塔、火法塔能打到它们，加农炮和炸弹塔只能打地面。',[bounds(tile)],'去搭配阵容',()=>{
   remember('air');book.querySelector('.exit').click()
  },null,[540,119])
 },()=>remember('air'))
}

function intelTip(){
 const scout=pick.querySelector('.scout');
 tip('出发前，先看看对手','点右上角的「怪物情报」，看看这一关要面对哪些怪物。',[bounds(scout)],'',()=>{
  scout.click();
  const info=main.querySelector('.fieldbook');
  tip('搭配合适的防御塔','左边的数字是出场数量，下方是地面和空中占比。有空军时，记得带上能对空的塔！点头像还能查看详情。',[bounds(info.querySelector('.folio .hint'))],'查看情报',()=>remember('intel'),null,[540,145])
 },()=>remember('intel'))
}
function welcome(){
 
 tip('你好，我是森林兔！','要和我一起试试吗？用加农炮守住第一关，学会建塔、升级和收集圣水。',[],'跟我学',beginTour,()=>remember('intro'))
}
function beginTour(){
 remember('intro');teaching=true;
 selectPet(2);deck=['加农炮'];pick.hidden=true;money=baseMoney;prepareTest();music(true);draw();
 const skip=replay?backToHelp:()=>{teaching=false;menu(null);foot.textContent='点击＋建塔 · 点击怪物集火'};
 const pad=pads[1],at=[[pad.x,pad.y,85,80]];
 function press(p){
  const r=c.getBoundingClientRect();
  c.onpointerdown({clientX:r.left+p.x*r.width/1080,clientY:r.top+p.y*r.height/600})
 }
 const stages=[
  ()=>['守护森林兔','怪物走到我身边会一直攻击我。只要守住 6 波，还有生命就能过关！',[[994,408,134,150]],'看路线'],
  ()=>['跟着虚影走','旗子旁的虚影告诉你下一波从哪里来。布阵时，跟着虚影看路线吧！',flags(0),'去建塔'],
  ()=>['点一下建筑平台','看，路边的「＋」可以建塔。这里能打到上下两段道路。',at,'',()=>press(pad)],
  ()=>['造一座加农炮','点加农炮，花 140 滴圣水建造。开战前出售建筑会全额返还圣水。',[bounds(ui.firstElementChild)],'',()=>ui.firstElementChild.click()],
  ()=>['准备迎战！','准备好了吗？点击开战，看看加农炮怎样保护我。',[bounds(go)],'',()=>go.click()],
  ()=>['再点一下加农炮','我们还有圣水！点刚建好的炮塔，打开它的操作菜单。',at,'',()=>press(pad)],
  ()=>['让炮塔变强','点击升级，看看二级加农炮的新模样！攻击塔最高可以升到三级。',[bounds(ui.firstElementChild)],'',()=>ui.firstElementChild.click()],
  ()=>['收集更多圣水','点击紫瓶，射程内的加农炮就会转火。打碎它能拿到 300 滴圣水。',[[pads[0].x,pads[0].y,82,83]],'',()=>press(pads[0])],
  ()=>[replay?'紫瓶打碎啦！':'接下来交给你啦！','清障时想改打怪物，直接点它就行。用赚到的圣水多建几座炮塔，保护好我哦！',[],replay?'查看星级规则':'继续迎战']
 ];
 function step(i){
  const [title,body,boxes,label,act]=stages[i]();
  tip((i+1)+' / 9　'+title,body,boxes,label,()=>{
   act?.();
   if(i===4){if(replay)watch(2.4,resumeTour);else tourClock=performance.now();return}
   if(replay&&i===7){
    for(let n=0;n<500&&focus?.obstacle;n++)update(.05);
    draw()
   }
   if(i===8){teaching=false;if(replay)complete('守完 6 波就能过关。生命超过 40% 得两星，超过 80% 得三星。');return}
   step(i+1)
  },skip)
 }
 resumeTour=()=>step(5);step(0)
}
let resumeTour;
function checkLessons(){
 if(waiting){waiting();return}
 if(replay&&!teaching)return;
 if(coachPanel||draft||!alive||won||aim||!pick.hidden||!lobby.hidden)return;
 if(teaching){
  if(tourClock&&performance.now()-tourClock>2400){tourClock=0;resumeTour()}
  return
 }
 if(!hard&&run&&!learned.active&&pets[pet][3]&&!blocked()&&!place&&skill.hidden){
  tip('主动技能准备好了！','点右边的伙伴查看技能，再点「发动技能」。部分技能还需要选择位置。',[[994,410,122,142]],'知道啦',()=>remember('active'));return
 }
 if(hard||routes.length<2||place||!skill.hidden)return;
 if(!started&&!learned.fork)routeTip(startWave-1);
 else if(started&&run&&!learned.forecast&&wave<waves&&spawn>=wave*count)routeTip(wave)
}
const lessons=[
 ['基础教学','从建塔到清障',1,2],
 ['怪物情报','看懂地空比例',9,1],
 ['出怪口预判','跟着虚影找入口',3,0],
 ['形态切换','试试高低箭塔',1,1],
 ['魔法祭坛','储存并发动祝福',4,8],
 ['主动技能','释放烈焰奔袭',1,3]
];
function reviewMenu(){
 const el=document.createElement('div');el.className='fieldbook review';
 el.innerHTML='<div class="binding"><button class="exit">‹ 返回帮助</button><h2>教学回顾</h2><div class="courses">'+lessons.map(([name,desc])=>'<button><canvas></canvas><span>'+name+'<small>'+desc+'</small></span></button>').join('')+'</div><div class="hint">自由练习 · 无需解锁 · 不影响存档和星数</div></div>';
 main.append(el);
 el.querySelector('.exit').onclick=()=>{clickNote();el.remove()};
 el.querySelectorAll('.courses button').forEach((b,i)=>{
  const art=b.querySelector('canvas');
  if(i===4)art.outerHTML='<svg width="11cqw" viewBox="0 0 96 96" aria-hidden="true"><g stroke="#293b66" stroke-linejoin="round" stroke-width="4"><ellipse cx="48" cy="77" rx="36" ry="12" fill="#5067ac"/><ellipse cx="48" cy="70" rx="36" ry="12" fill="#94eeff"/><path d="M48 6 24 37 48 66 72 37Z" fill="#378bff"/><path d="M48 21 53 32 64 37 53 42 48 53 43 42 32 37 43 32Z" fill="#fff9d4" stroke-width="2"/></g></svg>';
  else if(i===3)portrait(art,true,1,true);
  else if(i===1||i===2)portrait(art,false,i===1?3:0,true);
  else paintPortrait(art,lessons[i][3]);
  b.onclick=()=>{clickNote();start(lessons[i][2],'play',i+1)}
 })
}
function backToHelp(){start(1,'home');main.querySelector('.helpLink').click()}
function complete(text){
 run=false;closeTip();teaching=false;waiting=null;
 const el=document.createElement('div');el.className='coach passed';
 el.innerHTML='<div class="talk"><canvas></canvas><div><strong>✦ '+lessons[replay-1][0]+' · 练习完成</strong><p>'+text+'</p><div class="responses"><button class="backHelp">返回帮助</button><button class="accept">再试一次</button></div></div></div>';
 main.append(el);coachPanel=el;
 paintPortrait(el.querySelector('canvas'),replay===6?3:2);
 el.querySelector('.backHelp').onclick=backToHelp;
 el.querySelector('.accept').onclick=()=>{clickNote();start(L,'play',replay)};
 [72,76,79,84].forEach((n,i)=>tone(n,.23,.05,i*.09))
}
let waiting=null;
function watch(seconds,done){
 const shield=document.createElement('div');shield.className='practiceWatch';
 shield.innerHTML='<button>‹ 返回帮助</button>';main.append(shield);
 shield.firstChild.onclick=backToHelp;
 const end=t+seconds;
 waiting=()=>{if(t>=end){waiting=null;shield.remove();done()}}
}
function practice(){
 const ask=(title,body,boxes,label,fn,pos)=>tip(title,body,boxes,label,fn,backToHelp,pos);
 const touch=(title,body,box,fn,pos)=>ask(title,body,[box],'',fn,pos);
 if(replay===1)return beginTour();
 if(replay===2){
  const scout=pick.querySelector('.scout');
  return touch('先看看对手','点击「怪物情报」，看看这关有没有空军。',bounds(scout),()=>{
   // Reveal one example only inside this temporary practice save.
   if(!save.seen.includes(3))save.seen.push(3);
   scout.click();
   const book=main.querySelector('.fieldbook'),hint=book.querySelector('.folio .hint');
   ask('先读地空比例','看左下方的统计。空中占比越高，越要为防空留出位置。',[bounds(hint)],'看看空军',()=>{
    const ids=[...lineup().keys()],idx=ids.indexOf(3);
    const b=book.querySelectorAll('.tiles button')[idx];
    touch('查看空中怪物','点亮框里的头像。头像右上角的数字表示数量，还没遇到的怪物会显示剪影。',bounds(b),()=>{
     b.click();ask('别忘了防空','这关有空军。别只带加农炮，试试加上箭塔或防空火箭。',[],'记住了',()=>complete('出发前先看地空比例，再按怪物种类搭配防御塔。'),[540,466])
    },[540,125])
   },[540,130])
  })
 }
 selectPet(replay===6?3:2);pick.hidden=true;prepareTest();swap.hidden=true;music(true);
 foot.textContent='自由练习 · '+lessons[replay-1][0];
 if(replay===3){
  draw();
  ask('第一波从哪里来？','留意旗子旁的怪物虚影。布阵时，虚影会沿着道路走到伙伴身边。',flags(0),'看下一波',()=>{
   started=run=true;wave=1;spawn=count;t=21;clearedAt=t;msg();draw();
   const boxes=flags(1);
   touch('找找新亮起的入口','第一波结束啦！点一下这次新出现虚影的出怪口。',boxes.find(b=>!flags(0).some(f=>f[0]===b[0]&&f[1]===b[1]))||boxes[0],()=>{
    ask('两个方向都要守','第二波的两个旗子旁都有虚影。试试把塔建在两条路汇合的地方。',boxes,'学会了',()=>complete('每波的出怪口可能不同。看旗子旁的虚影，就知道该守哪里。'))
   },[540,300])
  },[540,300]);return
 }
 if(replay===4){
  const a={...pads[1],kind:'箭塔',level:1,clock:0,invest:types.箭塔.cost,freeUntil:5};
  towers.push(a);draw();
  touch('点一下高箭塔','高箭塔能看得更远。点它看看攻击范围。',[a.x,a.y-14,88,108],()=>{
   menu(a,a);draw();
   const lower=[...ui.children].find(b=>b.textContent==='降低');
   touch('试试低箭塔','注意白色射程圈。高箭塔射程约 6.3 格，每箭 450 伤害。点击「降低」。',bounds(lower),()=>{
    lower.click();menu(a,a);draw();
    ask('射程变小，威力变大','低箭塔射程 4 格，每箭 700 伤害。布阵时能立即切换，战斗中新建的塔前 5 秒也能立即切换。',[[a.x,a.y,280,280]],'学会了',()=>complete('远处补漏用高箭塔，近处集中火力用低箭塔。超过切换宽限期后，切换需停火 2 秒。'),[540,473])
   })
  });return
 }
 started=run=true;ready=0;msg();
 if(replay===5){
  const altar=obstacles.find(o=>o.k===2);
  draw();
  touch('找到魔法祭坛','点蓝色水晶，让防御塔集火。练习中我们直接击破它，看看里面藏着什么！',[altar.x,altar.y,88,90],()=>{
   hit(altar,altar.hp);choices=[0,9,17];offer();draw();
   const line=document.createElement('div');line.className='giftPractice';
   line.innerHTML='任选一个祝福，先存起来。<button>返回帮助</button>';main.append(line);
   line.querySelector('button').onclick=backToHelp;
   for(const b of panel.querySelectorAll('button')){
    b.onclick=()=>{
     line.remove();selectGift(b.opt);draw();
     touch('现在才发动','最多存两个祝福。点击右上角的「'+pool[b.opt][0]+'」，亲手发动它！',bounds(slotBar.firstChild),()=>{
      slotBar.firstChild.click();draw();
      watch(1.5,()=>complete(pool[b.opt][0]+'已发动！'+(pool[b.opt][2]?'小数字表示剩余秒数。':'即时祝福立刻生效。')+'储存时不会消耗持续时间。'))
     })
    }
   }
  });return
 }
 // Use the live wave and real skill hit test, with the cooldown ready for practice.
 for(let i=0;i<260;i++)update(.05);
 draw();
 touch('喷火龙准备好啦','点右边的喷火龙，看看它的主动技能。练习时已经帮你充好能量了！',[994,409,124,142],()=>{
  menu(null);skill.hidden=false;draw();
  touch('释放烈焰奔袭','点「发动技能」，看看火龙怎样沿着道路一路飞到出怪口！',bounds(cast),()=>{
   cast.click();draw();watch(flight+1,()=>complete('火龙经过怪物时才会造成伤害和灼烧。再用一次前，要等 45 秒冷却。'))
  },[335,172])
  coachPanel.querySelector('i').style.left='90%'
 })
}

function manual(){
 const pages=[
 ['基础操作','第一次守护家园','选择伙伴和防御塔，点道路旁的「＋」建塔。准备好后点击开战。','每关 6 波。绿条显示出怪进度，蓝条倒数，红条表示首领波。点波次暂停，点 1× 加速。切到后台会自动暂停。'],
 ['建筑与升级','把圣水用在刀刃上','点塔看升级前后的基础属性，绿色表示提升。攻击塔最高三级，采集器每秒生产 3 滴圣水。布阵时出售全额返还，开战后返还七成。','部分塔可切换模式。开战前或战斗中新建的前 5 秒可立即切换，之后切换需停火 2 秒。'],
 ['怪物与索敌','认准出怪口的虚影','选伙伴或选塔时，点右上角「怪物情报」查看地空比例和数量。布阵时虚影会沿路前进。','本波出怪结束后，有虚影的旗子才会在下一波出怪。点怪物集火，再点同一目标恢复自动索敌。'],
 ['障碍物与圣水','清障与宝箱奖励','击败怪物赚圣水。点障碍物集火，再点一次取消。紫瓶、果树送圣水，祭坛送祝福。','宝箱有 '+chestHP+' 生命。从已解锁且能攻击本关怪物的塔中等概率抽一座，不限阵容，不含采集器。<br>'+chestText],
 ['小动物与技能','每个伙伴都不一样','战斗中点击伙伴查看技能。被动技能自动触发，主动技能要在冷却结束后点击发动，有的还需选择位置。','在家园图鉴查看技能，试试为不同的关卡搭配不同的伙伴。'],
 ['祭坛与祝福','把好运留到关键时刻','击破祭坛，从三个祝福中选一个。最多储存两个，点击右上角的图标才会发动。','储存中和生效中的祝福不会重复抽到。小数字表示剩余秒数。家园图鉴里能查到全部通用祝福。'],
 ['星级与解锁','多保护一点，多得一颗星','通关得一星，剩余生命超过 40% 得两星，超过 80% 得三星。重玩只保留最高星数。','普通通关可解锁下一关及本关困难模式，前 14 关还能解锁新建筑。每累计 10 星可自选一位伙伴。']
 ];
 const el=document.createElement('div');el.className='fieldbook manual'+(pausePanel?' pausedHelp':'');
 el.innerHTML='<div class="binding"><button class="exit">‹ 主菜单</button><h2>家园守护手册</h2><div class="chapters"><div class="topics">'+pages.map(([name],i)=>'<button>'+['🎯','🏰','🚩','💧','🐾','✨','⭐'][i]+'　'+name+'</button>').join('')+'</div><div class="leaf"><canvas></canvas><strong></strong><p></p><p></p><button class="againTour">▶ 教学回顾</button></div></div></div>';
 main.append(el);
 el.onclick=e=>{if(e.target.closest('button'))clickNote()};
 el.querySelector('.exit').onclick=()=>el.remove();
 if(pausePanel){
  el.querySelector('.exit').textContent='‹ 返回暂停';
  el.querySelector('.againTour').disabled=true
 }else el.querySelector('.againTour').onclick=reviewMenu;
 const tabs=el.querySelectorAll('.topics button');
 function read(i){
  tabs.forEach((b,j)=>b.setAttribute('aria-pressed',j===i));
  paintPortrait(el.querySelector('canvas'),[2,6,3,10,9,8,4][i]);
  el.querySelector('strong').textContent=pages[i][1];
  el.querySelectorAll('p').forEach((p,j)=>p.innerHTML=pages[i][j+2])
 }
 tabs.forEach((b,i)=>b.onclick=()=>read(i));read(0)
}

function guide(mode='choose',rewardId){
 const panel=document.createElement('div');
 panel.className='fieldbook';
 main.append(panel);
 panel.onclick=ev=>{if(ev.target.closest('button'))clickNote()};
 function page(title,body,exit='关闭'){
  panel.innerHTML='<div class="binding"><button class="exit">'+exit+'</button><h2>'+title+'</h2>'+body+'</div>';
  panel.querySelector('.exit').onclick=()=>panel.remove()
 }
 function choosePage(){
  page('家园图鉴','<div class="shelves"><button><canvas></canvas>守护动物<small>收集伙伴 · '+save.collection.length+' / '+pets.length+'</small></button><button><canvas></canvas>防御建筑<small>通关收录 · '+(unlock.filter((_,i)=>collected(i)).length)+' / 15</small></button><button><canvas></canvas>入侵怪物<small>战斗中遇见 · '+save.seen.length+' / 10</small></button><button class="blessShelf">'+badge(3)+'祝福图鉴<small>已收录 '+pool.filter((_,i)=>bookUnlocked(i)).length+' / '+pool.length+'</small></button></div><div class="hint">测试版可使用全部动物和建筑，图鉴单独记录收集进度</div>');
  panel.querySelectorAll('.shelves button').forEach((b,i)=>{
   if(i===3){b.onclick=giftBook;return}if(i===0)paintPortrait(b.querySelector('canvas'),2);else portrait(b.querySelector('canvas'),i===1,i===1?1:0,true);
   b.classList.toggle('ping',!![credits(),save.unread.tower.length,save.unread.mob.length][i]);
   b.onclick=()=>i===0?animals():browse(i===1?'tower':'mob')
  })
 }
 function giftBook(){
  const tips=['在怪群进入密集火力区时发动效果最佳。','在多座塔同时开火时发动效果最佳。','让弯道旁的塔同时照顾两段道路。','高攻速塔能更频繁地尝试暴击。','建有群攻塔才会抽到。怪群聚拢时发动效果最佳。','在怪群刚进入射程时发动效果最佳。','在伙伴遭到围攻时发动效果最佳。','在强敌进入多座塔的射程时发动效果最佳。','还有怪物待出场才会抽到。下一群出场前发动效果最佳。','在怪群即将包围伙伴时发动效果最佳。','在大批残血怪物即将倒下时发动效果最佳。','攒足圣水，准备集中建塔或升级时发动效果最佳。','满血时不会抽到。接近三星线时可以用它补血。','在伙伴即将遭到集中攻击时发动效果最佳。','在大批高血量怪物进入射程时发动效果最佳。','在首领和随从同时在场时发动效果最佳。','有低级攻击塔才会抽到。多座二级塔一起强化最划算。','还差一点圣水就能补塔时，立刻发动。'];
  const all=pool.map((_,i)=>i).filter(bookUnlocked);
  page('祝福图鉴','<div class="giftPages"><div><div class="giftTabs"></div><div class="giftGrid"></div></div><div class="giftDetail"></div></div><div class="giftHelp">击破魔法祭坛（三选一） · 最多储存 2 个祝福 · 点击战场中的祝福图标发动</div>','‹ 分类');
  panel.querySelector('.exit').onclick=choosePage;
  const nav=panel.querySelector('.giftTabs'),grid=panel.querySelector('.giftGrid'),detail=panel.querySelector('.giftDetail');
  function show(i){
   for(const b of grid.children)b.setAttribute('aria-pressed',+b.dataset.id===i);
   const [name,effect,duration]=pool[i],ch=giftChapter(i);
   detail.innerHTML='<small>'+titles[groups.findIndex(g=>g.includes(i))]+' · '+(ch===1?'全章节通用':'第 '+ch+' 章起')+'</small>'+badge(i)+'<strong>'+name+'</strong><span>'+effect+'</span><b>'+(duration?'持续 '+duration+' 秒':'立即生效')+'</b><p>'+tips[i]+'</p>';
  }
  const lists=[all,...groups.map(g=>g.filter(bookUnlocked))];
  nav.innerHTML=lists.map((g,i)=>'<button>'+['全部',...titles][i]+' '+g.length+'</button>').join('');
  function filter(k){
   [...nav.children].forEach((b,i)=>b.setAttribute('aria-pressed',k===i));
   grid.innerHTML=lists[k].map(i=>'<button data-id="'+i+'">'+badge(i)+pool[i][0]+'</button>').join('');
   grid.scrollTop=0;
   for(const b of grid.children)b.onclick=()=>show(+b.dataset.id);
   show(lists[k][0]);
  }
  [...nav.children].forEach((b,i)=>b.onclick=()=>filter(i));filter(0);
 }

 function animals(selected=2){
  page('守护动物','<div class="spread"><div class="folio"><div class="tiles companions"></div><div class="hint">每累计 10 星可收集一位伙伴 · 第一章满星再送一位<br>可收集 '+credits()+' 位 · {{pets}}</div></div><div class="profile"></div></div>','‹ 分类');
  panel.querySelector('.exit').onclick=choosePage;
  const grid=panel.querySelector('.tiles'),detailBox=panel.querySelector('.profile');
  pets.forEach(([,name,h,cool,title,desc],i)=>{
   const b=document.createElement('button'),owned=save.collection.includes(i);
   b.innerHTML='<canvas></canvas><span>'+name+'</span><small>'+(owned?'已收集':credits()?'可收集':'未收集')+'</small>';
   if(!owned&&credits())b.className='ping';
   grid.append(b);paintPortrait(b.querySelector('canvas'),i);
   function view(){
    grid.querySelectorAll('button').forEach(el=>el.classList.toggle('lit',el===b));
    detailBox.innerHTML='<canvas></canvas><h3>'+name+'</h3><div class="rank">'+title+'</div>'+statRows([['生命值',h],['技能',cool?'主动 · '+cool+' 秒':'被动']],desc)+(!owned&&credits()?'<button>收集这位伙伴</button>':'');
    paintPortrait(detailBox.querySelector('canvas'),i);
    if(!owned&&credits())detailBox.querySelector('button').onclick=()=>{
     if(credits()&&!save.collection.includes(i)){save.collection.push(i);persist();refreshNews();animals(i)}
    }
   }
   b.onclick=view;if(i===selected)view()
  })
 }
 function detail(tower,id,known,group,lv=0,level=group?L:([5,10,15,10,15][id-5]||15),queryHard=hard){
  const el=panel.querySelector('.profile'),name=tower?unlock[id]:mobNames[id];
  const heading=known?(name==='采集器'?'圣水采集器':name):'尚未收录';
  const tab=known&&tower&&name!=='采集器'?[1,2,3].map(n=>'<button class="'+(n===lv+1?'lit':'')+'">'+n+' 级</button>').join(''):'';
  const sample=known&&!tower&&!group&&id<5?'<select aria-label="查询关卡">'+Array.from({length:15},(_,j)=>'<option value="'+(j+1)+'" '+(level===j+1?'selected':'')+'>第 '+(j+1)+' 关</option>').join('')+'</select>':'';
  el.innerHTML='<canvas></canvas><h3>'+heading+'</h3><div class="rank">'+tab+sample+(known&&!tower&&!group?'<select class=variant aria-label=难度><option value=0>普通</option><option value=1 '+(queryHard?'selected':'')+'>困难</option></select>':'')+(known&&!tower?([3,4].includes(id)?' 空中':id>=5&&id<=7?' 地面首领':' 地面'):'')+'</div>'+
   (known?(tower?towerInfo(id,lv):mobInfo(id,group,level,queryHard)):'<p>'+(tower?'通关第 '+id+' 关后收录':'在战斗中遇见它后收录')+'</p>');
  portrait(el.querySelector('canvas'),tower,id,known,lv+1);
  el.querySelectorAll('button').forEach((b,i)=>b.onclick=()=>detail(tower,id,known,group,i));
  if(sample){let sel=el.querySelector('select');sel.onchange=()=>detail(tower,id,true,null,0,+sel.value,queryHard)}
  let variant=el.querySelector('.variant');if(variant)variant.onchange=()=>detail(tower,id,true,null,0,level,!!+variant.value);
 }
 function browse(type){
  const intel=type==='intel',tower=type==='tower',groups=intel?lineup():null;
  const ids=intel?[...groups.keys()]:(tower?unlock:mobNames).map((_,i)=>i);
  const known=id=>tower?collected(id):save.seen.includes(id);
  let caption=tower?'通关收录建筑 · 点击等级查看升级数据':'生命值随关卡变化，可切换关卡查询';
  if(intel){
   let air=0,total=0;
   groups.forEach((o,id)=>{total+=o.n;if(id===3||id===4)air+=o.n});
   const ratio=Math.round(100*air/total);
   caption='第 '+startWave+'～6 波 · 地面 '+(100-ratio)+'%　空中 '+ratio+'% · 共 '+total+' 只（不含召唤和分裂）';
   if(L===4&&air&&!hard)caption+='<br>空军来袭 · 箭塔和火法塔都能对空';else if(hard)caption+='<br>'+boostLine;else if(recommend()&&kindTest===-1)caption+='<br>推荐 '+latest+' · '+hints[L]
  }
  page(intel?modeLine+' · 怪物情报':tower?'防御塔图鉴':'怪物图鉴','<div class="spread"><div class="folio"><div class="tiles"></div><div class="hint">'+caption+'</div></div><div class="profile"></div></div>',intel?'返回':'‹ 分类');
  if(!intel)panel.querySelector('.exit').onclick=choosePage;
  const grid=panel.querySelector('.tiles');
  function select(id,button,read=true){
   if(read&&!intel&&save.unread[type].includes(id)){
    save.unread[type]=save.unread[type].filter(n=>n!==id);
    button.classList.toggle('fresh',false);persist();refreshNews()
   }
   grid.querySelectorAll('button').forEach(b=>b.classList.toggle('lit',b===button));
   detail(tower,id,known(id),groups?.get(id))
  }
  ids.forEach(id=>{
   let b=document.createElement('button'),visible=known(id);
   b.className=visible?'':'shade';
   if(intel&&L===4&&(id===3||id===4))b.classList.add('airTile');
   if(!intel&&visible&&save.unread[type].includes(id))b.className='fresh';
   b.innerHTML='<canvas></canvas><span>'+(visible?(tower?unlock[id]:mobNames[id]):'？')+'</span>'+(intel?'<i>×'+groups.get(id).n+'</i>':'');
   grid.append(b);portrait(b.querySelector('canvas'),tower,id,visible);
   b.onclick=()=>select(id,b)
  });
  const initial=Math.max(0,ids.findIndex(known));select(ids[initial],grid.children[initial],false)
 }
 if(mode==='choose')choosePage();
 else if(mode==='reward'){
  page('★ 新建筑入册 ★','<div class="prize"><div class="profile"></div></div>','查看结算');
  detail(true,rewardId,true)
 }else browse(mode)
}

function refreshNews(){
 const link=lobby.querySelector('.fieldlink');
 if(link)link.classList.toggle('ping',hasNews())
}
function medallion(i,earned){
 const colors=[['#178566','#a7ec78'],['#e47d26','#fff782'],['#8645bd','#ffdc69']][i];
 const emblems=[
 '<path d="M50 64 Q51 41 32 32 M49 54 Q51 39 70 28" fill="none" stroke="#664326" stroke-width="5"/><path d="M48 48Q22 51 23 26Q46 24 48 48 M51 40Q51 16 77 22Q76 44 51 40" fill="#b5fc64" stroke="#336336" stroke-width="3"/><ellipse cx="50" cy="65" rx="17" ry="5" fill="#ffe36c"/>',
 '<path d="M50 15L59 34L81 37L65 52L69 73L50 63L30 73L34 52L19 37L41 34Z" fill="#fff480" stroke="#9d4719" stroke-width="3"/><path d="M50 23L45 40L29 41" fill="none" stroke="white" stroke-width="4"/>',
 '<path d="M23 30L39 43L50 22L61 43L77 30L70 64H30Z" fill="#ffce47" stroke="#7c372b" stroke-width="3"/><path d="M30 57H70" stroke="#fff094" stroke-width="5"/><path d="M50 36L57 46L50 55L43 46Z" fill="#ef5684"/><g fill="#fff19a"><circle cx="23" cy="30" r="5"/><circle cx="50" cy="21" r="5"/><circle cx="77" cy="30" r="5"/></g>'
 ];
 return '<svg class="medal '+(earned?'earned':'waiting')+'" viewBox="0 0 100 110" aria-hidden="true"><path d="M29 56L14 104L35 97L47 107L55 68L67 106L78 96L94 101L73 55Z" fill="'+colors[0]+'" stroke="#72371f" stroke-width="3"/><circle cx="50" cy="45" r="42" fill="#ffcb58" stroke="#873e20" stroke-width="4"/><circle cx="50" cy="45" r="34" fill="'+colors[0]+'" stroke="#fff0a3" stroke-width="4"/>'+emblems[i]+'</svg>'
}
