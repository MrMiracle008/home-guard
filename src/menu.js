function journey(content,note){
 content.className='journey';
 const p=progress(forest);
 content.innerHTML='<div class="album"><div class="landscape"><h2>'+chapter.title+'</h2><div class="hillFriends"><canvas></canvas><canvas></canvas><canvas></canvas></div><div class="starPair">普通 ★ '+sumStars(false)+' / '+chapter.maxStars+'　 困难 ★ '+sumStars(true)+' / '+chapter.maxStars+'</div><button class="enterForest">▶　进入选关</button></div><div class="honors"><h2>守护纪念章</h2>'+honors.map(([id,title,name,read,goal],i)=>{
  const done=p.medals.includes(id);
  return '<div class="award">'+medallion(i,done)+'<div><strong>'+title+'</strong><small>'+name+'　'+read()+' / '+goal+'</small><div class="meter"><div style="width:'+read()/goal*100+'%"></div></div></div><span>'+(done?'已获得':'未获得')+'</span></div>'
 }).join('')+'</div></div>';
 content.querySelectorAll('canvas').forEach((c,i)=>paintPortrait(c,[4,2,3][i]));
 const heading=content.querySelector('.landscape h2');
 heading.textContent=chapter.title;
 if(chapters.length>1){
  const picker=document.createElement('select');
  picker.setAttribute('aria-label','选择章节');
  for(const c of chapters)picker.add(new Option(c.title,c.id,false,c===chapter));
  picker.onchange=()=>{chapter=chapters[picker.selectedIndex];start(1,'chapters')};
  heading.replaceChildren(picker)
 }
 content.querySelector('.enterForest').onclick=()=>show('levels');
 note.textContent=persistent?'徽章仅作纪念　·　'+(p.partnerBonus?'满星伙伴名额已获得':'双难度满星再送一个伙伴名额')+'　·　可收集伙伴 '+credits()+' 位':'当前进度仅保留在本次游戏中'
}

