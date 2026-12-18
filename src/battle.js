function start(L=1,page='home',replay=false){
cancelAnimationFrame(raf);
if(priorGame){({save,hard}=priorGame);priorGame=null}
if(!LAB&&!replay&&page==='play'&&!unlocked(L,hard)){page='levels';L=1}
if(replay){priorGame={save,hard};save=JSON.parse(JSON.stringify(save));hard=false}
main.innerHTML=template;dimMusic=false;volumes();music(false);

const c=document.querySelector('canvas'),ui=document.querySelector('aside'),go=document.querySelector('#go'),speed=document.querySelector('#speed');let run=false,mult=1,place=null;let x=c.getContext('2d');
const available=unlock.slice(),waves=chapter.waves,limit=chapter.slots(L);
const difficulty=hard?'困难':'普通', bestStars=score(hard);
const modeLine=difficulty+' · 第 '+L+' 关';
const boostLine=hard&&L===5?'生命约 +10%（1～2波）/ +24%（3～5波）/ +38%（末波） · 攻击 +16%':hard?'生命 +'+boost(L)[0]+'%　攻击 +'+boost(L)[1]+'%':'原版数值';
const canNext=()=>L<chapter.levels&&unlocked(L+1,hard);
let waveStart=0,clearedAt=null;
function nextAt(){return Math.min(waveStart+34,Math.max(waveStart+24,clearedAt===null?Infinity:clearedAt+3))}
function waveClock(){
 if(wave>=waves||spawn<wave*count)return;
 if(!enemies.length&&clearedAt===null)clearedAt=t;
 if(t+1e-8>=nextAt()){wave++;waveStart=t;clearedAt=null}
}
let pausePanel=null;
autoPause=()=>{if(started&&run&&alive&&!won&&!replay&&pick.hidden&&lobby.hidden)pauseBattle(true)};
function pauseBattle(background=false){
 if(pausePanel||!run||!alive||won)return;
 const el=pausePanel=document.createElement('div');
 const frozen=[...main.children].filter(o=>!o.inert);
 frozen.forEach(o=>o.inert=true);
 run=false;dimMusic=true;volumes();
 el.className='restScreen';el.setAttribute('role','dialog');el.setAttribute('aria-label','游戏暂停');
 el.innerHTML='<div class="restCard"><h2>游戏暂停</h2><div class="restInfo"><canvas></canvas><div><strong>'+modeLine+'</strong><br>第 '+wave+' / '+waves+' 波　♥ '+Math.ceil(hp*100/maxHP)+'%</div></div><div class="restSound"></div><button class="continueGame">▶　继续游戏</button><div class="restLinks"><button class="helpGame">查看帮助</button><button class="retryGame">重新挑战</button><button class="exitGame">返回选关</button></div></div>';
 main.append(el);paintPortrait(el.querySelector('canvas'),pet);audioSwitches(el.querySelector('.restSound'));
 if(!background)clickNote();
 el.querySelector('.continueGame').onclick=()=>{
  if(document.hidden)return;
  dimMusic=false;volumes();clickNote();
  frozen.forEach(o=>o.inert=false);el.remove();pausePanel=null;last=performance.now();run=true;msg()
 };
 el.querySelector('.helpGame').onclick=()=>{clickNote();manual()};
 el.querySelector('.retryGame').onclick=()=>{clickNote();start(L,'play')};
 el.querySelector('.exitGame').onclick=()=>{clickNote();leave()}
}
let waveLabel='';
function showWave(){
 const done=Math.max(0,Math.min(count,spawn-(wave-1)*count)),ended=done===count;
 const bossWave=!!chapter.bosses[L]&&wave===waves&&kindTest===-1;
 const left=Math.max(0,Math.ceil(nextAt()-t));
 const waiting=ended&&wave<waves,exact=clearedAt!==null||left<=3;
 const suffix=waiting?(exact?' · 下波 ':' · 最迟 ')+left+'秒':ended?' · 守住！':' · '+done+'/'+count;
 const line='Ⅱ　'+(bossWave?'首领战':wave+' / '+waves+' 波')+suffix;
 if(line!==waveLabel||!go.firstElementChild){
  go.innerHTML='<span>'+line+'</span><i><em></em></i>';waveLabel=line;
  go.classList.toggle('bossWave',bossWave);go.classList.toggle('waitingWave',waiting);
  go.title='暂停游戏 · 本波已出场 '+done+' / '+count+' 只';
 }
 const ratio=waiting?(nextAt()-t)/Math.max(.01,nextAt()-(clearedAt??waveStart+schedule[wave*count-1].time)):done/count;
 go.lastElementChild.firstElementChild.style.width=Math.min(100,Math.max(0,100*ratio))+'%'
}
function towerPreview(a){
 const k=a.kind,q=types[k],lv=a.level-1,up=lv<2&&k!=='采集器',tes=k==='特斯拉电磁塔',beam=k==='地狱塔';
 const mode=k==='箭塔'?(a.low?'低塔':'高塔'):beam?(a.low?'三头':'单头'):k==='X连弩'?(a.low?'地空':'对地'):'';
 const rows=[];
 function row(label,fn,unit=''){
  const v=fn(lv),n=up?fn(lv+1):v;
  rows.push('<div><span>'+label+'</span><strong>'+v+(v!==n?' → <em>'+n+'</em>':'')+unit+'</strong></div>')
 }
 if(k==='采集器')row('生产速度',()=>3,' 圣水/秒');
 else{
  if(beam)row(a.low?'每束伤害':'持续伤害',l=>a.low?num(75*(1+l*.25)):num(45*(1+l*.25))+'～'+num(450*(1+l*.25)));
  else if(k==='巨型之塔'){
   row('固定伤害',l=>550+90*l);row('最大生命占比',l=>9+l,'%');row('附加上限',l=>3000+300*l)
  }else row(k==='电法塔'?'首击伤害':'单次伤害',l=>tes?[550,720,900][l]:num((k==='箭塔'&&a.low?700:q.damage)*(1+.35*l)));
  row('攻击间隔',l=>num(tes?1:q.rate/(1+.25*l)+(k==='回旋镖发射器'?2.4:0)),' 秒');
  row('射程',()=>num((reach(a)-(on(2)?70:0))/35),' 格');
  if(q.aoe)row('群攻半径',l=>num(q.aoe/35+l*.25),' 格');
  if(tes){
   row('电圈伤害',l=>pulseDamage[l]);row('电圈间隔',l=>pulseDelay[l],' 秒');
   row('麻痹',l=>pulseHold[l],' 秒');row('麻痹增伤',l=>Math.round((pulseAmp[l]-1)*100),'%')
  }
 }
 const panel=document.createElement('div');panel.className='compareTower';
 panel.innerHTML='<div class="compareTitle">'+k+(mode?' · '+mode:'')+'　'+(k==='采集器'?'':up?a.level+'级 → '+(a.level+1)+'级':'已满级')+'<small>基础属性</small></div><div class="compareRows">'+rows.join('')+'</div>';
 ui.append(panel);ui.classList.add('statsMenu');
 ui.style.left=Math.max(24,Math.min(76,a.x/10.8))+'%';
 const above=a.y>300;
 ui.style.top=(a.y/6+(above?-9:7))+'%';
 ui.classList.toggle('above',above)
}

let chapterMode=chapterTesting;
let startWave=1,kindTest=-1,rich=false;
function prepareTest(){
 wave=startWave;waveStart=0;clearedAt=null;
 spawn=(startWave-1)*count;
 /*LAB*/if(rich)money=99999;/*END*/
 msg();
}

for(let k of save.legacy||[])if(!available.includes(k))available.push(k);
const {sizes,count,schedule}=chapter.schedule(L,hard,waves);let boss=null;const names=chapter.names;
const foot=document.querySelector('footer');foot.textContent='第 '+L+' 关  '+names[L]+'　'+(L>5?'多路来袭':news[L]||'血怒兽')+'　｜　点草地上的＋建塔';
function next(){if(reveal)return;if(won&&!canNext())leave();else start(won?L+1:L,'play')}
go.onclick=()=>{if(teaching&&tourClock)return;if(started&&run){pauseBattle();return}if(aim){cancelAim();return}if(!pick.hidden||!lobby.hidden)return;if(!started)menu(null);started=true;swap.hidden=true;if(draft)return;if(won||!alive)return next();run=!run;foot.textContent='点＋建塔 · 紫瓶送圣水 · 宝箱送塔 · 蓝晶选祝福 · 点怪物集火';msg()};speed.onclick=()=>{mult=3-mult;speed.textContent=mult+'×'};
let money=chapter.funds[L],hp=9000,wave=1,t=0,spawn=0,alive=true,won=false,chosen='',focus=null,selected=null,last=performance.now();const towers=[],enemies=[],shots=[];const {path,pads,layout,routes=[path],extra=[]}=JSON.parse(JSON.stringify(chapter.maps[L]));
const bossId=chapter.bosses[L];function mobStats(id,w,level=L,isHard=hard){return chapter.stats(id,w,level,isHard)}
function meet(id){
 if(!save.seen.includes(id)){save.seen.push(id);notifyEntry('mob',id);persist()}
}
let started=false,deck=[];const baseMoney=money;
const latest=unlock[L-1],teamKey=()=>L+(hard?'-hard':'')+(chapterMode?'-story':'-lab'),draftTeams={};
const previous=()=>progress().teams[teamKey()];
let teamView=null,friendIndex=previous()?.pet??2,fastSkills=false;
function poolNow(){
 if(!LAB&&!replay)return unlock.filter((_,i)=>collected(i));
 if(!chapterMode)return available;
 if(hard)return unlock.filter((k,i)=>collected(i)||i<L);
 return unlock.filter((k,i)=>i<L||(score(false)[L-1]&&collected(i)));
}
function initTeam(){
 const id=teamKey();if(teamView===id)return;
 if(teamView)draftTeams[teamView]=deck.slice();
 teamView=id;
 const saved=previous()?.deck,first=!hard&&L>1&&!score(false)[L-1];
 deck=(draftTeams[id]??saved??(first?[latest]:[])).filter(k=>poolNow().includes(k)).slice(0,Math.min(limit,poolNow().length))
}
function recommend(){return !hard&&L>1&&!previous()&&!score(false)[L-1]}
const hints=['','单体重击','远程补漏','炸开地面怪群','火球能灼烧空军','减速血怒兽','多头守住合流处','持续生产圣水','切换地空模式拦截青羽蝠','优先拦截高血量空军','电圈麻痹地面怪群','优先瞄准紫岩巨怪','沿长直路贯穿重甲怪','集中轰炸密集空军','回程再打一次','弹跳清理女巫的骷髅'];

function reach(a){return (a.low&&a.kind==='地狱塔'?157.5:a.low&&a.kind==='箭塔'?140:a.low&&a.kind==='X连弩'?175:types[a.kind].range)+(on(2)?70:0)}

const chestHP=12000;
const obstacles=layout.map((id,i)=>{let k=i<4?0:i<4+Math.min(L,3)?1:2,max=[12000,chestHP,16000][k];let parts=[pads[id],...(extra[i]||[]).map(j=>pads[j])];
if(L>5&&!k)max=[24000,18000,9500,13000][i];
return {...pads[id],parts,form:L>5?i:-1,value:L>5?[500,400,240,320][i]:300,r:39,obstacle:true,k,max,hp:max}});
function dist(a,b){if(a.parts)return Math.min(...a.parts.map(p=>dist(p,b)));if(b.parts)return dist(b,a);return Math.hypot(a.x-b.x,a.y-b.y)}function point(e){const r=c.getBoundingClientRect();return{x:(e.clientX-r.left)*1080/r.width,y:(e.clientY-r.top)*600/r.height}}
function msg(){document.querySelector('#m').textContent=difficulty+' '+L+'关 💧 '+Math.floor(money)+'　♥ '+Math.ceil(hp*100/maxHP)+'%';if(run&&alive&&!won){showWave();return}go.classList.remove('waitingWave','bossWave');go.textContent=won?(!canNext()?'返回选关':'下一关 ▶'):!alive?'失败 · 再玩':t?'继续迎战':'第'+startWave+'波开战'}
function menu(p,a){if(aim)cancelAim();skill.hidden=true;ui.className='';ui.replaceChildren();selected=a;place=p;if(!p)return;ui.style.left=Math.max(33,Math.min(67,p.x/10.8))+'%';ui.style.top=(p.y>320?p.y/6-22:p.y/6+9)+'%';
function btn(label,cost,fn){let b=document.createElement('button');b.textContent=label;b.onclick=()=>{if(money<cost){b.textContent='圣水不足';return}money-=cost;fn();menu(null);msg()};ui.append(b)}
if(a){let v=price(Math.round(types[a.kind].cost*(a.level===1?.7:1.2)));if(a.level<3&&a.kind!=='采集器')btn('升级 '+v,v,()=>{a.level++;a.invest+=v;celebrateUpgrade(a)});if(types[a.kind].mode&&!a.shift)btn(types[a.kind].mode[+!!a.low],0,()=>{a.lock=null;a.beams=null;a.clearing=false;if(!started||t<a.freeUntil){a.low=!a.low;a.shift=0}else a.shift=2});let r=started?Math.floor(a.invest*.7):a.invest;btn('出售 +'+r,0,()=>{money+=r;towers.splice(towers.indexOf(a),1)});towerPreview(a)}
else for(let k of deck){let v=price(types[k].cost);if(k==='采集器'&&towers.filter(a=>a.kind===k).length>=3)continue;btn(k+' '+v,v,()=>towers.push({...p,freeUntil:started?t+5:0,kind:k,level:1,invest:v,clock:0}))}}
c.onpointerdown=ev=>{if(draft||teaching&&tourClock)return;if(!alive||won){next();return}let p=point(ev);if(aim){targetSkill(p);return}if(Math.hypot(p.x-994,p.y-418)<52||Math.hypot(p.x-994,p.y-480)<36){let show=skill.hidden;menu(null);skill.hidden=!show;return}skill.hidden=true;let e=[...enemies,...obstacles].sort((a,b)=>dist(a,p)-dist(b,p)).find(a=>dist(a,p)<(a.r||25));if(e){
const cancel=focus===e;focus=cancel?null:e;
for(const tower of towers){
 tower.clearing=false;
 if(cancel&&tower.lock===e){tower.lock=null;tower.start=t}
 if(cancel&&tower.beams)tower.beams=tower.beams.map(v=>v?.obstacle?null:v)
}
menu(null);
if(cancel){foot.textContent='已取消集火 · 恢复自动索敌';return}
if(!e.obstacle)foot.textContent='正在集火 · 再点同一目标取消';
if(e.obstacle)foot.textContent=[(e.form>=0?['苹果林','瓜果摊','蜂蜜罐','水晶簇'][e.form]:'圣水宝库')+' · '+e.max+' 生命 · '+e.value+' 圣水','神秘宝箱 · '+e.max+' 生命 · '+(chestPool().choices.length?'等概率抽塔　'+chestText:'无合适的塔，改送 300 圣水'),'魔法祭坛 · '+e.max+' 生命 · 三选一'][e.k];return}let q=pads.find(a=>dist(a,p)<=footprint/2);const a=q&&towers.find(h=>dist(h,q)<1);if(a&&(a.mirror||a.carry)){menu(null);foot.textContent=a.mirror?'魔法镜像 · 剩余 '+Math.ceil(a.until-t)+' 秒 · 不可升级或出售':'正在搬家';return}menu(q,a);
if(a&&types[a.kind].mode&&!a.shift&&!hard&&!learned.shift&&!coachPanel){
 const b=[...ui.children].find(el=>el.textContent===types[a.kind].mode[+!!a.low]);
 if(b)tip('一座塔，两种模式','点这里切换模式。布阵时或战斗中新建的前 5 秒可立即切换，之后切换要停火 2 秒。',[bounds(b)],'知道啦',()=>remember('shift'))
}
};
function segment(p,idx=0){let path=routes[idx],d=Math.min(length,p)*lens[idx]/length;for(let i=1;i<path.length;i++){let a=path[i-1],b=path[i],len=Math.hypot(b[0]-a[0],b[1]-a[1]);if(d<=len)return{x:a[0]+(b[0]-a[0])*d/len,y:a[1]+(b[1]-a[1])*d/len};d-=len}return{x:1000,y:270}}function total(path){let n=0;for(let i=1;i<path.length;i++)n+=Math.hypot(path[i][0]-path[i-1][0],path[i][1]-path[i-1][1]);return n}const lens=routes.map(total),length=lens[0];let draft=false,active={},pops=[];
const panel=document.querySelector('section');
const on=i=>active[i]>t,price=v=>Math.round(v*(on(11)?.6:1));
const marks=[
'M16 32V18Q19 13 23 18V14Q26 10 30 14Q34 9 38 15Q45 12 45 21V34L39 42V51H23V42Z M23 18V26M30 14V25M38 15V25M16 29H33L27 36',
'M34 10L17 35H29L25 54L48 26H34L41 10Z',
'M10 32Q32 7 54 32Q32 57 10 32Z M40 32A8 8 0 1 1 24 32A8 8 0 1 1 40 32Z',
'M32 9L37 24L51 16L43 30L55 37L39 38L40 53L30 42L17 51L21 36L9 29L25 26Z',
'M15 46L28 27L37 36Z M32 22L34 10M41 26L51 17M44 34L54 36M22 24L15 16',
'M32 10V54M13 21L51 43M13 43L51 21M25 14L32 20L39 14M25 50L32 44L39 50M14 29L22 26L21 18M43 46L42 38L50 35M14 35L22 38L21 46M43 18L42 26L50 29',
'M32 11L49 18V32Q47 45 32 53Q17 45 15 32V18Z M32 20V40M24 32L32 40L40 32',
'M32 11A21 21 0 1 0 32 53A21 21 0 1 0 32 11M32 22A10 10 0 1 0 32 42A10 10 0 1 0 32 22M32 6V17M32 47V58M6 32H17M47 32H58',
'M23 48V40Q10 35 16 21Q32 5 48 21Q54 35 41 40V48Z M22 28L28 31M42 28L36 31M29 43V48M35 43V48',
'M32 12A20 20 0 1 0 32 52A20 20 0 1 0 32 12M27 24V40M37 24V40',
'M32 10Q13 32 18 42Q32 59 46 42Q51 32 32 10Z M24 36H40M32 28V44',
'M12 31L32 13L52 31H46V50H18V31Z M26 50V35H38V50',
'M32 52L14 32C2 15 24 5 32 20C40 5 62 15 50 32Z M25 31H39 M32 24V38',
'M12 17L32 9L52 17Q51 42 32 54Q13 42 12 17Z M21 30L29 38L44 23',
'M31 9Q34 22 23 27L19 20Q3 46 30 53Q59 54 48 23L44 30Q43 16 31 9Z M31 51Q23 43 34 33Q43 45 36 51',
'M11 22Q13 15 21 16Q32 2 42 17Q58 15 53 30H43 M24 21L16 36H26L21 51L42 29H32L36 21',
'M12 32L32 14L52 32M12 46L32 28L52 46M23 50L32 42L41 50',
'M32 14Q6 43 32 52Q58 43 32 14Z M24 36Q24 41 30 43 M12 9V21M6 15H18 M50 14V26M44 20H56'];
function badge(i){let color=['943d30','bd681e','176b67','9c345c','af491a','2376a2','62519e','9a3247','477b37','225998','8738a4','95602c','b63c61','225395','bc3916','7133b9','3d761d','8b379c'][i];return '<svg aria-hidden="true" viewBox="0 0 64 64"><circle cx="32" cy="32" r="30" fill="#'+color+'" stroke="#ffcf66" stroke-width="3"/><circle cx="32" cy="32" r="26" stroke="#fff0ad" stroke-opacity=".45" fill="none"/><path d="'+marks[i]+'" stroke="#fff1ac" stroke-width="3.6" fill="none" stroke-linecap="round" stroke-linejoin="round"/></svg>'}
let previousHUD='';
function effects(){let html=pool.map((p,i)=>on(i)?'<span aria-label="'+p[0]+'">'+badge(i)+'<i>'+Math.ceil(active[i]-t)+'</i></span>':'').join('');if(previousHUD!==html){document.querySelector('#effects').innerHTML=html;previousHUD=html}}
const stash=[],groups=[[0,1,2,3,4,7,14,15],[5,6,9,12,13],[8,10,11,16,17]],titles=['进攻','守护','支援'];
const slotBar=document.querySelector('#stash');
let queuedAltars=0,pending=null,choices=[],flash=null;
function boostedLevel(a){return a.kind!=='采集器'&&on(16)?Math.min(3,a.level+1):a.level}
function towerHit(e,amount,source){
 hit(e,amount,source.k);
 if(on(14)&&e.hp>0&&!e.obstacle)ignite(e,source.mirror?.8:1)
}
function availableGift(i){
 if(i===4)return towers.some(a=>types[a.kind].aoe);
 if(i===8)return spawn<waves*count;
 if(i===12)return hp<maxHP;
 if(i===16)return towers.some(a=>a.kind!=='采集器'&&a.level<3);
 return true
}
// An optional fourth field gives the first eligible chapter. A missing field means universal.
const battleChapter=chapter.number;
const giftChapter=i=>pool[i][3]??1;
const bookUnlocked=i=>giftChapter(i)<=Math.max(1,save.highestChapter||1);
function legalGift(i){return giftChapter(i)<=battleChapter&&bookUnlocked(i)&&!on(i)&&!stash.includes(i)&&availableGift(i)}
function usable(i){return availableGift(i)&&(i!==15||enemies.some(e=>e.hp>0))}
function renderSlots(){
 slotBar.innerHTML='';
 if(!stash.length)return;
 for(let j=0;j<2;j++){
  let i=stash[j],b=document.createElement('button');
  if(i==null){b.disabled=true;b.textContent='✧'}
  else{
   b.title=b.ariaLabel=pool[i][0]+' · '+pool[i][1];
   b.innerHTML=badge(i)+'<small>'+pool[i][0]+'</small>';
   b.onclick=()=>{if(!alive||won||draft||aim)return;
    if(!run){foot.textContent='继续迎战后可发动祝福';return}
    if(!usable(i)){foot.textContent=['当前没有适用目标','请等怪物出场再释放'][+(i===15)];return}
    stash.splice(j,1);renderSlots();invoke(i)
   }
  }
  slotBar.append(b)
 }
}
function invoke(i){log.gifts++;
 menu(null);clickNote();
 if(pool[i][2])active[i]=t+pool[i][2];
 if(i===12)hp=Math.min(maxHP,hp+maxHP*.12);
 if(i===17)earn(350);
 if(i===15)for(const e of [...enemies])if(e.hp>0)hit(e,e.max*.25);
 flash={id:i,at:t};foot.textContent=pool[i][0]+' · '+pool[i][1];msg()
}
function resolveGift(i,slot=-1){
 if(slot===-2&&!usable(i))return;
 chime([83,90,95],.095,.046,'sine');if(slot===-2)invoke(i);
 else if(slot>=0)stash[slot]=i;
 else stash.push(i);
 pending=null;renderSlots();panel.hidden=true;panel.replaceChildren();draft=false;
 if(slot!==-2)foot.textContent='已储存 '+pool[i][0]+' · 点击右上角图标发动';
 if(queuedAltars){queuedAltars--;choose()}
}
function selectGift(i){
 clickNote();
 if(stash.length<2){resolveGift(i);return}
 pending=i;panel.innerHTML='<h2>祝福已满 · '+pool[i][0]+'</h2>';
 for(let j of [-2,0,1]){
  let id=j<0?i:stash[j],b=document.createElement('button');
  b.disabled=j<0&&!usable(i);
  b.innerHTML=badge(id)+'<strong>'+pool[id][0]+'</strong>'+pool[id][1]+'<small>'+(j<0?b.disabled?'暂无目标':'立即发动':'替换这项')+'</small>';
  b.onclick=()=>resolveGift(i,j);panel.append(b)
 }
 let back=document.createElement('button');back.className='againGift';back.textContent='‹ 返回重选';back.onclick=()=>{pending=null;offer()};panel.append(back)
}
function offer(){
 panel.innerHTML='<h2>✦ 魔法祭坛 · 选一项祝福 ✦</h2>';
 for(const i of choices){
  let b=document.createElement('button'),cat=groups.findIndex(a=>a.includes(i));b.opt=i;b.className='gift'+cat;
  b.innerHTML='<em>'+titles[cat]+'</em>'+badge(i)+'<strong>'+pool[i][0]+'</strong>'+pool[i][1]+'<small>'+(pool[i][2]?pool[i][2]+' 秒':'即时生效')+'</small>';
  b.onclick=()=>selectGift(i);panel.append(b)
 }
 panel.insertAdjacentHTML('beforeend','<p>已储存 '+stash.length+' / 2　·　'+(stash.length===2?'选中后可立即发动或替换':'选择后存入右上角，点击图标发动')+'</p>')
}
function choose(){
 if(draft){queuedAltars++;return}
 draft=true;menu(null);panel.hidden=false;choices=[];
 function sample(list){if(list.length)choices.push(list[Math.floor(Math.random()*list.length)])}
 for(const group of groups)sample(group.filter(legalGift));
 while(choices.length<3){
  const rest=groups.flat().filter(i=>legalGift(i)&&!choices.includes(i));
  if(!rest.length)break;
  sample(rest)
 }
 offer()
 if(!replay&&!learned.gift&&!hard&&!coachPanel)tip('拿到第一份祝福啦！','三选一，先存到右上角，最多存两个。想用时再点图标，发动后小数字会显示剩余秒数。',[],'去挑选',()=>remember('gift'))
}
function giftFX(){
 if(!flash)return;
 const age=t-flash.at;if(age>1.1)return;
 x.save();x.globalAlpha=Math.min(1,(1.1-age)*3);
 if(flash.id===15&&age<.5)for(let e of enemies){
  x.beginPath();x.moveTo(e.x+13,e.y-76);x.lineTo(e.x-8,e.y-36);x.lineTo(e.x+7,e.y-36);x.lineTo(e.x,e.y);
  x.strokeStyle='#ffcb32';x.lineWidth=6;x.stroke();x.strokeStyle='#fff9dd';x.lineWidth=2;x.stroke()
 }
 label('✦ '+pool[flash.id][0]+' ✦',540,106-age*28,26);x.restore()
}


const chestOdds=[50,40,10];
const chestText=chestOdds.map((p,i)=>(i+1)+'级 '+p+'%').join('　');
function chestLevel(r){return r<chestOdds[0]/100?1:r<(chestOdds[0]+chestOdds[1])/100?2:3}
// Use the same roster as monster intel, including test overrides and bosses.
function chestPool(){
 const ids=[...lineup().keys()];
 const air=ids.some(id=>id===3||id===4),land=ids.some(id=>id!==3&&id!==4);
 const choices=unlock.filter((k,i)=>chapters.some(c=>c.number<=chapter.number&&c.towers.includes(k))&&k!=='采集器'&&(!chapterMode||collected(i))&&
  (land&&!airOnly.has(k)||air&&!groundOnly.has(k)));
 return {choices,land}
}
function reward(e){foot.textContent="紫瓶送圣水 · 宝箱送塔 · 蓝晶选祝福";
let title='+'+e.value+' 圣水';if(!e.k)earn(e.value);
if(e.k===1){
 slide(125,360,.19,.054);const {choices,land}=chestPool();
 // Only possible with custom test settings (e.g. cannon only vs. all air).
 if(!choices.length){earn(300);pops.push({...e,title:'+300 圣水',end:t+1.6});return}
 const kind=choices[Math.floor(Math.random()*choices.length)],level=chestLevel(Math.random()),v=types[kind].cost;
chime(level===3?[72,79,84,88,91,96]:[76,83,88],.075,.05,'sine',.1);towers.push({x:e.x,y:e.y,freeUntil:t+5,kind,level,low:kind==='X连弩'&&!land,clock:0,invest:v+(level>=2?Math.round(v*.7):0)+(level===3?Math.round(v*1.2):0)});title=level+'级'+kind}
if(e.k===2){choose();return}pops.push({...e,title,end:t+1.6})}
function spawnMinions(parent,stone){
let n=stone?2:Math.min(3,12-enemies.filter(e=>e.skeleton).length);
const id=stone?8:9,[max,speed,damage,reward]=mobStats(id);if(n>0)meet(id);
for(let j=0;j<n;j++){enemies.push({born:t,k:stone?2:5,skeleton:!stone,x:parent.x,y:parent.y,d:Math.max(0,parent.d-12*j),lane:stone?j*48-24:j*25-25,hp:max,max,speed,damage,reward,slow:0})}}
const pulses=[],pulseDamage=[250,350,500],pulseDelay=[13,11,9],pulseHold=[1.5,1.75,2],pulseAmp=[1.35,1.45,1.55];
function emitPulse(a,lv){
 a.pulse=t+pulseDelay[lv];
 pulses.push({k:'特斯拉电磁塔',mirror:a.mirror,x:a.x,y:a.y,lv,max:reach(a),born:t,r:0,hit:new Set(),prior:new Map(enemies.map(e=>[e,dist(a,e)]))})
}
function stepPulses(){
 for(let i=pulses.length-1;i>=0;i--){
  const p=pulses[i],lv=p.lv,lastRadius=p.r;
  p.r=p.max*Math.min(1,(t-p.born+1e-9)/.55);
  for(const e of [...enemies]){
   if(!ground(e)||e.hp<=0||p.hit.has(e))continue;
   const d=dist(p,e),prev=p.prior.get(e)??d;p.prior.set(e,d);
   if(prev<lastRadius||d>p.r)continue;
   p.hit.add(e);
   towerHit(e,pulseDamage[lv]*(p.mirror?.8:1)*(on(0)?1.5:1),p);
   if(e.hp>0&&!(e.immune>t+1e-9)){
    log.stuns++;e.stun=t+pulseHold[lv]*(p.mirror?.5:1);e.amp=pulseAmp[lv];e.immune=t+8
   }
  }
  if(p.r>=p.max)pulses.splice(i,1)
 }
}
function pulseArt(p){
 x.save();x.translate(p.x,p.y);x.lineJoin='round';
 const r=p.r;
 x.beginPath();x.arc(0,0,r,0,Math.PI*2);x.fillStyle='#44ddff1f';x.fill();
 for(let [w,c] of [[10,'#44eaff50'],[4,'#11bbee'],[2,'#faffff']]){x.lineWidth=w;x.strokeStyle=c;x.stroke()}
 for(let j=0;j<10;j++){
  x.rotate(Math.PI/5);x.beginPath();x.moveTo(r-5,-10);x.lineTo(r+3,-2);x.lineTo(r-3,1);x.lineTo(r+5,10);
  x.strokeStyle='#f8ffff';x.lineWidth=2.3;x.stroke()
 }
 x.restore()
}
const log={feathers:0,kills:0,blocks:0,gifts:0,skills:0,earned:0,water:0,slow:0,stuns:0,fire:0,out:{},incoming:mobNames.map(()=>0)};
function earn(amount){money+=amount;log.earned+=amount}
function durationText(){const sec=Math.floor(t+1e-7);return Math.floor(sec/60)+'分'+String(sec%60).padStart(2,'0')+'秒'}
function openReport(){
 clickNote();
 const page=document.createElement('div');
 page.className='battleBook';page.setAttribute('role','dialog');page.setAttribute('aria-label','战斗统计');
 page.innerHTML='<div class="ledger"><div class="bookHead"><button>‹ 返回结算</button><strong>战斗统计</strong><span>'+modeLine+'</span></div><div class="tabs"><button>本局概况</button><button>建筑贡献</button><button>受伤来源</button></div><div class="sheet"></div></div>';
 const freeze=[...main.children].filter(o=>!o.inert);freeze.forEach(o=>o.inert=true);main.append(page);
 page.querySelector('.bookHead button').onclick=()=>{clickNote();page.remove();freeze.forEach(o=>o.inert=false)};
 const sheet=page.querySelector('.sheet'),tabs=[...page.querySelectorAll('.tabs button')];
 const fmt=n=>Math.round(n).toLocaleString('zh-CN'),water=n=>fmt(Math.floor(n+1e-7));
 function render(i){
  tabs.forEach((b,j)=>b.setAttribute('aria-pressed',j===i));
  if(!i){
   const stats=[['消灭怪物',log.kills+' 只'],['获得圣水',water(log.earned)+' 滴'],['摧毁障碍物',log.blocks+' 个'],['使用祝福',log.gifts+' 次'],
   pet===4?['黄金羽毛','+'+log.feathers+' 圣水']:pet===9?['战鼓加速','+'+beatBonus()+'%']:[pets[pet][3]?'发动技能':'被动触发',log.skills+' 次'],['战斗时长',durationText()]];
   sheet.innerHTML='<div class="recap"><div class="partner"><canvas></canvas><b>'+pets[pet][1]+'</b><span>剩余生命 '+(hp*100/maxHP).toFixed(1)+'%</span><meter min="0" max="'+maxHP+'" value="'+hp+'"></meter></div><div class="totals">'+stats.map(([k,v])=>'<div>'+k+'<b>'+v+'</b></div>').join('')+'</div></div><div class="fine">圣水不含开局资金和出售返还 · 时长按游戏内时间计算</div>';
   paintPortrait(sheet.querySelector('canvas'),pet);return
  }
  const towers=i===1;
  const rows=(towers?Object.entries(log.out).map(([k,v])=>[unlock.indexOf(k),v]):log.incoming.map((v,id)=>[id,v]).filter(r=>r[1]>0)).sort((a,b)=>b[1]-a[1]);
  const sum=rows.reduce((s,r)=>s+r[1],0),air=log.incoming[3]+log.incoming[4];
  const pct=v=>sum?(100*v/sum).toFixed(1)+'%':'0%';
  const extras={'火法塔':'灼烧 '+fmt(log.fire),'冰法塔':'减速 '+log.slow.toFixed(1)+' 秒','采集器':'产出 '+water(log.water)+' 圣水','特斯拉电磁塔':'麻痹 '+log.stuns+' 次'};
  const caption=towers?'建筑对怪物造成 '+fmt(sum)+' 伤害':'伙伴共受到 '+fmt(sum)+' 伤害';
  const detail=towers?'同类合计 · 含镜像':'空中 '+pct(air)+'　地面 '+pct(sum-air);
  sheet.innerHTML='<div class="breakdown"><b>'+caption+'</b><span>'+detail+'</span></div><div class="rankList">'+(rows.length?rows.map(([id,v],j)=>{
   const k=(towers?unlock:mobNames)[id],label=towers?extras[k]:[3,4].includes(id)?'空中':'地面';
   return '<div class="entry"><i>'+(j+1)+'</i><canvas></canvas><b>'+(k==='采集器'?'圣水采集器':k)+'</b><small>'+(label||'')+'</small><div class="track"><div style="width:'+pct(v)+';background:'+(towers?'#28b499':id===3||id===4?'#499ee7':'#f48a50')+'"></div></div><strong>'+fmt(v)+'</strong><b>'+pct(v)+'</b></div>'
  }).join(''):'<div class="noHits">'+(towers?'这次没有建筑参战':'伙伴毫发无伤！')+'</div>')+'</div><div class="fine">'+(towers?'只计实际扣血，不含清障、伙伴和祝福独立伤害。减速按每只怪物的持续时间累计。':'只计伙伴实际扣血，免疫和过量伤害不计入。治疗不会抵消已受伤害。')+'</div>';
  sheet.querySelectorAll('canvas').forEach((cv,j)=>portrait(cv,towers,rows[j][0],true))
 }
 tabs.forEach((b,j)=>b.onclick=()=>{clickNote();render(j)});render(0)
}



function hit(e,amount,kind=null,burn=false){if(e.hp<=0)return;if(!e.obstacle&&on(7))amount*=1.4;if(e.stun>t)amount*=e.amp;if(e.sticky>t)amount*=1.4;if(!e.obstacle&&kind){
 const value=Math.min(e.hp,amount);
 log.out[kind]=(log.out[kind]||0)+value;
 if(burn&&kind==='火法塔')log.fire+=value
}
e.hp-=amount;if(e.boss&&L===5&&!e.rage&&e.hp<e.max/2&&e.hp>0){e.rage=true;slide(106,396,.42,.064);e.speed*=1.35;pops.push({...e,title:'狂暴！',end:t+1.6})}if(e.hp<=0){if(e.obstacle){log.blocks++;reward(e);obstacles.splice(obstacles.indexOf(e),1)}else{if(pet===2&&e.normal&&++seeds>=12){seeds=0;carrots=Math.min(3,carrots+1)}earn(e.reward*(on(10)?2:1)+(pet===4&&e.normal?(e.entryWave<=4?3:2):0));log.kills++;if(pet===4&&e.normal)log.feathers+=e.entryWave<=4?3:2;enemies.splice(enemies.indexOf(e),1);if(e.boss)leaveBoss();if(e.boss&&L===10)spawnMinions(e,true)}if(focus===e)focus=null;msg()}}function update(dt){if(!alive||won)return;if(draft)return;let sale=on(11);t+=dt;if(sale&&!on(11))menu(null);waveClock();
if(spawn<wave*count&&t-waveStart+1e-8>=schedule[spawn].time){
if(kindTest===-1&&bossId!=null&&spawn===(waves-1)*count){
let name=mobNames[bossId],[max,speed,damage,reward]=mobStats(bossId);meet(bossId);
boss={name,born:t,boss:true,k:4,d:0,lane:0,hp:on(8)?max*.7:max,max,speed,damage,reward,slow:0,r:38,summon:t+3};enemies.push(boss);enterBoss()}
let {k,lane,route,dragon}=schedule[spawn++];
if(kindTest>=0){
 dragon=kindTest===4;
 k=dragon?3:kindTest;

}



const id=dragon?4:k,[health,v,d,r]=mobStats(id,wave);meet(id);
enemies.push({route,dragon,normal:true,entryWave:wave,born:t,d:0,lane:lane+Math.random()*6-3,hp:health*(on(8)?.7:1),max:health,speed:v,damage:d,reward:r,slow:0,k})}
if(L===15&&boss?.hp>0&&t>=boss.summon){runes=artTime;chime([79,86,91],.075,.038);spawnMinions(boss,false);boss.summon=t+5}
for(const e of enemies)travel(e,dt);
companions(dt);if(draft)return;
for(const e of [...enemies])if(e.burn>0){
const tick=Math.min(dt,e.burn);e.burn-=tick;hit(e,e.max*burnRate*tick*(e.firePower??1),e.fireOwner,true)
}
if(t>=breath&&t-dt<breath+flight){
const front=length*(1-Math.min(1,(t-breath)/flight));
for(const e of [...enemies])if(e.d>=front&&e.lastBreath!==breath&&(e.born??0)<=breath+flight){
e.lastBreath=breath;ignite(e);hit(e,450)
}}
stepPulses();advanceShots(dt);if(draft)return;
let attackers=enemies.filter(e=>e.d>=length&&e.k!==3).slice(0,3).concat(enemies.filter(e=>e.d>=length&&e.k===3).slice(0,2));for(let e of attackers){if(on(13)||on(9)||e.stun>t||moving(e))continue;let delta=dt*(e.rage?1.4:1)*(e.slow>0?.7:1);if(pet===2){
 if(shield>t)continue;
 if(carrots>0){log.skills++;carrots--;shield=t+1.5;performed=t;tone(89,.14,.04);continue}
}const hurt=(on(6)?.35:1)*e.damage*delta;
const who=e.boss?bossId:e.dragon?4:e.skeleton?9:e.normal?e.k:8;
log.incoming[who]+=Math.min(hp,hurt);hp-=hurt;if(hp<=0){hp=0;alive=false}}const rhythm=pet===9?1+beatBonus()/100:1;
for(let a of towers){if(a.carry)continue;log.out[a.kind]??=0;if(a.kind==='采集器'){log.water+=3*dt;earn(3*dt);continue}if(a.shift){a.shift=a.shift<=dt+1e-9?0:a.shift-dt;if(!a.shift){a.low=!a.low;if(selected===a&&ui.classList.contains("statsMenu"))menu(a,a)}continue}a.clock-=dt*rhythm*(on(1)?1.6:1);let k=a.kind,q=types[k],range=reach(a),lv=boostedLevel(a)-1;
let legal=e=>e&&e.hp>0&&dist(a,e)<=range&&(airOnly.has(k)?(!e.obstacle&&e.k===3):e.obstacle||ground(e)||!(groundOnly.has(k)||k==='X连弩'&&!a.low));
let targets=enemies.filter(legal).sort((b,d)=>(k==='防空火箭'?d.hp-b.hp:k==='巨型之塔'?d.max-b.max:0)||dist(a,b)-dist(a,d)),goal=legal(focus)?focus:targets[0];
if(k==='特斯拉电磁塔'){
if(goal){
  a.emptySince=null;
  if(a.rise==null||a.lower!=null){a.from=a.lower==null?0:Math.max(0,1-(t-a.lower)/.5);a.rise=t;a.lower=null}
}else if(a.rise!=null){
  a.emptySince??=t;
  if(t-a.emptySince>=2)a.lower??=t;
}
a.height=a.lower!=null?Math.max(0,1-(t-a.lower)/.5):a.rise==null?0:Math.min(1,a.from+(1-a.from)*(t-a.rise)/.5);
if(a.lower!=null&&a.height===0){a.rise=null;a.lower=null}
if(a.rise==null||a.lower!=null||t-a.rise<.5)continue;
if(targets.length&&t>=(a.pulse??0)){
  emitPulse(a,lv);

}}
if(k==='地狱塔'&&!a.low){if(!legal(focus)&&legal(boss))goal=boss;else if(!legal(focus)&&legal(a.lock)&&!a.lock.obstacle)goal=a.lock;if(goal!==a.lock){a.lock=goal;a.start=t}}
let structures=[];
if(k==='地狱塔'&&a.low){
 if(legal(focus)&&focus.obstacle)a.clearing=true;
 if(a.clearing){
  structures=obstacles.filter(legal).sort((b,d)=>Number(d===focus)-Number(b===focus)||dist(a,b)-dist(a,d));
  if(structures.length)goal=structures[0];else a.clearing=false;
 }
}
// Keep each continuing target on its own emitter, even when distance order changes.
let victims;
if(k==='地狱塔'&&a.low){
 victims=goal?[goal,...structures.filter(e=>e!==goal),...targets.filter(e=>e!==goal)].slice(0,3):[];
 const heads=a.beams??=[null,null,null];
 for(let i=0;i<3;i++)if(!victims.includes(heads[i]))heads[i]=null;
 for(const v of victims)if(!heads.includes(v))heads[heads.indexOf(null)]=v;
}
if(!goal||a.clock>0||a.flying)continue;
weaponSound(k);a.clock=k==='特斯拉电磁塔'?1:q.rate/(1+.25*lv);
let power=(k==='箭塔'&&a.low?700:q.damage)*(1+.35*lv);
if(k==='特斯拉电磁塔')power=[550,720,900][lv];
if(k==='地狱塔')power=(a.low?75:45*Math.min(10,1+Math.floor(t-a.start)))*(1+.25*lv);
if(k==='巨型之塔')power=550+lv*90+Math.min(3000+300*lv,goal.max*((9+lv)/100));
let damage=power*(a.mirror?.8:1)*(on(0)?1.5:1)*(on(3)&&Math.random()<.25?3:1);
victims??=[goal];
a.angle=Math.atan2(goal.y-a.y,goal.x-a.x);if(!goal.obstacle&&k==='电法塔'){
while(victims.length<4){let prev=victims.at(-1),n=enemies.filter(e=>!victims.includes(e)&&dist(prev,e)<=87.5).sort((b,d)=>dist(prev,b)-dist(prev,d))[0];if(!n)break;victims.push(n)}}
if(k==='激光炮'||k==='回旋镖发射器'){
const end=goal.parts?goal.parts.reduce((p,q)=>dist(a,p)<dist(a,q)?p:q):goal;
let angle=Math.atan2(end.y-a.y,end.x-a.x),axe=k==='回旋镖发射器';
let ray={ray:true,axe,k,x:a.x,y:a.y,dx:Math.cos(angle),dy:Math.sin(angle),owner:a,mark:goal.obstacle?goal:null,damage,age:0,life:axe?2.4:.23,seen:[new Set(),new Set()]};
if(axe){a.flying=true;a.clock=0}
shots.push(ray);continue}
let source=a;
for(let v of victims){
let end=v.parts?v.parts.reduce((p,q)=>dist(a,p)<dist(a,q)?p:q):v;
let first=source===a,idx=victims.indexOf(v),lightning=k==='电法塔',laser=k==='地狱塔';
let fly=laser?.235:lightning||k==='特斯拉电磁塔'?.16:Math.min(.42,((k==='炸弹塔'||k==='空中炸弹发射器')?.29:.135)+dist(source,end)/1450);
let delay=lightning?idx*.16:0,duration=delay+fly+.24;
shots.push({k,mirror:a.mirror,target:v,damage,x:source.x+(laser&&a.low?[0,-17,17][idx]:first&&q.aoe&&k!=='炸弹塔'?18:0),y:source.y-(first?({'箭塔':a.low?14:29,'地狱塔':a.low?30:40,'火法塔':33,'冰法塔':33,'特斯拉电磁塔':41,'巨型之塔':25,'炸弹塔':22,'防空火箭':38}[k]||9):0),tx:end.x,ty:end.y,life:duration,duration,fly,delay,radius:q.aoe?q.aoe+(on(4)?35:0)+lv*8.75:0});
if(k==="电法塔"){source=v;damage*=.7}if(draft)return}}if(spawn===waves*count&&enemies.length===0&&alive)won=true;if(!alive||won){for(let i=shots.length-1;i>=0;i--)if(!shots[i].landed)shots.splice(i,1);run=false;menu(null);result()};msg();}function oval(a,b,w,h,f,s='#285452'){x.beginPath();x.ellipse(a,b,w,h,0,0,7);x.fillStyle=f;x.fill();if(s){x.strokeStyle=s;x.lineWidth=3;x.stroke()}}
function label(v,a,b,n=18){x.font='bold '+n+'px system-ui';x.textAlign='center';x.fillStyle='#fff';x.strokeStyle='#533740';x.lineWidth=4;x.strokeText(v,a,b);x.fillText(v,a,b)}
function miniature(g,a,u,v){
const k=a.kind,i=list.indexOf(k),gold='#ffcb59',ink='#392f42',iron='#53627b',light='#c6e0e7',wood='#b56337',hot='#ff5c24',ice='#44ddff',trim=[wood,wood,light,gold][a.level];
g.save();g.translate(u,v);g.lineJoin=g.lineCap='round';
function paint(f,b=ink){g.fillStyle=f;g.fill();if(b){g.strokeStyle=b;g.lineWidth=2.2;g.stroke()}}
function ell(x,y,w,h,f,b){g.beginPath();g.ellipse(x,y,w,h,0,0,7);paint(f,b)}
function poly(f,...p){g.beginPath();for(let j=0;j<p.length;j+=2)g.lineTo(p[j],p[j+1]);g.closePath();paint(f)}
function line(f,w,...p){g.beginPath();for(let j=0;j<p.length;j+=2)g.lineTo(p[j],p[j+1]);g.strokeStyle=f;g.lineWidth=w;g.stroke()}
function orb(x,y,r,c){let grad=g.createRadialGradient(x-r*.35,y-r*.45,1,x,y,r);grad.addColorStop(0,'#fffacb');grad.addColorStop(.33,c);grad.addColorStop(1,ink);ell(x,y,r,r,grad)}
function drum(y,w,h,f,top){let grad=g.createLinearGradient(-w,0,w,0);grad.addColorStop(0,ink);grad.addColorStop(.25,f);grad.addColorStop(.62,f);grad.addColorStop(1,ink);g.beginPath();g.moveTo(-w,y);g.lineTo(-w,y+h);g.quadraticCurveTo(0,y+h+w*.66,w,y+h);g.lineTo(w,y);paint(grad);ell(0,y,w,w*.32,top)}
function jewel(x,y,r,c){poly(c,x,y-r,x+r*.7,y,x,y+r,x-r*.7,y);line('#fff8ce',2,x-r*.35,y,x,y-r*.55)}
// Higher ranks get a new chassis and a different silhouette for each tower.
if(a.level>1&&i>=0){
 const royal=a.level===3,steel='#819abb',brass=royal?'#ffb42b':'#88a6c8',rim=royal?'#fff08e':'#dcfaff',dark='#364367',lagoon='#0caaa5',red='#ed4950',plum='#864cc9',mint='#6fffe2';
 const phase=artTime*3+(a.x||0)*.022,pop=Math.sin(phase),sides=[-1,1];
 function ring(x,y,rx,ry,c,w=3){g.beginPath();g.ellipse(x,y,rx,ry,0,0,7);g.lineWidth=w;g.strokeStyle=c;g.stroke()}
 function bar(c,w,...pts){line(ink,w+3,...pts);line(c,w,...pts)}
 function peak(x,y,col){poly(col,x-6,y,x-6,y-7,x-2,y-4,x,y-12,x+3,y-4,x+6,y-7,x+6,y);ell(x,y-4,2,2,'#fff9b0',null)}
 function spark(x,y,r){g.beginPath();g.moveTo(x-r,y);g.lineTo(x,y-r);g.lineTo(x+r,y);g.lineTo(x,y+r);g.fillStyle='#fffacb';g.fill()}
 function wing(j,y,c){poly(c,j*9,y,j*33,y-16,j*31,y-5,j*25,y-3,j*28,y,j*18,y+6,j*9,y+5);line('#fff4be',2,j*17,y-2,j*29,y-10)}
 drum(9,royal?33:31,7,royal?'#af501f':dark,rim);
 drum(4,28,8,brass,royal?'#ffe069':'#accddd');
 for(const j of sides){ell(j*22,13,3.3,3.3,rim);if(royal)jewel(j*12,16,4,'#13e3dc')}
 if(i===0){
  const y=a.low?-10:-27;
  poly(dark,-20,7,-16,y,16,y,20,7);for(let j of sides){bar(brass,6,j*17,6,j*15,y);line(light,2,j*17,3,j*15,y)}
  for(let z=0;z>(y+4);z-=7)line(steel,2,-12,z,12,z);
  if(royal){for(let j of sides){bar(gold,3,j*20,y,j*20,y-29);poly(red,j*20,y-29,j*34,y-24,j*20,y-18)}}
  drum(y,25,6,brass,rim);
  for(const j of [-18,-6,6,18])bar(brass,7,j,y,j,y-8);
  poly(royal?'#c83051':'#2567bb',-22,y-11,0,y-(royal?32:26),22,y-11,0,y-6);
  line(rim,3,-20,y-11,0,y-6,20,y-11);jewel(0,y-14,6,royal?gold:ice);
  if(!royal){bar(light,2,0,y-24,0,y-36);poly(ice,0,y-37,15,y-33,0,y-29)}
 }else if(i===1){
  for(let j of sides){ell(j*17,0,11,10,dark);ell(j*17,0,7,7,brass)}
  drum(-9,18,11,dark,brass);g.save();g.translate(0,-12);g.rotate(a.angle??-.68);
  if(royal)for(let j of sides)poly(gold,-5,j*10,9,j*11,-14,j*24,-9,j*13);
  orb(-8,0,19,dark);poly(royal?dark:'#536f90',-9,-12,27,-16,27,16,-9,12);
  line(light,3,-5,-8,23,-11);
  for(let z of royal?[-6,4,20]:[-4,19]){bar(brass,4,z,-13,z,13)}
  ell(24,0,9,17,brass);ell(28,0,8,16,rim);ell(29,0,6,12,ink);
  if(royal)ell(30,0,3,7,'#ff7844',null);jewel(-13,0,7,royal?hot:ice);g.restore()
 }else if(i===4){
  drum(-5,18,9,dark,rim);g.save();g.translate(0,-12);g.rotate(a.angle??-.5);
  const w=a.low?22:29;
  for(const j of sides){
   if(royal)bar(brass,5,13,w*j,-12,17*j,-18,5*j);
   bar(royal?dark:steel,8,15,w*j,-3,j*16,-7,0);line(rim,2,14,w*j,-3,j*16);
   line(royal?ice:'#fff5bd',royal?3:2,14,w*j,-24,0);
   jewel(14,w*j,5,royal?ice:gold)
  }
  bar(brass,8,-24,0,21,0);line(ice,3,-24,0,25,0);poly(ice,35,0,18,-8,21,0,18,8);
  orb(-6,0,7,royal?ice:lagoon);g.restore()
 }else if(i===2||i===3||i===10){
  const c=i===2?'#fb4c32':i===3?'#33cafa':'#ffbf19',deep=i===2?'#ad2646':i===3?'#3769bd':'#9551b9';
  for(const j of sides){
   if(i===3)poly(ice,j*10,5,j*28,-25,j*24,5);
   if(i===2)poly(hot,12*j,6,24*j,-21,28*j,-3,21*j,5);
   if(i===10)poly(gold,j*8,4,j*27,-19,j*22,-7,j*30,-7,j*19,7)
  }
  drum(-12,17,18,deep,light);jewel(0,1,7,c);drum(-17,22,6,brass,rim);
  if(royal)for(const j of sides)wing(j,-26,i===3?'#cffaff':gold);
  poly(c,-17,-18,-6,-37,7,-37,16,-18);line(rim,3,-12,-18,11,-18);
  ell(0,-34,14,13,c);ell(0,-33,11,8,ink);for(let j of sides)ell(j*4,-33,2,3,'white',null);
  if(royal){
   poly(c,-15,-42,-18,-57,-7,-50,0,-65,7,-50,18,-57,15,-42);bar(gold,4,-14,-42,14,-42);jewel(0,-46,6,deep)
  }else{
   poly(deep,-16,-42,0,-57,11,-52,16,-42);line(rim,3,-14,-42,14,-42);jewel(-5,-47,5,c)
  }
  bar(brass,3,15,-14,22,-40);
  if(i===2){poly(hot,14,-38,16,-49,20,-45,24,-57,30,-42,26,-34);orb(22,-41,6,gold)}
  if(i===3){jewel(22,-41,11,ice);line('#fff',2,16,-41,28,-41)}
  if(i===10){poly(gold,24,-53,14,-39,21,-39,17,-30,32,-45,24,-45);line('#fff',2,22,-46,20,-42,24,-42)}
  if(royal){
   let y=-40+pop*3;
   if(i===2)orb(-25,y,8,hot);
   else if(i===3){for(let f=0;f<3;f++){let h=f*Math.PI/3+phase*.4;line('#f4ffff',3,-25+8*Math.cos(h),y+8*Math.sin(h),-25-8*Math.cos(h),y-8*Math.sin(h))}}
   else{orb(-23,y,6,gold);line('#fff792',3,-24,y,-31,-49,-26,-49,-32,-58+pop*3)}
  }
 }else if(i===5){
  for(const j of sides)poly(royal?hot:steel,j*9,8,j*25,5,j*21,-22,j*12,-12);
  poly('#482541',-19,5,-10,-34,10,-34,19,5);
  for(const j of sides)line(hot,4,j*11,4,j*5,-4,j*10,-9,j*6,-17);
  drum(-19,19,6,brass,rim);jewel(0,-6,8,hot);
  for(let j of a.low?[-1,0,1]:[0]){
   let u=17*j,v=j?-29:-40,r=a.low?9:14;
   bar(brass,6,0,-18,u,v);
   if(royal){let h=v-r-10-3*pop;poly(hot,u-r,v,u-r,v-13,u-4,v-10,u,h,u+4,v-10,u+r,v-13,u+r,v)}
   ell(u,v,r+1,r+1,brass);orb(u,v,r-2,hot);ell(u,v,r*.29,r*.5,'#fff699',null)
  }
 }else if(i===6){
  for(const j of sides){poly(plum,j*8,6,j*28,2,j*27,-31,j*12,-18);jewel(j*23,-22,9,royal?gold:'#ffa4fc')}
  drum(-9,18,14,brass,plum);
  if(royal)ring(0,-30,30,18,'#ecd3ff',2);
  let y=royal?-34+pop*3:-27;
  jewel(0,y,royal?26:22,plum);jewel(0,y,13,'#f693ff');spark(0,y,5);
  if(royal)for(let f of [0,Math.PI])jewel(30*Math.cos(phase+f),-30+18*Math.sin(phase+f),7,'#ffa4ff')
 }else if(i===7){
  drum(-6,21,10,dark,rim);g.save();g.rotate(.3);
  for(const j of sides){
   poly(royal?gold:red,j*7,-24,j*23,-8,j*24,3,j*5,-4);
   if(royal){bar(brass,9,j*15,-11,j*15,-32);poly(red,j*9,-32,j*15,-44,j*21,-32)}
  }
  poly(royal?dark:light,-11,-6,-11,-39,0,-61,11,-39,11,-6);
  poly(red,-12,-39,0,-61,12,-39);line(rim,4,-10,-38,10,-38);bar(brass,5,-10,-10,10,-10);
  orb(0,-25,8,ice);g.restore()
 }else if(i===8){
  drum(-10,22,15,steel,dark);for(const j of sides)bar(brass,6,j*19,4,j*25,-17);
  if(royal)for(const j of sides)wing(j,-13,gold);
  bar(wood,4,3,-39,6,-51,16,-54);orb(0,-24,royal?22:19,dark);
  bar(brass,5,-17,-23,17,-23);jewel(0,-24,9,red);
  if(royal){poly(hot,11,-52,11,-60,16,-58,20,-65+pop*3,23,-56,18,-50);spark(17,-55,4)}else orb(16,-54,5,hot)
 }else if(i===9){
  for(let j of sides){bar(brass,6,18*j,5,22*j,-22);orb(22*j,-25,6,ice)}
  drum(-7,15,11,iron,ice);
  for(let y=-9;y>=-33;y-=5)drum(y,royal?17:14,4,brass,ice);
  if(royal){ring(0,-42,18+pop,18+pop,'#acffff',2);for(let j of sides){
   line(ice,5,0,-41,23*j,-49,16*j,-39+pop*4,29*j,-34,22*j,-25);
   line('white',1.6,0,-41,23*j,-49,16*j,-39+pop*4,29*j,-34,22*j,-25)
  }}
  orb(0,-42,royal?14:11,ice);poly('#ffffd3',2,-52,-6,-41,0,-41,-1,-33,7,-44,1,-44)
 }else if(i===11){
  drum(-12,19,15,dark,brass);
  for(let j of sides){bar(brass,6,18*j,-4,26*j,-26,18*j,-43);orb(19*j,-43,5,red)}
  ell(0,-25,21,21,brass);orb(0,-25,17,'#ea145e');ring(0,-25,12,12,'#ffa8bb',3);jewel(0,-25,9,'#fff2ca');
  if(royal){
   g.save();g.translate(0,-26);g.rotate(.3+pop*.18);ring(0,0,33,12,'#ff6298',3);ell(32,0,4,4,'#fff5ab');g.restore();
   jewel(0,-54+2*pop,9,'#ff3f7d')
  }
 }else if(i===12){
  drum(-8,25,12,lagoon,brass);drum(-14,22,5,brass,mint);
  for(const j of sides){bar(brass,7,j*14,-10,j*23,-32);orb(j*23,-32,7,mint);if(royal)wing(j,-13,gold)}
  ell(0,-23,14,14,dark);orb(0,-23,10,mint);
  if(!a.flying){g.save();g.translate(0,-37);g.scale(1.4,1.4);boomerang(g,a.level);g.restore()}
 }else if(i===13){
  drum(-8,24,12,brass,red);
  for(let j of sides){
   ell(j*14,-18,13,23,dark);ell(j*14,-31,13,9,brass);
   orb(j*14,-36,10,red);bar(gold,3,j*14,-45,j*17,-51);
   if(royal)wing(j,-9,gold)
  }
  if(royal){ell(0,-18,13,20,brass);ell(0,-30,13,9,ink);orb(0,-32+pop*2,10,'#ff4c68');peak(0,-45,gold)}
  else jewel(0,-11,9,hot)
 }
 if(royal){jewel(0,14,6,mint);spark(25,7+pop*2,3.5)}
 g.restore();return
}
drum(10,footprint/2-8,6,iron,light);drum(8,26,6,trim,'#f4bc6c');
if(i===0||i===8){
let y=i===0&&!a.low?-25:-10;
for(let j of [-1,1]){line(ink,10,j*13,9,j*15,y);line(wood,6,j*13,9,j*15,y);line(ink,6,j*13,8,-j*12,y+4);line('#e99b50',3,j*13,8,-j*12,y+4)}
drum(y,24,7,wood,'#ffcc78');
if(i===0){for(let j of [-18,-6,6,18]){line(ink,9,j,y,j,y-7);line('#ec9949',5,j,y,j,y-7)}
poly('#16866f',-22,y-10,0,y-25,22,y-10,0,y-6);line('#90ffca',2,-16,y-11,0,y-21);ell(0,y-4,6,4,ink);line(gold,2,-3,y-4,3,y-4)}
else{line(ink,5,4,-31,10,-42,18,-39);orb(18,-39,5,hot);orb(0,-22,17,iron);line(gold,3,-9,-16,8,-16)}
}else if(i===1||i===4){
drum(-2,20,9,wood,gold);g.save();g.translate(0,-7);g.rotate(a.angle??-.55);
if(i===1){orb(-6,0,16,iron);poly(iron,-3,-10,28,-13,28,13,-3,10);line(light,3,2,-6,22,-8);ell(24,0,7,14,gold);ell(29,0,6,12,iron);ell(31,0,4,8,ink)}
else{let w=a.low?19:26;line(ink,8,15,-w,-2,-14,-8,0,-2,14,15,w);line(a.low?ice:gold,4,15,-w,-2,-14,-8,0,-2,14,15,w);line('#fff7c3',1.8,15,-w,-22,0,15,w);line(ink,8,-22,0,24,0);line(light,3,-22,0,24,0);poly(gold,32,0,19,-7,19,7)}
g.restore()
}else if(i===2||i===3||i===10){
let c=i===10?gold:i===2?hot:ice;drum(-10,17,19,iron,light);jewel(0,3,6,c);drum(-14,21,5,trim,light);
poly(c,-14,-15,-7,-30,7,-30,14,-15);ell(0,-30,12,11,c);ell(0,-29,9,6,ink);for(let j of [-4,4])ell(j,-29,1.6,2,'#fff',null);
if(i===10){poly(gold,-16,-35,-19,-48,-7,-41,0,-55,6,-41,17,-48,14,-35);line('#fffbc1',2,24,-45,17,-36,24,-36,18,-25)}else poly(c,-16,-35,6,-52,5,-43,15,-35);line(gold,3,-13,-35,12,-35);line(ink,5,16,-11,19,-32);orb(19,-33,7,c)
}else if(i===5){
poly('#592842',-19,10,-9,-29,9,-29,19,10);line(hot,5,0,5,0,-24);drum(-19,16,5,iron,gold);
for(let j of a.low?[-1,0,1]:[0]){let x=j*17,y=j?-29:-40;line(ink,8,0,-19,x,y);line(hot,3,0,-19,x,y);ell(x,y,a.low?9:13,a.low?9:13,gold);orb(x,y,a.low?7:10,hot)}
}else if(i===6){
for(let j of [-1,1])poly('#673c91',j*7,9,j*26,3,j*19,-35,j*10,-16);
drum(-7,19,12,'#8755bc',gold);jewel(0,-25,23,'#b054ff');jewel(0,-25,10,'#ffe0ff')
}else if(i===7){
drum(-4,18,10,iron,gold);g.save();g.rotate(.39);poly(hot,-8,-16,-19,4,19,4,8,-16);poly(light,-9,-12,-9,-33,0,-50,9,-33,9,-12);poly(hot,-9,-33,0,-50,9,-33);orb(0,-22,5,ice);g.restore()
}else if(i===11){drum(-10,17,19,iron,light);orb(0,-20,17,'#ff3368');jewel(0,-20,10,'#ffbaca')
}else if(i===12){
drum(-5,23,14,'#147d83','#69efe1');drum(-11,24,6,'#bd6636',gold);
for(let j of [-1,1]){line(ink,10,14*j,-12,18*j,-28);line('#58e4cc',5,14*j,-12,18*j,-28);orb(18*j,-28,6,gold)}
ell(0,-19,14,13,iron);orb(0,-20,10,'#20dbcf');
if(!a.flying){g.save();g.translate(0,-30);g.scale(1.2,1.2);boomerang(g);g.restore()}
}else if(i===13){drum(-9,23,17,iron,hot);for(let j of [-12,12]){ell(j,-19,11,18,iron);ell(j,-29,11,7,gold);orb(j,-32,8,'#ed4965')}
}else if(i===9){
drum(-8,14,15,iron,ice);for(let y of [-12,-18,-24,-30])drum(y,15,4,'#d98136',gold);orb(0,-41,11,ice);line('#f6ffff',2,-23,-30,-18,-40,-16,-35,-9,-42)
}else{orb(0,-9,21,'#c964ff');drum(-31,11,5,wood,gold);line('#ffddff',3,-13,-14,-10,-20)}
g.restore()}
function critter(e){
const a=e.x,b=e.y,k=e.k,ink='#452439',cream='#fff1bc',joints=[-1,1],phase=(e.stun>t||on(9)?0:t*(e.slow>0?6:11))+e.lane,z=Math.sin(phase),w=Math.cos(phase);
x.save();x.translate(a,b);x.lineJoin='round';x.lineCap='round';
function shape(c,...p){x.beginPath();for(let i=0;i<p.length;i+=2)x.lineTo(p[i],p[i+1]);x.closePath();x.fillStyle=c;x.fill();x.strokeStyle=ink;x.lineWidth=2.1;x.stroke()}
function dot(u,v,r,h,c,outline=true){x.beginPath();x.ellipse(u,v,r,h,0,0,7);x.fillStyle=c;x.fill();if(outline){x.strokeStyle=ink;x.lineWidth=2;x.stroke()}}
function eyes(y,d){for(let j of joints){dot(j*d,y,2.3,3.7,ink,false);dot(j*d-.5,y-1.5,.9,1,'white',false)}}
dot(0,14,k===2?23:15,5,'#66373450',false);
if(e.slow>0||e.stun>t)oval(0,11,19,6,'#9befff77',e.stun>t?'#fff069':'#affaff');
if(e.dragon){
x.translate(0,e.foam!=null&&e.bubble>t?mix(-2+z*1.6,3,clamp((t-e.foam)/.45)):-2+z*1.6);
for(let j of joints){
shape('#4677ad',j*8,2,j*19,-9+w*6,j*30,-12+w*9,j*26,4+w*6,j*20,2+w*5,j*16,9);
shape('#82e2df',j*13,1,j*26,-8+w*9,j*20,2+w*5);
dot(j*8,11,5,4,'#56c9b2');
shape('#ffd269',j*7,-14,j*17,-22,j*14,-7)}
dot(0,6,12,9,'#526995');shape('#ffcb51',-9,4,0,7,9,4,0,14);
dot(0,-5,15,12,'#62d7b7');
shape('#829acf',-16,-6,-12,-16,0,-20,12,-16,16,-6,6,-10,0,-5,-6,-10);
shape('#ffdb69',0,-20,4,-15,0,-10,-4,-15);
eyes(-5,7);dot(0,2,10,5,cream);for(let j of joints)dot(j*4,1,1,1.4,ink,false);
}else if(e.skeleton){dot(0,-6,13,12,'#fff5de');for(let j of joints){dot(5*j,-6,4,5,ink);dot(j*6,12+z*j*2,5,3,'#fff5de')}dot(0,5,7,4,'#fff5de');shape('#8553ae',-6,7,6,7,10,13,-10,13)}
else if(k===0){
// Mushroom scout
x.translate(0,-Math.abs(z)*4);
for(let j of joints)dot(j*6,12+j*z*2,5,3.5,'#ac4940');
dot(0,4,12,11,cream);eyes(5,5);
shape('#db4146',-19,-3,-15,-12,-7,-19,4,-21,14,-15,19,-5,16,0,6,-1,-4,0,-16,1);
dot(-6,-12,5,4,'#ffede1',false);dot(9,-8,3,3,cream,false);dot(-13,-5,2,2,'white',false);
shape('#87ba48',0,-19,2,-26,11,-26,7,-21)
}else if(k===1){
// Swift fox
let next=segment(Math.min(length,e.d+3),e.route);if(next.x<a-1)x.scale(-1,1);
x.translate(0,z*2);
shape('#e88025',-5,6,-19,8,-27,-3+w*4,-26,-12+w*4,-13,-5,-4,-4);
shape(cream,-24,1+w*4,-27,-12+w*4,-17,-7+w*4);
for(let j of joints)dot(j*(7+z*4),12,6,3,ink);
shape('#ffb930',-14,-20,-2,-12,8,-13,18,-22,17,-6,20,1,9,10,-3,11,-12,4);
shape(cream,-10,1,2,4,17,-1,10,8,1,10);
x.translate(4,0);eyes(-3,6);dot(1,4,3,2,ink,false)
}else if(k===2){
// Rock golem
x.translate(0,Math.abs(z)*2);
for(let j of joints){dot(j*10,14+j*z*2,8,5,'#655181');x.save();x.translate(j*19,z*j*4);shape('#8e75bd',-9,-8,2,-15,10,-7,9,10,-6,13,-10,5);shape('#d2b5ff',-9,-8,2,-15,10,-7,0,-3);x.restore()}
shape('#69528f',-16,-15,-8,-23,9,-23,16,-11,13,10,0,16,-14,9);
shape('#b693ed',-16,-15,-8,-24,9,-24,16,-11,3,-16);
shape(ink,-12,-11,0,-8,12,-11,9,-2,-9,-2);
for(let j of joints)dot(j*6,-7,3,2,'#86ffff',false);
shape('#71ffef',0,-1,5,5,0,12,-5,5)
}else{
x.translate(0,e.foam!=null&&e.bubble>t?mix(-5+z*3,2,clamp((t-e.foam)/.45)):-5+z*3);
for(let j of joints){x.save();x.scale(j,1);x.rotate(w*.44);shape('#32859f',6,-5,16,-16,30,-18,26,-6,28,2,20,0,17,7,9,4);shape('#80f5da',9,-3,16,-12,26,-15,18,-4,16,3);x.restore()}
shape('#4abdb7',-12,-17,-3,-10,5,-10,13,-18,12,3,0,14,-12,3);
dot(0,0,10,7,'#d5fff1',false);eyes(-2,5);shape('white',-3,4,1,4,-1,8)
}
x.restore();if(e.burn>0)label('🔥',a+15,b-13,14)
}
function sweep(s,from,to,leg){
for(let e of [...enemies,...(s.axe?(s.mark?[s.mark]:[]):obstacles)]){
 if((!s.axe&&!e.obstacle&&!ground(e))||e.hp<=0||s.seen[leg].has(e))continue;
 if((e.parts||[e]).some(p=>{let u=p.x-s.x,v=p.y-s.y,d=u*s.dx+v*s.dy;return d>=from-2&&d<=to+2&&Math.abs(u*s.dy-v*s.dx)<(e.boss?36:e.obstacle?29:s.axe?24:16)})){
 s.seen[leg].add(e);towerHit(e,s.damage*(!s.axe&&e.obstacle?1.5:1),s)
}}}
function advanceShots(dt){
for(const s of shots){
 s.life-=dt;
 if(s.ray){
 let old=s.age;s.age+=dt;
 if(s.axe){
 if(old<1.2)sweep(s,old*175,Math.min(210,s.age*175),0);
 if(s.age>1.2)sweep(s,Math.max(0,420-s.age*175),Math.min(210,420-old*175),1);
 if(s.life<=0){s.owner.flying=false;s.owner.clock=.65/(1+.25*(boostedLevel(s.owner)-1))}
 }else if(!old)sweep(s,0,1300,0);
 if(draft)break;continue
 }
 if(s.landed)continue;
 const e=s.target;
 if(!s.radius){
  if(e.hp<=0){s.life=0;continue}
  if(!e.obstacle){s.tx=e.x;s.ty=e.y}
 }
 if(s.life>.24+1e-9)continue;
 s.landed=true;s.life=.24;
 if(s.radius){
  const center={x:s.tx,y:s.ty};
  for(const m of [...enemies]){
   if(m.hp<=0||(s.k==="空中炸弹发射器"&&m.k!==3)||(s.k==='炸弹塔'&&!ground(m)))continue;
   const d=dist(m,center);
   if(d>s.radius)continue;
   towerHit(m,s.damage*(s.k==='炸弹塔'?1-.3*d/s.radius:1),s);
   if(m.hp>0&&s.k==='火法塔')ignite(m,s.mirror?.8:1,s.k);
   if(m.hp>0&&s.k==='冰法塔')m.slow=Math.max(m.slow||0,s.mirror?2:4);
  }
 }
 if((!s.radius||e.obstacle)&&e.hp>0)towerHit(e,s.damage,s);
 if(draft)break;
}
for(let i=shots.length-1;i>=0;i--)if(shots[i].life<=0)shots.splice(i,1)
}
// The original projectiles still resolve damage. Draw continuous beams from live locks.
function infernoArt(a){
 if(a.shift||!alive||won)return;
 const width=a.low?4.5:3+10*Math.min(1,(t-a.start)/9);
 const heads=a.low?a.beams:[a.lock];
 if(!heads)return;
 x.save();x.lineCap='round';
 heads.forEach((v,i)=>{
  if(!v||v.hp<=0||dist(a,v)>reach(a))return;
  const end=v.parts?v.parts.reduce((p,q)=>dist(a,p)<dist(a,q)?p:q):v;
  const sx=a.x+[0,-17,17][i],sy=a.y-(i?29:40);
  x.beginPath();x.moveTo(sx,sy);x.lineTo(end.x,end.y);
  for(const [scale,color] of [[2.3,'#ff471734'],[1.55,'#ff491577'],[1,'#fc4215'],[.65,'#ffac23'],[.32,'#fffbd2']]){
   x.strokeStyle=color;x.lineWidth=width*scale;x.stroke()
  }
  oval(end.x,end.y,width+3,width+3,'#ff68184d',null);
  oval(end.x,end.y,width*.45+1,width*.45+1,'#fff6ae',null)
 });
 x.restore()
}
function shotArt(s){
if(s.ray){
x.save();x.translate(s.x,s.y);x.rotate(Math.atan2(s.dy,s.dx));
if(s.axe){x.translate(175*Math.min(s.age,2.4-s.age),0);x.rotate(s.age*19);boomerang(x,s.owner.level)}
else{for(let [w,f] of [[16,'#ed246b55'],[7,'#ff385c'],[3,'#fffdd5']]){x.globalAlpha=Math.min(1,s.life*8);x.fillStyle=f;x.fillRect(0,-w/2,1300,w)}}
x.restore();return}
if(!s.landed&&!s.radius&&s.target.hp<=0)return;
const k=s.k,age=s.duration-s.life-s.delay;
if(age<0)return;
const p=s.landed?1:Math.min(1,age/s.fly),q=Math.max(0,(age-s.fly)/.24),a=s.x,b=s.y;let dx=s.tx-a,dy=s.ty-b;
const fire=k==='火法塔',frost=k==='冰法塔',bomb=k==='炸弹塔'||k==='空中炸弹发射器',ball=k==='加农炮',rocket=k==='防空火箭',bolt=k==='X连弩',bamboo=k==='激光炮',zap=k==='特斯拉电磁塔'||k==='电法塔',gem=k==='巨型之塔';
const color=fire?'#ff7921':frost?'#79faff':bomb?'#ffac38':ball?'#ffcc67':rocket?'#ff6042':bolt?'#76daff':bamboo?'#a3ef45':gem?'#dc7aff':k==='电法塔'?'#ffcd19':zap?'#46dbff':'#ffdb80';
const arc=k==='空中炸弹发射器'?88:bomb?63:fire?23:ball?14:rocket?36:0;
const pos=r=>[a+dx*r,b+dy*r-4*arc*r*(1-r)];
function path(f,w,pts){x.beginPath();for(let v of pts)x.lineTo(...v);x.strokeStyle=f;x.lineWidth=w;x.stroke()}
function poly(f,...pts){x.beginPath();for(let v of pts)x.lineTo(...v);x.closePath();x.fillStyle=f;x.fill();x.strokeStyle='#452d4288';x.lineWidth=1;x.stroke()}
function dot(u,v,r,f){oval(u,v,r,r,f,null)}
function glow(u,v,r){let g=x.createRadialGradient(u,v,0,u,v,r);g.addColorStop(0,color);g.addColorStop(1,color+'00');dot(u,v,r,g)}
x.save();x.lineCap=x.lineJoin='round';
if(p<1){
let [u,v]=pos(p);
if(zap){
dx*=p;dy*=p;let pts=[[a,b]],d=Math.hypot(dx,dy)||1;
for(let j=1;j<9;j++){let r=j/9,n=Math.sin(j*47+Math.floor(age*32)*23)*7;pts.push([a+dx*r-dy/d*n,b+dy*r+dx/d*n])}
pts.push([u,v]);path(color+'60',10,pts);path(color,5,pts);path('#fffad4',1.9,pts);
glow(u,v,17);dot(u,v,4,'#fff')
}else{
if(p<.48){glow(a,b,ball?22:13);if(ball)dot(a,b,7,'#fff9b0')}
for(let j=1;j<=7;j++){let r=p-j*.037;if(r<0)break;let [h,l]=pos(r);x.globalAlpha=(8-j)*.085;
if(fire||frost||gem||rocket||ball||bomb)dot(h,l+Math.sin(j*8+p*9)*2,rocket||ball||bomb?2+j*.65:8-j*.8,rocket||ball||bomb?'#ffefd4':color)}
x.globalAlpha=1;x.translate(u,v);x.rotate(Math.atan2(dy-4*arc*(1-2*p),dx));
if(ball||bomb){let r=bomb?11:8;dot(0,0,r+1,'#31253b');dot(-1,-1,r-1,'#46546c');dot(-3,-3,2.6,'#d7eeff');if(bomb){path('#663514',3,[[-7,-6],[-12,-10],[-15,-7]]);dot(-15,-7,3,'#ffda41')}}
else if(fire){glow(0,0,23);poly(color,[-23,-3],[-6,-8],[6,0],[-6,8],[-17,6],[-12,1]);dot(0,0,10,color);dot(1,0,7,'#ffdc49');dot(3,-1,4,'#fffbbc')}
else if(frost||gem){glow(0,0,19);poly(color,[-13,0],[-5,-8],[16,0],[-5,8]);poly('#f5ffff',[-12,0],[-5,-6],[14,0]);path('#ffffff',1.5,[[-6,4],[3,2]])}
else if(rocket){poly('#ff9815',[-9,-5],[-25,0],[-9,5]);poly('#e3f4fc',[-11,-5],[6,-5],[14,0],[6,5],[-11,5]);poly(color,[5,-5],[15,0],[5,5]);poly(color,[-6,0],[-15,-9],[-13,8])}
else{let r=bolt?10:15;path('#472941',5,[[-r,0],[6,0]]);path(bamboo?'#9bd546':bolt?'#8addff':'#ffe5b0',2.6,[[-r,0],[6,0]]);poly(bamboo?color:'#eafaff',[3,-5],[14,0],[3,5]);for(let j of [-1,1])poly(bamboo?color:bolt?'#47abff':'#f56c46',[-r,0],[-r-4,j*5],[-r+3,j*4],[-r+6,0])}
}
}else{
x.translate(s.tx,s.ty);x.globalAlpha=1-q;let r=(s.radius||22)*Math.sqrt(q);
if(s.radius){x.beginPath();x.arc(0,0,r,0,7);x.strokeStyle=color;x.lineWidth=4*(1-q)+1;x.stroke();x.fillStyle=color+'35';x.fill()}
glow(0,0,(ball||bomb||rocket?36:20)*(1-q)+3);
for(let j=0;j<(s.radius?10:5);j++){x.rotate(s.radius?.62832:1.25664);
if(frost||gem)poly(color,[r*.62,-3],[r+6,0],[r*.62,3]);
else if(bomb||rocket||ball||fire){dot(r*.7,0,1+6*(1-q),j%2?color:'#fff4ac');if(!fire)dot(r*.9,4,2+5*q,'#62485a88')}
else path(j%2?color:'#fffdeb',2,[[r*.55,0],[r+2,0]])}
}
x.restore()}

function face(a,b){for(let j of [-1,1]){oval(a+j*9,b,3,5,'#41293b',null);oval(a+j*9-1,b-2,1,1,'white',null);oval(a+j*15,b+6,4,2,'#ff927d',null)}oval(a,b+5,3,2,'#673743',null)}
let nextSound=0,voices={},exitAt=null,arrival=0,runes=-5,reveal=null;
const hue=L===5?'#f24439':L===10?'#a38369':'#ac55df';
const highlight=L===5?'#ff9f55':L===10?'#e2c59d':'#ec9aff';
function enterBoss(){
 arrival=artTime;bossTrack=L;beat=0;
 slide(74,259,.42,.079);
 chime(L===5?[48,55,60,64,67]:L===10?[48,43,48,55,60]:[69,72,76,83,88],.13,.081,L===15?'sine':'triangle')
}
function leaveBoss(){
 exitAt=artTime;music(true);
 if(L===5){slide(320,62,.6,.07);chime([79,84,88],.093,.038,'sine',.35)}
 if(L===10)for(let j=0;j<4;j++)slide(145+j*35,45,.22,.06,'triangle',j*.085);
 if(L===15)chime([95,91,88,83,76,69],.087,.051,'sine')
}
function capsule(a,b,w,h,r,fill,stroke){
 x.beginPath();x.roundRect(a,b,w,h,r);x.fillStyle=fill;x.fill();
 if(stroke){x.strokeStyle=stroke;x.lineWidth=3;x.stroke()}
}
function spark(a,b,r,color,angle=0){
 x.save();x.translate(a,b);x.rotate(angle);x.beginPath();
 for(let i=0;i<10;i++){let f=i*Math.PI/5,d=i%2?r*.48:r;x.lineTo(Math.sin(f)*d,-Math.cos(f)*d)}
 x.closePath();x.fillStyle=color;x.fill();x.strokeStyle='#994b28';x.lineWidth=1.4;x.stroke();x.restore()
}
function spell(a,b){
 const f=(artTime-runes)/1.15;if(f<0||f>=1)return;
 x.save();x.translate(a,b+14);x.scale(1,.57);x.rotate(2*f);x.globalAlpha=1-f;
 const r=44+45*f;
 ring(0,0,r,'#ffd4ff',5);ring(0,0,r-9,'#8839bc',3);
 for(let i=0;i<6;i++){
  x.rotate(Math.PI/3);spark(r,0,9,'#ffee70');
  x.beginPath();x.moveTo(r-9,0);x.lineTo(-(r-9)/2,(r-9)*.866);x.strokeStyle='#fff4fe';x.lineWidth=3;x.stroke()
 }
 x.restore()
}
function stoneCracks(a,b,ratio){
 x.save();x.translate(a,b);x.lineCap='round';x.lineJoin='round';
 for(let j=0;j<4;j++){
  let f=clamp((1-ratio-j*.17)*3);if(!f)continue;
  x.save();if(j%2)x.scale(-1,1);
  x.translate(j<2?-27:-44,j<2?11:1);
  x.scale(.5+.5*f,f);
  for(let pass=0;pass<2;pass++){
   x.beginPath();x.moveTo(0,0);x.lineTo(10,-3);x.lineTo(7,6);x.lineTo(16,12);
   x.strokeStyle=pass?'#ffdc77':'#482940';x.lineWidth=pass?1.6:5;x.stroke()
  }
  x.restore()
 }
 x.restore()
}
function bossBody(){
 const a=boss.x,b=boss.y,f=clamp((artTime-arrival)/.52);
 if(L===15)spell(a,b);
 if(f<1){
  x.save();x.globalAlpha=1-f;ring(a,b+21,24+58*f,'#fff8ad',6,12+21*f);
  for(let j=0;j<9;j++)spark(a+Math.sin(j*7)*75*f,b-56*f+Math.cos(j*7)*45*f,8,'#ffdf62',j+f);
  x.restore()
 }
 x.save();x.translate(a,b-16*Math.sin(Math.PI*f));
 const scale=.65+.35*f+.22*Math.sin(Math.PI*f);x.scale(scale,scale);
 bossArt({...boss,x:0,y:0},L);
 if(L===10)stoneCracks(0,Math.sin(t*6)*3,boss.hp/boss.max);
 x.restore()
}
function farewell(){
 const f=(artTime-exitAt)/1.12;if(f>=1)return;
 x.save();x.translate(boss.x,boss.y);x.globalAlpha=clamp((1-f)*4);
 if(L===5){
  x.save();x.translate(0,f*12);x.rotate(.22*Math.sin(f*24)*(1-f)+1.43*clamp((f-.43)*2.6));
  bossArt({x:0,y:0},5);x.restore();
  for(let i=0;i<4;i++){let u=f*6+i*1.57;spark(Math.sin(u)*37,-43+8*Math.cos(u),10,'#ffe441',u)}
 }else if(L===10){
  for(let i=0;i<13;i++){
   x.save();x.translate(Math.sin(i*17)*(23+f*78),18-(70+i%4*12)*Math.sin(f*Math.PI)-25*(1-f)*Math.cos(i));
   x.rotate(i+f*7);capsule(-9,-8,19,16,4,i%2?'#9890a1':'#ae967d','#51374c');capsule(-6,-5,10,4,2,'#ffdda6');x.restore()
  }
 }else{
  x.save();x.globalAlpha*=clamp(1-f*2.1);bossArt({x:0,y:0,fading:true},15);x.restore();
  for(let j=0;j<12;j++){
   x.save();x.globalAlpha*=Math.sin(f*Math.PI)*.77;
   oval(Math.sin(j*7)*(20+48*f),Math.cos(j*7)*29-63*f,11+16*f,12+14*f,j%2?'#ce91ff':'#9b4abb',null);x.restore();
   if(j%2)spark(Math.cos(j*8)*61*f,-95*f+23*Math.sin(j),6,'#fff8ce',j+f)
  }
 }
 x.restore()
}
function bossOverlay(){
 if(reveal&&artTime-exitAt>=1.12){reveal.hidden=false;reveal=null}
 if(!boss)return;
 if(exitAt!==null){farewell();return}
 const age=artTime-arrival,ratio=clamp(boss.hp/boss.max);
 x.save();x.textAlign='center';x.textBaseline='alphabetic';
 if(age<1.5){
  x.save();x.globalAlpha=clamp(age*7)*clamp((1.5-age)*4);
  x.shadowColor='#ff3f26';x.shadowBlur=24;x.strokeStyle='#ff7058';x.lineWidth=9;x.strokeRect(0,0,1080,600);x.shadowBlur=0;
  x.translate(540,526+22*(1-clamp(age*6)));
  capsule(-185,-39,370,80,22,'#542c3aef','#ffda79');
  capsule(-179,-33,358,36,16,hue);
  label('强敌登场  ·  '+boss.name,0,-7,23);
  label(L===5?'半血后狂暴，跑得更快、打得更疼！':L===10?'击败后会分裂成两个小石头人！':'小心！她会不断召唤小骷髅！',0,28,17);
  spark(-154,-15,11,'#fff59c',age);spark(154,-15,11,'#fff59c',-age);x.restore()
 }
 x.translate(540,78);
 capsule(-177,-19,354,38,18,'#502f39','#ffd780');
 const w=182*ratio;
 capsule(-57,-11,182,22,10,'#291e30');
 if(w>0){capsule(-57,-11,w,22,10,hue);capsule(-57,-10,w,8,5,highlight)}
 if(boss.rage)for(let j=0;j<13;j++){
  let f=(artTime*2+j*.38)%1;
  const u=-55+j*w/13;
  x.beginPath();x.moveTo(u-5,-6);x.quadraticCurveTo(u-8,-15,u+4*Math.sin(j+artTime*8),-14-9*f);x.quadraticCurveTo(u+8,-13,u+5,-6);
  x.fillStyle=j%2?'#ffb21d':'#ff6226';x.fill()
 }
 oval(-168,0,26,26,highlight,'#5a2f36');x.save();x.translate(-168,1);x.scale(.46,.46);bossArt({x:0,y:0,rage:boss.rage},L);x.restore();
 label(boss.name,-101,6,17);label(Math.ceil(100*ratio)+'%',150,6,15);
 label((boss.rage?'狂暴 · ':'')+Math.ceil(boss.hp)+' / '+boss.max,34,6,15);
 x.restore()
}
