function cancelAim(){aim=null;ui.className='';ui.replaceChildren();foot.hidden=false;msg()}
function requestTarget(info){
 foot.hidden=true;ui.className='aim';ui.innerHTML='<span>'+info+'</span>';
 const b=document.createElement('button');b.textContent='取消';b.onclick=cancelAim;ui.append(b)
}
function finishSkill(){log.skills++;
 if(aim)cancelAim();
 ready=t+(fastSkills?Math.min(pet===3?5:pet===1?4:3,pets[pet][3]):pets[pet][3]);performed=t;skill.hidden=true;
 if(pet!==3){tone(74,.13,.055);tone(81,.26,.045,.09);tone(86,.27,.04,.18)}
 msg()
}
c.onpointermove=ev=>{
 if(!aim)return;
 const p=point(ev);
 aim.hover=pet===0?closestRoad(p):pads.find(q=>freePad(q)&&dist(q,p)<41)
};
function targetSkill(p){
 if(!aim)return;
 if(dist(p,{x:993,y:414})<48)return cancelAim();
 if(pet===0){const q=closestRoad(p);if(!q)return requestTarget('请点在金色道路上');honey={...q,start:t,land:t+.55,end:t+12.55};finishSkill();return}
 const a=towers.find(a=>dist(a,p)<41);
 if(sourceOK(a)){aim.a=a;aim.hover=null;requestTarget(a.kind+' · 点闪光空位'+(pet===5?'搬家':'放置镜像'));return}
 if(!aim.a)return requestTarget(pet===5?'请点选一座建筑':'请选择未在切换的攻击塔');
 const spot=pads.find(q=>freePad(q)&&dist(q,p)<41);
 if(!spot)return requestTarget('请选择闪光的空位');
 const src=aim.a;
 if(pet===5){
  src.carry={x:src.x,y:src.y,start:t};src.x=spot.x;src.y=spot.y;
  src.lock=null;src.clearing=false;src.beams=null
 }else{
  towers.push({...spot,kind:src.kind,level:src.level,low:!!src.low,mirror:true,invest:0,clock:0,origin:{x:src.x,y:src.y},made:t,until:t+16})
 }
 finishSkill()
}
function blocked(){
 if(!run||draft||!alive||won)return '等待开战或继续';
 if(t+1e-7<ready)return '冷却 '+Math.ceil(ready-t)+' 秒';
 if(pet===5||pet===10){
  if(!towers.some(sourceOK))return pet===5?'先建造一座建筑':'先建造一座攻击塔';
  if(!pads.some(freePad))return '需要空闲建筑位'
 }
 if(pet===6&&!enemies.some(e=>e.k===3))return '等待空军';
 if(pet===1&&!enemies.some(ground))return '等待地面敌人';
 if((pet===7||pet===3)&&!enemies.length)return '等待怪物';
 return ''
}
cast.onclick=()=>{
 if(!pets[pet][3]||blocked()||aim)return;
 if([0,5,10].includes(pet)){
  menu(null);aim={};requestTarget(pet===0?'选择一段道路铺蜂蜜':pet===5?'点选要搬走的建筑':'点选要复制的攻击塔');return
 }
 if(pet===3)breath=t;
 if(pet===1)roll={start:t,seen:new Set()};
 if(pet===6)for(const e of enemies)if(e.k===3){e.foam=t;e.bubble=t+8.45}
 if(pet===7){
  rewind=t;
  for(const e of enemies){
   const hist=e.history||[],goal=Math.max(e.born,t-7);
   e.back={start:t,end:t+1.6,goal,trail:[...hist,[t,e.d]]}
  }
  if(boss?.hp>0&&L===15)boss.summon+=1.6
 }
 finishSkill()
};
function sampleHistory(trail,time){
 let i=trail.length-1;
 while(i>0&&trail[i-1][0]>time)i--;
 if(i<=0)return trail[0][1];
 const [s,d]=trail[i-1],[u,v]=trail[i];
 return mix(d,v,clamp((time-s)/(u-s||1)))
}
function placeEnemy(e){
 if(e.d>=length){e.x=e.boss?924:934;e.y=418+e.lane*.7;return}
 const step=length/lens[e.route||0],p=segment(e.d,e.route),n=segment(e.d+step,e.route);
 e.x=p.x-(n.y-p.y)*e.lane*.65;e.y=p.y+(n.x-p.x)*e.lane*.65;
 const f=pet===1||pet===7?clamp(1-(length-e.d)/step/20):0;
 if(f){e.x=mix(e.x,e.boss?924:934,f);e.y=mix(e.y,418+e.lane*.7,f)}
}
function travel(e,dt){
 if(e.slow>0){log.slow+=Math.min(dt,e.slow);e.slow-=dt}
 if(pet===7){
  const h=e.history??=[[e.born,e.d]];
  if(t-h.at(-1)[0]>=.065)h.push([t,e.d]);
  while(h.length>2&&h[1][0]<t-7.2)h.shift()
 }
 const sticky=honey&&t>=honey.land&&t<honey.end&&ground(e)&&dist(e,honey)<=122.5;
 if(sticky)e.sticky=t+3;
 if(e.back){
  const b=e.back,f=clamp((t-b.start)/(b.end-b.start)),u=f*f*(3-2*f);
  e.d=b.trail?sampleHistory(b.trail,mix(b.start,b.goal,u)):mix(b.d,b.goal,u);
  if(f>=1)e.back=null
 }else if(e.d<length){
  const step=length/lens[e.route||0]*e.speed*(on(9)||e.stun>t?0:(on(5)?.65:1))*(e.slow>0?.7:1);
  e.d=Math.min(length,e.d+step*dt*(sticky?.6:1)*(bubbled(e)?.75:1))
 }
 placeEnemy(e)
}
function companions(dt){
 for(let j=towers.length-1;j>=0;j--){
  const a=towers[j];if(a.carry&&t>=a.carry.start+.8)a.carry=null;
  if(a.mirror&&t>=a.until){towers.splice(j,1);pops.push({...a,k:1,title:'✦',end:t+1.6})}
 }
 if(honey&&t>=honey.end)honey=null;
 if(roll){
  const front=length*(1-clamp((t-roll.start)/3.3));
  for(const e of [...enemies])if(ground(e)&&e.d>=front&&!roll.seen.has(e)){
   roll.seen.add(e);hit(e,600);
   if(e.hp>0)e.back={start:t,end:t+.36,d:e.d,goal:Math.max(0,e.d-(e.boss?35:105)*length/lens[e.route||0])}
  }
  if(front<=0)roll=null
 }
 if(pet===8&&obstacles.length){
  if(t>=nextDig-.85&&!dig){
   let a=focus?.obstacle?focus:obstacles.slice().sort((a,b)=>a.hp/a.max-b.hp/b.max||dist(a,{x:993,y:414})-dist(b,{x:993,y:414}))[0];
   dig={a,start:t}
  }
  if(t>=nextDig){
   const a=focus?.obstacle?focus:dig.a.hp>0?dig.a:obstacles.slice().sort((a,b)=>a.hp/a.max-b.hp/b.max||dist(a,{x:993,y:414})-dist(b,{x:993,y:414}))[0];
   log.skills++;nextDig=t+(fastSkills?3:16);performed=t;dig=null;
   pops.push({...a,k:1,title:'开挖！',end:t+1.6});hit(a,a.max*.35)
  }
 }
}
function statusPet(){
 if(pet===2)return t<shield?'护盾':carrots+' / 3';
 if(pet===9)return '+'+beatBonus()+'%';
 if(pet===8)return obstacles.length?Math.max(0,Math.ceil(nextDig-t))+'秒':'挖完啦';
 return pets[pet][6]
}