function show(page){
lobby.hidden=false;pick.hidden=true;lobby.classList.remove('dusk');
lobby.innerHTML='<div class="sky"></div><div class="land"></div><div class="bar"><button id="return">'+(page==='home'?'★ '+totalStars()+' / '+maxTotal():page==='levels'?'‹ 章节':'‹ 主菜单')+'</button><div class="soundRack"></div></div><div id="content"></div><div class="note"></div>';
let content=lobby.querySelector('#content'),note=lobby.querySelector('.note');
lobby.querySelector('#return').onclick=()=>show(page==='chapters'?'home':'chapters');
audioSwitches(lobby.querySelector('.soundRack'));
if(page==='home'){
content.innerHTML='<h1>守护家园</h1><div class="subtitle">✦　{{label}}　✦</div><div class="friends"><canvas></canvas><canvas></canvas><canvas></canvas></div><button class="play">▶　选择章节</button><div class="books"><button class="book fieldlink">家园图鉴</button><button class="book helpLink">❔ 帮助</button></div>';
content.querySelectorAll('canvas').forEach((a,i)=>paintPortrait(a,[5,2,9][i]));refreshNews();
content.querySelector('.play').onclick=()=>show('chapters');
content.querySelector('.fieldlink').onclick=()=>guide();content.querySelector('.helpLink').onclick=manual;
note.textContent=persistent?'点击星星查看纪念章 · 每 10 星可收集一位伙伴':'当前环境只保留本次进度';
}else if(page==='chapters'){journey(content,note)}else if(page==='levels'){
content.className=hard?'chooser night':'chooser';
lobby.classList.toggle('dusk',hard);
if(hard)lobby.querySelector('.sky').innerHTML=Array.from({length:38},(_,i)=>'<i style="left:'+((i*29+4)%99)+'%;top:'+((i*13+4)%68)+'%;font-size:'+(i%4*.36+.55)+'cqw">✦</i>').join('');
content.innerHTML='<div class="modes"><button aria-pressed="'+!hard+'">☀ 普通　★ '+sumStars(false)+'/'+chapter.maxStars+'</button><button aria-pressed="'+hard+'">☾ 困难　★ '+sumStars(true)+'/'+chapter.maxStars+'</button></div><div class="route"></div>/*LAB*/<button id="rules">'+(progression?'闯关解锁':'自由选关')+' ⇄</button>/*END*/';
content.querySelectorAll('.modes button').forEach((b,i)=>b.onclick=()=>{hard=save.lastHard=!!i;persist();start(1,'levels')});
/*LAB*/content.querySelector('#rules').onclick=()=>{progression=!progression;chapterTesting=progression;start(1,'levels')};
/*END*/for(let j=1;j<=chapter.levels;j++){let b=document.createElement('button'),ok=unlocked(j,hard),n=score(hard)[j-1];b.disabled=!ok;
b.innerHTML='<span>'+['','🍄','🦊','⛰️','🌙','🌋','🍎','🌊','🍯','🍀','🪨','🌻','🪁','🎋','🌠','🌙'][j]+'</span>第 '+j+' 关<br>'+names[j].split(' ·')[0]+'<div class="rating">'+(ok?'★'.repeat(n)+'<em>'+'★'.repeat(3-n)+'</em>':'🔒')+'</div><small>'+(j%5===0?['血怒兽','戈仑石人','女巫'][j/5-1]:({3:'双路交汇',4:'初遇空军',6:'双路夹击',8:'双路夹击',7:'地面怪海',9:'空中突袭',11:'重甲先锋',12:'三路合流',13:'空中怪群',14:'重甲军团'}[j]||'单路来袭'))+'</small>';
if(hard){
 const [life,attack]=boost(j);
 const tag=document.createElement('small');
 tag.className='modifiers';
 tag.textContent=j===5?'生命 +10%～38%　攻击 +16%':'生命 +'+life+'%　攻击 +'+attack+'%';
 b.append(tag)
}
b.onclick=()=>start(j,'play');content.querySelector('.route').append(b)}
note.textContent=hard?'卡片显示怪物生命与攻击加成　·　点选关卡后可查怪物情报':/*LAB*/!progression?'点击左下角切换闯关解锁 · 自由选关可直接挑战全部 30 关':/*END*/'普通通关后开启下一关和本关困难 · 两种难度分别保存最高星数'







}}
lobby.onclick=e=>{if(e.target.closest('button'))clickNote()};
function leave(){start(1,'levels')}
document.querySelector('#leave').onclick=()=>{clickNote();leave()};
document.querySelector('#again').onclick=()=>start(L,'play');
function result(){
let n=hp/maxHP>.8?3:hp/maxHP>.4?2:1,first=!hard&&L<chapter.levels&&!collected(L),fresh=!bestStars[L-1],before=!!progress(forest).partnerBonus;let medals=[];
if(won){if(first&&L<chapter.levels)notifyEntry('tower',L);bestStars[L-1]=Math.max(bestStars[L-1],n);medals=grantHonors();persist()}
const end=document.querySelector('#end');const delay=won&&exitAt!==null?Math.max(0,1.12-artTime+exitAt):0;
if(delay)reveal=end;end.hidden=!!delay;
chime(won?[60,64,67,72,76,79,84]:[67,64,60,55,57],won?.095:.14,.062,'triangle',delay);
end.classList.add('summary');
const reward=!before&&progress(forest).partnerBonus?'双难度满星！图鉴额外赠送一位伙伴':!hard&&fresh?'本关困难已解锁':credits()?'图鉴可收集伙伴':'累计 ★ '+totalStars()+' / '+maxTotal();
end.innerHTML='<h2>'+(won?'守护成功！':'再试一次吧')+'</h2><div>'+modeLine+' · '+pets[pet][1]+'</div>'+(won?'<div class="rating">'+'★'.repeat(n)+'☆'.repeat(3-n)+'</div>剩余生命 '+(hp*100/maxHP).toFixed(1)+'% · 最佳 '+bestStars[L-1]+' 星<br>'+reward:'<strong class="attempt">坚持到第 '+wave+' / '+waves+' 波</strong>')+'<div class="quickStats">消灭 '+log.kills+' 只　·　'+durationText()+' <button class="reportOpen">战斗统计 ›</button></div><p><button>选关</button> <button>重玩</button> '+(won&&!hard?'<button class="toHard">挑战困难</button> ':'')+(won&&canNext()?'<button data-next>下一关 ▶</button>':'')+'</p>';
if(medals.length){
 const row=document.createElement('div');row.className='newHonors';row.textContent='新徽章 · '+medals.join('　');end.querySelector('.quickStats').before(row);
 chime([76,83,88,91],.085,.045,'sine',delay+.75)
}
end.querySelectorAll('p button').forEach((b,i)=>b.onclick=()=>{clickNote();if(!i)return leave();if(b.classList.contains('toHard')){hard=save.lastHard=true;persist()}start(b.hasAttribute('data-next')?L+1:L,'play')});music(false)
end.querySelector('.reportOpen').onclick=openReport;
if(won&&first&&L<chapter.levels)guide('reward',L);
if(won&&!hard&&L===1&&(replay||learned.played&&!learned.rated))
 tip('你守住了家园！','这次拿到了 '+n+' 颗星！通关得一星，剩余生命超过 40% 得两星，超过 80% 得三星。重玩会保留最高星数。',[],'查看奖励',()=>remember('rated'))
}

function opening(){
 const screen=document.createElement('div');screen.id='opener';
 const glints=Array.from({length:22},(_,i)=>'<i style="left:'+((i*37)%96+1)+'%;top:'+((i*23)%29+4+(i%2?54:0))+'%;font-size:'+(1.4+i%3*.83)+'cqw;animation-delay:-'+i*.14+'s">✦</i>').join('');
 screen.innerHTML='<div class="sky"></div><div class="rainbow"></div><div class="land"></div>'+glints+'<div class="cast"><canvas></canvas><canvas></canvas><canvas></canvas></div><div class="wordmark">守护家园</div><div class="byline"><div>Made by Mr.Miracle</div></div><button>跳过 ›</button>';
 main.append(screen);
 screen.querySelectorAll('canvas').forEach((cv,i)=>paintPortrait(cv,[1,2,3][i]));
 const home=main.querySelector('#lobby');home.inert=true;
 function finish(){home.inert=false;screen.remove()}
 screen.onclick=finish;screen.onanimationend=e=>{if(e.target===screen)finish()}
}
msg();if(page==='play'){picker();raf=requestAnimationFrame(frame);if(replay)practice();else if(!hard&&L===1&&!learned.intro)welcome();else if(!hard&&L===2&&!learned.intel)intelTip();else if(!hard&&L===4&&!learned.air)airLesson()}else show(page)
if(openingPending&&page==='home'){openingPending=false;opening()}
}
start()