function petArt(x,pet,phase){
function oval(a,b,w,h,f,s=edge){x.beginPath();x.ellipse(a,b,w,h,0,0,7);x.fillStyle=f;x.fill();if(s){x.strokeStyle=s;x.lineWidth=2.5;x.stroke()}}
function label(v,a,b,n){x.font='bold '+n+'px system-ui';x.textAlign='center';x.fillStyle='white';x.fillText(v,a,b)}
function leaf(a,b,w,h,turn,c){x.save();x.translate(a,b);x.rotate(turn);oval(0,0,w,h,c);x.restore()}
function eye(a,b){
if(!alive){line([a-3,b-3],[a+3,b+3]);line([a-3,b+3],[a+3,b-3])}
else if(won||phase%5>4.84)line([a-4,b],[a,b-4],[a+4,b])
else{oval(a,b,3.5,5,'#412938',null);oval(a-1,b-2,1.5,1.5,'white',null)}}
const pulse=Math.sin(phase*4),gold='#ffbd25',milk='#fffdf1';
x.lineJoin='round';x.lineCap='round';
const brown=['#be713d','#38835f','#fff4dd','#e75632','#ffb828'][pet],edge='#623733',cream='#ffdfa1';
function line(...pts){x.beginPath();pts.forEach(([u,v])=>x.lineTo(u,v));x.strokeStyle='#502b29';x.lineWidth=3;x.lineCap='round';x.stroke()}
function fin(points,f){x.beginPath();points.forEach(p=>x.lineTo(...p));x.closePath();x.fillStyle=f;x.fill();x.lineWidth=2;x.strokeStyle=edge;x.stroke()}
if(pet>=5){
 const pair=[-1,1],sea='#38cfcc',ink='#493047',rose='#ff947d',fur='#ba6a37',light='#ffe8b2',dark='#7e4129';
 function paw(j,y,c){leaf(j*11,y,10,6,j*.24,c)}
 function glint(a,b,r){
  x.beginPath();for(let i=0;i<8;i++){let t=i*Math.PI/4,z=i%2?r*.32:r;x.lineTo(a+Math.cos(t)*z,b+Math.sin(t)*z)}x.closePath();x.fillStyle='#fff9b0';x.fill()
 }
 function stick(c,r,...p){line(...p);x.lineWidth=r;x.strokeStyle=c;x.stroke()}
 function helmet(y,miner=false){
  oval(0,y,25,16,miner?'#f47730':'#ffba20');
  oval(-5,y-5,16,6,'#ffe985',null);
  oval(0,y-4,5,12,'#ffcc43');oval(-2,y+9,30,5,gold);
  if(miner){oval(-7,y+1,11,11,ink);oval(-7,y+1,8,8,'#fff17b');oval(-9,y-1,5,5,milk,null)}
 }
 x.save();x.translate(0,1.55*pulse);
 if(pet===5){
  x.save();x.translate(29,11);x.rotate(.65+pulse*.08);oval(0,0,12,24,'#984a2c');
  for(let v of [-8,0,8])for(let j of pair)stick('#5d322b',1.3,[-9,v+j*6],[9,v-j*6]);x.restore();
  oval(0,14,21,19,'#409cda');for(let j of pair){paw(j,31,dark);oval(j*20,-21,8,9,fur)}
  oval(0,-8,26,21,fur);oval(0,-2,22,13,'#ffc375',null);
  for(let j of pair){eye(j*11,-9);oval(j*16,-3,4,2.5,rose,null)}
  oval(0,2,8,5,ink);for(const j of pair)fin([[j*.1,0],[j*5,0],[j*4,7],[0,7]],milk);
  oval(0,-4,6,4,ink);helmet(-31);
  x.translate(-6,-pulse*1.5);fin([[-14,27],[-12,12],[-15,10],[-15,5],[-8,5],[-8,9],[-3,9],[-3,5],[3,5],[3,9],[8,9],[8,5],[14,5],[14,11],[11,13],[13,27]],'#ffe2a4');
  oval(0,23,4,5,dark);line([-10,14],[10,14]);
  for(let j of pair)leaf(j*16,18,6,9,j*.7,fur)
 }else if(pet===6){
  leaf(21,24,8,19,.96,fur);oval(0,14,19,20,fur);oval(0,15,14,16,light,null);
  for(let j of pair){paw(j,30,fur);oval(j*22,-24,7,7,fur)}
  oval(0,-12,26,22,fur);oval(0,-6,23,16,light,null);
  for(const j of pair){
   eye(j*11,-11);oval(j*16,-4,4,2,rose,null);
   for(let k of [0,1])stick(dark,1.6,[j*16,-1+k*3],[j*28,-3+k*6]);
   oval(j*11,-30,13,10,sea);oval(j*11,-30,9,7,'#4a8ecc');oval(j*11-2,-32,5,2,'#afffff',null)
  }
  oval(0,-6,5,3,ink);oval(0,2,4,4,'#a84747');oval(0,4,3,2,rose,null);
  fin([[-17,7],[0,11],[18,6],[14,15],[-4,18],[-17,13]],'#21b6bc');oval(-3,16,4,4,gold);
  leaf(17,19,6,10,.5,fur);x.translate(-23,12-pulse*2);stick('#ffb142',2,[0,9],[-10,-10]);
  oval(-11,-12,7,7,'#d2ffffa0','#26a6c4');oval(-17,-25-pulse*3,8,8,'#97ebffab','#fff');oval(-20,-28-pulse*3,2,2,'#fff',null);oval(3,7,6,7,fur)
 }else if(pet===7){
  const plum='#8365bc',lav='#c4a6f9';
  for(let j of pair)paw(j,29,gold);oval(0,2,27,29,plum);oval(0,10,22,18,light,null);
  oval(0,-12,28,23,lav);
  for(let j of pair){oval(j*12,-12,14,14,'#fff5db');oval(j*12,-12,10,10,'#ffc748');eye(j*12,-12);if(!won&&alive&&phase%5<4.84)stick(plum,2,[j*3,-20],[j*21,-17])}
  fin([[-6,-4],[0,-8],[6,-4],[0,3]],gold);
  fin([[-24,-27],[-11,-47],[5,-52],[27,-44],[36,-28],[21,-33],[23,-26]],'#6559ac');
  oval(-2,-30,26,5,lav);oval(35,-27+pulse*2,7,7,milk);glint(0,-42,6);glint(15,-39,3.5);
  for(let j of pair)leaf(21*j,14,10,17,.64*j,plum);
  x.save();x.translate(0,16);x.rotate(pulse*.14+(x.canvas===c&&rewind>=0?Math.PI*clamp((t-rewind)/.5):0));fin([[-11,-11],[11,-11],[3,0],[11,11],[-11,11],[-3,0]],'#b0feff');
  for(let j of pair)oval(0,j*11,13,3,gold);
  fin([[-5,-5],[5,-5],[0,2]],sea);oval(0,6,5,2,sea,null);glint(9,-6,4);x.restore()
 }else if(pet===8){
  x.translate(0,3+pulse*2);oval(0,27,39,8,'#925032');oval(0,11,23,19,'#554761');
  oval(1,-7,27,22,'#574863');oval(-4,2,21,12,'#ffd8ad',null);
  for(let j of pair){eye(12*j,-6);oval(16*j,0,4,2,rose,null);oval(j*23,16,10,8,'#f6b994');for(let u=-1;u<=1;u++)leaf(23*j+u*6,21,3,5,u*.14,milk)}
  line([-6,7],[0,9],[4,6]);oval(-3,-1,9,6,'#fa8394');oval(-5,-3,4,2,'#ffdee1',null);helmet(-27,true);
  for(let u of [-28,-12,4,22,32])oval(u,29,10,5,'#b97645');
  x.translate(-32,-8+pulse*4);fin([[-11,0],[-5,-8],[5,-8],[11,0],[0,14]],'#bb61e7');fin([[-11,0],[0,0],[5,-8],[-5,-8]],'#edb7ff');glint(-8,-7,6)
 }else if(pet===9){
  const red='#e85427',choc='#653030',strike=Math.sin(phase*10);
  x.save();x.translate(26,13);x.rotate(.73+pulse*.1);oval(0,0,11,27,red);
  for(let v of [-12,2,16])oval(0,v,10,4,choc,null);x.restore();
  oval(0,11,20,21,choc);
  for(let j of pair){paw(j,30,choc);fin([[j*28,-17],[j*26,-42],[j*9,-29]],light);oval(j*20,-28,5,6,'#a7523e',null)}
  oval(0,-12,29,22,red);
  for(let j of pair){leaf(j*17,-7,7,14,j*.8,milk);oval(j*11,-14,7,4,milk,null);eye(j*12,-10)}
  oval(0,-2,12,8,milk,null);oval(0,-4,5,3,choc,null);line([-4,1],[0,3],[4,1]);
  fin([[-27,-27],[0,-32],[27,-27],[26,-20],[0,-24],[-26,-20]],'#e13b36');oval(0,-28,5,5,gold);
  oval(0,24,21,9,gold);fin([[-21,13],[21,13],[20,24],[0,28],[-20,24]],'#df3440');oval(0,13,22,7,'#ffda77');oval(0,12,18,5,milk,null);
  for(const j of pair){oval(j*23,13,7,8,choc);stick(gold,2.7,[j*24,14],[j*14,2+j*strike*8]);oval(j*14,2+j*strike*8,4,4,'#ffe493');oval(j*12,22,2,2,gold,null)}
 }else if(pet===10){
  const lime='#a8dc39',leafy='#64b946',cape='#8658c4';
  x.save();x.translate(25,11);x.rotate(pulse*.2);oval(0,0,19,19,leafy);
  x.beginPath();for(let k=0;k<65;k++){const r=14-k*.21;x.lineTo(Math.cos(k*.14)*r,Math.sin(k*.14)*r)}x.strokeStyle='#d3f456';x.lineWidth=5;x.stroke();x.restore();
  fin([[-13,1],[17,-4],[33,31],[2,25],[-19,32]],cape);glint(19,17,4);
  oval(-5,17,14,16,lime);paw(-1,30,lime);oval(10,30,8,5,lime);
  for(let i=0;i<4;i++)oval(i*8-9,-37+i*2,5,7,i%2?'#f48499':sea);
  oval(-3,-12,29,23,lime);oval(-19,-6,18,12,lime);oval(-18,-4,17,10,'#cfef72',null);
  for(let j of pair){let u=j*13-6;oval(u,-18,12,13,leafy);oval(u,-18,9,10,milk);eye(u-2,-18)}
  oval(19,-9,4,5,'#62cab1',null);line([-29,-4],[-21,0],[-9,-1]);
  fin([[-17,7],[12,3],[19,9],[-3,16]],cape);oval(-3,11,4,4,gold);glint(-3,11,4);
  leaf(-18,20,7,10,1.3,lime);x.translate(-30,10+pulse*3);
  fin([[-10,-4],[0,-13],[10,-4],[0,9]],'#57e5fa');fin([[0,-13],[10,-4],[0,9]],'#e374fb');glint(-6,-6,6)
 }
 x.restore();return
}
if(pet===3){
fin([[9,9],[29,-29],[54,-35],[46,-17],[55,2],[37,-2],[30,11]],'#a22c43');
fin([[16,5],[34,-23],[47,-29],[38,-11],[46,-4],[32,-8]],'#ffbb44');
fin([[-16,-29],[-4,-55],[-3,-29]],'#fff0aa');
x.beginPath();x.moveTo(7,17);x.bezierCurveTo(57,48,68,-16,43,3);x.lineTo(32,14);x.lineTo(6,-2);x.fillStyle='#ef6330';x.strokeStyle=edge;x.lineWidth=3;x.fill();x.stroke();
for(let i=0;i<4;i++){x.beginPath();x.moveTo(-13+i*12,-25+i*7);x.lineTo(-4+i*12,-48+i*9);x.lineTo(6+i*12,-21+i*7);x.fillStyle='#ffcb39';x.fill();x.stroke()}
oval(5,12,21,24,brown,edge);oval(0,18,13,16,cream,null);
for(let j of [-1,1]){oval(4+j*15,33,11,6,brown,edge);oval(j*23,won?-22:14,9,7,brown,edge)}
oval(-7,-12,27,20,'#ff793e',edge);oval(-24,-4,24,12,'#ffaf50',edge);oval(-40,-8,2,2,edge,null);
if(!alive){line([-15,-24],[-5,-14]);line([-15,-14],[-5,-24])}else if(won)line([-17,-16],[-11,-22],[-5,-16]);else{oval(-10,-19,9,10,'#fffcc3',edge);oval(-13,-19,4,6,edge,null)}
line([-44,0],[-28,3],[-14,won?-4:0]);label('🔥',5,24,16)
}else if(pet===1){
const mint='#a7dc67',rim='#ffdb82';
for(let j of [-1,1])leaf(9+j*22,24,10,8,j*.25,mint);
oval(10,2,35,27,'#307963');oval(10,12,36,11,rim);
fin([[-24,9],[-18,-14],[0,-27],[23,-24],[40,-8],[44,9]],'#549c88');
fin([[-6,-10],[4,-23],[21,-21],[28,-9],[20,4],[2,5]],'#95c7a8');
line([28,-9],[40,-8]);line([20,4],[25,10]);line([-6,-10],[-17,-13]);
oval(8,-15,6,3,'#dcf5c8',null);
x.translate(-24,5+pulse*2);oval(0,0,21,18,mint);oval(-3,7,14,8,'#eaffb1',null);
eye(-10,-3);eye(5,-3);oval(12,4,5,3,'#ff9e76',null);line([-8,5],[-4,8],[1,5])
}else if(pet===4){
for(let j of [-1,1]){line([j*9,18],[j*9,30]);leaf(j*10,32,9,4,-j*.2,'#ff9936')}
leaf(23,-2,9,22,.7,gold);leaf(25,6,8,18,1.15,'#ff9236');
oval(0,5,26,24,gold);oval(-4,11,18,15,'#fff0af',null);
for(let j of [-1,1])leaf(j*24,won?-3:8,9,16,j*(won?.65:-.55+pulse*.2),'#ffdc4b');
x.translate(-5,pulse*1.6);for(let j of [-1,0,1])leaf(j*8,-36+4*Math.abs(j),6,10,j*.4,'#ff5641');
oval(0,-14,24,21,'#ffdf43');oval(0,5,5,7,'#f44e39');
for(let j of [-1,1]){eye(j*10,-15);oval(j*15,-7,5,3,'#ff9667',null)}
fin([[-9,-7],[0,-12],[9,-7],[0,0]],'#ff9230')
}else if(pet===2){
oval(21,19,10,10,milk);oval(0,12,17,22,milk);
for(let j of [-1,1]){
leaf(j*13,31,11,6,j*.15,milk);
let rot=j*(.22+.09*pulse);leaf(j*13,-36,9,22,rot,milk);leaf(j*13,-36,4,15,rot,'#ffb2be')}
oval(0,-9,26,21,milk);
for(let j of [-1,1]){eye(j*11,-10);oval(j*17,-3,5,3,'#ffb3ad',null)}
oval(0,-5,3,2,'#c96b7a',null);line([-5,0],[0,-2],[5,0]);
leaf(2,10,5,9,.6,'#70c751');fin([[-10,12],[10,16],[-7,31]],'#ff9732');
for(let j of [-1,1])leaf(j*12,won?-1:17,6,9,j*.7,milk)
}else{
oval(0,14,24,23,brown,edge);oval(0,19,15,14,cream,null);
for(let j of [-1,1]){
oval(j*16,32,11,8,brown,edge);oval(j*27,won?-17:15,10,12,brown,edge);
if(pet===0){let y=pet===2?-42:-30;oval(j*20,y,11,pet===2?24:13,brown,edge);oval(j*20,y,6,pet===2?17:7,"#ffad89",null)}}
oval(0,-10,33,28,['#de9351','#9fce66','#fffcf3','#ff8549','#ffdf55'][pet],edge);oval(0,-2,15,12,cream,null);
for(let j of [-1,1]){let u=j*13;oval(j*21,-4,6,3,'#fc9679',null);
if(!alive){line([u-4,-17],[u+4,-9]);line([u-4,-9],[u+4,-17])}
else if(won)line([u-5,-11],[u,-17],[u+5,-11]);
else{oval(u,-13,3.6,5,edge,null);oval(u-1,-15,1.4,1.4,'white',null)}}
oval(0,-6,5,3,edge,null);if(won){oval(0,3,7,6,edge,null);oval(0,6,4,2,'#ff8888',null)}else line([-5,3],[0,alive?6:0],[5,3]);
if(alive){oval(0,21,13,12,'#cb7535');oval(0,22,10,8,'#ffb320',null);oval(0,13,14,4,'#ffdf42');oval(5,16,3,6,'#ffdf42',null);oval(-5,20,3,2,milk,null);fin([[-5,-34],[0,-39],[6,-34],[6,-27],[0,-24],[-5,-27]],gold)}}
}
function drawPet(){
let sec=performance.now()/1000,jump=won?Math.abs(Math.sin(sec*4)):0,cd=Math.max(0,Math.ceil(ready-t));
if(!skill.hidden){let reason=blocked();cast.disabled=!!reason;cast.textContent=reason||'发动技能'}
oval(993,450,37-jump*10,9,'#15534766',null);
x.save();x.translate(993,alive?414-jump*45:431);if(!alive)x.rotate(-1.35);
if(pet===7&&t-rewind<1.6)x.rotate(-.12*Math.sin((t-rewind)*9));petArt(x,pet,t);x.restore();
if(won){label('欢呼！',990,307,23);for(let j of [-1,1])label('✦',993+j*53,379-jump*26,21)}
else if(!alive)label('♡ 0%',994,357);
else{label(pets[pet][1],993,326,16);label('♥ '+Math.ceil(hp*100/maxHP)+'%',993,347);oval(994,481,35,17,cd?'#365e64':'#16995a','#ffe59a');label(cd?cd+'秒':statusPet(),994,487,16);petAura()}
}
let previewTime=0,artTime=0;
