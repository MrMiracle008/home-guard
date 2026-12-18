function bossArt(boss,L){
let {x:a,y:b,rage}=boss;b+=Math.sin(t*6)*3;
let ink='#521e32';function tri(A,B,C,col){x.beginPath();x.moveTo(...A);x.lineTo(...B);x.lineTo(...C);x.closePath();x.fillStyle=col;x.fill();x.strokeStyle=ink;x.lineWidth=3;x.stroke()}
oval(a,b+23,39,13,'#73382a66',null);
if(L===10){
for(let j of [-1,1]){oval(a+j*32,b+6,16,23,'#76758a',ink);tri([a+j*45,b-6],[a+j*30,b-29],[a+j*17,b-6],'#b2acd0')}
oval(a,b,29,31,'#777e96',ink);tri([a-28,b-12],[a,b-39],[a+28,b-12],'#aaaed0');for(let j of [-1,1])oval(a+10*j,b-6,6,4,'#99ffff',ink);tri([a-10,b+6],[a+10,b+6],[a,b+24],'#8cffe7')
}else if(L===15){
tri([a-32,b+25],[a,b-32],[a+32,b+25],'#6739a7');oval(a,b-6,21,22,'#edbeff',ink);face(a,b-8);tri([a-33,b-19],[a+15,b-53],[a+31,b-19],'#8e51ce');oval(a,b-20,36,6,'#502879',ink);label('★',a+5,b-27,16);x.strokeStyle=ink;x.lineWidth=5;x.beginPath();x.moveTo(a+27,b+25);x.lineTo(a+33,b-8);x.stroke();oval(a+33,b-8,9,9,boss.fading?'#735781':'#88ffce',ink);if(!boss.fading)spark(a+33,b-8,6,'#fff6b7');label('✦',a,b+19)
}else{
if(rage)oval(a,b,42+3*Math.sin(t*10),40,'#ff4c2755','#ffbe40');
for(let j of [-1,1]){
let step=Math.sin(t*8)*j*4;
oval(a+j*21,b+25+step,13,9,'#682f47',ink);
tri([a+j*20,b-18],[a+j*49,b-12],[a+j*33,b+16],rage?'#ff822f':'#803351');
oval(a+j*36,b+10-step,11,14,rage?'#fe6733':'#943754',ink);
oval(a+j*36,b+8-step,11,5,'#ffbd50',ink)}
oval(a,b,35,31,rage?'#ff3924':'#a23647',ink);
for(let j of [-1,1]){
tri([a+j*14,b-21],[a+j*37,b-39],[a+j*29,b-8],'#ffdb7b');
oval(a+j*14,b-5,8,7,rage?'#ffec4a':'#fff5c6',ink);
oval(a+j*12,b-4,3,4,ink,null);
tri([a+j*4,b-7],[a+j*23,b-18],[a+j*8,b-8],ink)}
oval(a,b+12,21,12,'#ef9168',ink);
for(let j of [-1,1]){oval(a+j*6,b+11,3,4,ink,null);tri([a+j*15,b+16],[a+j*24,b+1],[a+j*23,b+19],'#fffbd6')}
}}
const rankColor=['','#ffac68','#e6f7ff','#ffe747'];
function celebrateUpgrade(a){
 a.upAt=artTime;sound();
 const notes=a.level===3?[72,76,79,84,91]:[67,71,74,79];
 notes.forEach((n,i)=>tone(n,.24,.055,i*.065));tone(notes.at(-1)+12,.34,.018,.29)
}
function upgradeArt(a,f){
 x.save();x.translate(a.x,a.y);
 x.globalAlpha=1-f;oval(0,6,26+24*f,10+12*f,'#fff59338','#ffec77');
 for(let j=0;j<9;j++){
  const angle=j*2.4,reach=24+26*f;
  x.save();x.translate(Math.sin(angle)*reach,Math.cos(angle)*reach*.47-54*f);x.rotate(f*3+j);
  x.beginPath();for(let n=0;n<8;n++){let phi=n*Math.PI/4,r=n%2?2:6+3*f;x.lineTo(r*Math.cos(phi),r*Math.sin(phi))}
  x.closePath();x.fillStyle=j%2?'#ffed5a':'#fffad4';x.strokeStyle='#f69b29';x.lineWidth=1;x.stroke();x.fill();x.restore()
 }
 x.restore()
}
function ring(u,v,r,color,w=3,ry=r){
 x.beginPath();x.ellipse(u,v,r,ry,0,0,7);x.strokeStyle=color;x.lineWidth=w;x.stroke()
}
function bubble(u,v,r,alpha=1){
 x.save();x.globalAlpha*=alpha;
 const g=x.createRadialGradient(u-r*.2,v-r*.28,.2,u,v,r);
 g.addColorStop(0,'#f8ffff08');g.addColorStop(.72,'#7ef8ff26');g.addColorStop(1,'#58d8feb0');
 oval(u,v,r,r,g,'#ceffff');oval(u-r*.45,v-r*.59,r*.21,r*.12,'#ffffffed',null);
 oval(u+r*.38,v+r*.63,r*.15,r*.07,'#ffa9f1',null);x.restore()
}
function sparkle(u,v,r,f='#ffffac'){
 x.save();x.translate(u,v);x.beginPath();for(let i=0;i<8;i++){const a=i*Math.PI/4,s=i%2?r*.3:r;x.lineTo(Math.cos(a)*s,Math.sin(a)*s)}
 x.fillStyle=f;x.fill();x.restore()
}
function lowEffects(){
 if(aim?.a&&aim.a.kind!=='采集器'){
  const p=aim.hover||aim.a;
  oval(p.x,p.y,reach(aim.a),reach(aim.a),'#ffffad33','#fff7b4')
 }
 if(aim&&pet===0&&aim.hover)oval(aim.hover.x,aim.hover.y,122.5,122.5,'#ffce355b','#fff5a1');
 if(aim&&pet===0)for(const r of routes){
  x.beginPath();for(const p of r)x.lineTo(...p);x.save();x.setLineDash([12,12]);x.lineDashOffset=-artTime*28;x.lineWidth=4;x.strokeStyle='#fffacc';x.stroke();x.restore()
 }
 if(honey&&t>=honey.land){
  const {x:u,y:v}=honey,age=t-honey.land,r=122.5*Math.min(1,.05+age*5);
  x.save();x.globalAlpha=Math.min(1,(honey.end-t)*3);
  oval(u,v,r,r,'#ffac0659','#ffde66');
  for(const route of routes){
   x.save();x.beginPath();x.arc(u,v,r,0,7);x.clip();
   for(const [w,col] of [[65,'#d5801ed1'],[58,'#ffa310'],[48,'#ffcb29']]){
    x.beginPath();for(let p of route)x.lineTo(...p);x.lineWidth=w;x.strokeStyle=col;x.stroke()
   }
   x.restore()
  }
  for(let i=0;i<19;i++){
   const angle=i*2.4,dx=Math.cos(angle)*r*(i%7+4)*.09,dy=Math.sin(angle)*r*(i%7+4)*.09;
   oval(u+dx,v+dy,3+Math.sin(t*4+i),2,'#fff5a1',null)
  }
  x.restore()
 }
 if(roll)routes.forEach((r,i)=>{
  const d=length*(1-(t-roll.start)/3.3);
  for(let j=0;j<6;j++){const p=segment(Math.min(length,d+j*17),i);oval(p.x,p.y,19-j*2,19-j*2,'#feffc754',null)}
 });
 if(t-rewind<1.6){
  const f=(t-rewind)/1.6;
  x.save();x.fillStyle='#5d48b435';x.fillRect(0,0,1080,600);
  x.globalAlpha=.67*Math.sin(Math.PI*f);x.translate(540,288);
  ring(0,0,159,'#fff6db',4);ring(0,0,170,'#cdc3ff',6);
  for(let j=0;j<60;j++){x.rotate(Math.PI/30);x.fillStyle='#fffbca';x.fillRect(-2,-152,4,j%5?6:16)}
  for(let k of [1,2]){x.save();x.rotate(-f*Math.PI*2*k);x.lineWidth=8;x.strokeStyle='white';x.beginPath();x.moveTo(0,0);x.lineTo(0,-k*58);x.stroke();x.restore()}
  x.restore();
  for(const e of enemies)if(e.back?.trail){
   for(let i=1;i<4;i++){const d=Math.min(e.back.trail.at(-1)[1],e.d+i*13),p=segment(d,e.route),q=segment(d+length/lens[e.route||0],e.route);oval(p.x-(q.y-p.y)*e.lane*.65,p.y+(q.x-p.x)*e.lane*.65,16-i*3,16-i*3,'#b684ff95',null)}
  }
 }
}
function specialFX(){
 if(roll)routes.forEach((r,i)=>{
  const p=segment(length*(1-(t-roll.start)/3.3),i);
  x.save();x.translate(p.x,p.y);x.rotate(-t*12);
  oval(0,0,25,24,'#ffdf86','#674339');oval(0,0,21,21,'#68b581','#146456');
  for(let j=0;j<6;j++){x.rotate(Math.PI/3);oval(0,-15,6,4,'#a3ec88','#287755')}
  oval(0,0,9,9,'#397d60','#11514a');sparkle(-2,-4,5);x.restore()
 });
 if(honey){
  const f=clamp((t-honey.start)/.55);
  if(f<1){x.save();x.translate(mix(993,honey.x,f),mix(414,honey.y,f)-110*Math.sin(Math.PI*f));x.rotate(f*7);
  oval(0,0,16,18,'#c46b29');oval(0,-13,15,6,'#ffcc1e');oval(0,1,10,8,'#ffce32');sparkle(0,0,6);x.restore()}
  else {
   const v=honey.y<142?honey.y+73:honey.y-62;
   oval(honey.x,v,24,12,'#965119','#ffdd61');label(Math.ceil(honey.end-t)+'秒',honey.x,v+5,14)
  }
 }
 if(dig&&dig.a.hp>0){
  const f=clamp((t-dig.start)/.85),a=dig.a;
  for(let j=0;j<10;j++){
   const z=Math.max(0,f-.016*j),u=mix(992,a.x,z),v=mix(420,a.y,z);
   oval(u,v+Math.sin(j*1.7+t*23)*4,10-j*.7,6-j*.4,j%2?'#aa6941':'#d6964e',null)
  }
  const u=mix(992,a.x,f),v=mix(420,a.y,f)-8;
  x.save();x.translate(u,v);x.scale(.46,.46);petArt(x,8,artTime*4);x.restore()
 }
 for(const e of enemies){
  if(e.sticky>t){oval(e.x,e.y+12,14,5,'#ffb21fa8','#ffee72');for(let i of [-1,1])oval(e.x+i*11,e.y+6,3,6,'#ffb128',null)}
  if(e.foam!=null&&e.bubble>t){
   const f=clamp((t-e.foam)/.45),r=e.dragon?32:26;
   bubble(mix(972,e.x,f),mix(407,e.y-4,f)-55*Math.sin(f*Math.PI),8+(r-8)*f,Math.min(1,(e.bubble-t)*4));
   if(f===1)oval(e.x+14*Math.sin(t*5+e.lane),e.y+16,4,2,'#e8ffff',null)
  }
 }
 for(const a of towers){
  if(a.mirror){
   const f=clamp((t-a.made)/.6);
   ring(a.x,a.y+9,33,'#acfdff',3,11);label('幻 '+Math.ceil(a.until-t)+'秒',a.x,a.y-53,15);
   for(let j=0;j<5;j++)sparkle(a.x+Math.cos(j*2+t)*31,a.y+12-(j*12+t*26)%55,5,'#d2ffff');
   if(f<1){const q=a.origin;for(let j=0;j<8;j++){const k=clamp(f-j*.037);oval(mix(q.x,a.x,k),mix(q.y,a.y,k)-Math.sin(k*Math.PI)*86,8-j*.6,8-j*.6,['#abfbfa','#f9adff','#fff2a0'][j%3],null)}}
  }
  if(aim&&pet!==0&&sourceOK(a)){
   const is=aim.a===a;
   ring(a.x,a.y,34+3*Math.sin(artTime*6),is?'#ffbb39':'#fffbab',is?6:3);
   if(is)label('✓',a.x,a.y-44,25)
  }
 }
 if(aim?.a)for(const p of pads)if(freePad(p)){
  oval(p.x,p.y,31,20,'#24d5b1cb','#fff683');label('＋',p.x,p.y+8,24);
  sparkle(p.x+22,p.y-15,7+Math.sin(artTime*6)*3)
 }
}
function petAura(){
 if(shield>t){bubble(993,410,58);ring(993,410,60+3*Math.sin(t*13),'#fff5a3',3)}
 for(let j=0;j<carrots;j++){
  x.save();x.translate(968+24*j,457+Math.sin(j+t*4)*2);x.rotate(.36);
  oval(-3,-10,3,6,'#71cf45','#20653c');oval(3,-10,3,6,'#b6ee44','#20653c');
  x.beginPath();x.moveTo(-7,-7);x.lineTo(7,-7);x.lineTo(0,11);x.closePath();x.fillStyle='#ff9832';x.fill();x.lineWidth=2;x.strokeStyle='#883f19';x.stroke();x.restore()
 }
 if(pet===9&&beatBonus())for(let j=0;j<3;j++){
  const f=(t*1.1+j/3)%1;
  x.save();x.globalAlpha=1-f;label(j%2?'♪':'♫',952+Math.sin(t*4+j)*12,437-f*72,18+beatBonus()*.5);x.restore()
 }
 if(t-performed<.78){
  const f=(t-performed)/.78;
  for(let j=0;j<9;j++)sparkle(993+Math.cos(j*2.8)*(22+f*41),417+Math.sin(j*2.8)*(22+f*41),10*(1-f))
 }
}
function draw(){
let g=x.createRadialGradient(540,300,120,540,300,590);g.addColorStop(0,'#78df9a');g.addColorStop(.78,'#28b395');g.addColorStop(1,'#076773');x.fillStyle=g;x.fillRect(0,0,1080,600);
for(let i=0;i<260;i++)oval(i*137%1080,i*i*31%600,3,2,'#b9ffc955',null);
for(let i=0;i<60;i++){let a=i%2?15:1065,b=i*47%600;oval(a,b,15+i%19,24,'#108a79','#096b67');oval(a-5,b-9,9,12,'#38b990',null)}
for(let [w,f] of [[86,'#248875'],[80,'#d29255'],[74,'#fff0af'],[64,'#ffda91']]){for(let path of routes){x.beginPath();path.forEach(p=>x.lineTo(...p));x.lineJoin=x.lineCap='round';x.lineWidth=w;x.strokeStyle=f;x.stroke()}}
for(let i=0;i<180;i++){let p=segment(i*13%length);oval(p.x+i*7%39-19,p.y+i*17%39-19,3,2,'#e7b57299',null)}
routes.forEach(drawGate);lowEffects();routes.forEach((_,idx)=>drawTrail(idx));for(let p of pads){if(obstacles.some(o=>dist(o,p)<1)||towers.some(o=>dist(o,p)<1))continue;oval(p.x,p.y+6,footprint/2-3,15,place===p?'#ffeb74':'#baffe332','#d0ffbc60');label('＋',p.x,p.y+15,17)}
function shadow(a,b){oval(a,b+20,31,10,'#104c5266',null)}

for(let o of obstacles){let {x:a,y:b}=o;shadow(a,b);let stage=o.hp/o.max<.4?2:o.hp/o.max<.7?1:0;
function rect(u,v,w,h,f){x.beginPath();x.roundRect(a+u,b+v,w,h,7);x.fillStyle=f;x.fill();x.lineWidth=3;x.strokeStyle='#673947';x.stroke()}
if(!o.k&&o.form>=0){
for(let p of o.parts.slice(1)){x.beginPath();x.moveTo(a,b);x.lineTo(p.x,p.y);x.strokeStyle='#754534';x.lineWidth=28;x.stroke();x.strokeStyle='#c88043';x.lineWidth=19;x.stroke()}
for(let p of o.parts){x.save();x.translate(p.x-a,p.y-b);shadow(a,b);
if(o.form===0){rect(-9,-3,18,26,'#b87539');for(let j of [-1,1,0]){oval(a+15*j,b-9-(!j?12:0),21,19,'#63bd4e','#2e7348');oval(a+14*j,b-4-(!j?14:0),7,8,'#ff6540','#933d32')}}
if(o.form===1){rect(-33,-5,66,24,'#d09352');for(let j of [-1,0,1]){oval(a+j*19,b-11,11,17,'#429956');oval(a+j*19,b-14,5,13,'#96db54',null)}}
if(o.form===2){rect(-14,-17,28,35,'#ffb52d');rect(-17,-21,34,10,'#fc7246');label('✿',a,b+6,17)}
if(o.form===3){for(let j of [-1,1,0]){x.fillStyle=j?'#9751cc':'#ed82ff';x.beginPath();x.moveTo(a+j*17,b-34+14*Math.abs(j));x.lineTo(a+j*17+14,b);x.lineTo(a+j*17,b+19);x.lineTo(a+j*17-14,b);x.closePath();x.fill();x.strokeStyle='#54265e';x.lineWidth=3;x.stroke()}label('✦',a,b+3)}
x.restore()}label('+'+o.value,a,b+24,15)
}else if(!o.k){oval(a,b,24,24,'#d9f9ff');oval(a,b+4,20,17,'#a641dd','#67358d');rect(-12,-29,24,11,'#ffc553');oval(a-10,b-6,6,5,'white',null);label('300',a,b+12,15)}
if(o.k===1){rect(-30,-21,60,43,'#c44838');rect(-31,-24,62,20,'#ff8b43');rect(-30,-8,60,9,'#ffcf49');rect(-9,-8,18,19,'#ffdb55');label('?',a,b+8,16)}
if(o.k===2){oval(a,b+15,30,12,'#6171ac');oval(a,b+9,30,11,'#a1eaff');let h=b-10+Math.sin(t*3)*3;x.beginPath();x.moveTo(a,h-25);x.lineTo(a+19,h);x.lineTo(a,h+20);x.lineTo(a-19,h);x.closePath();x.fillStyle='#388ff8';x.fill();x.strokeStyle='#193582';x.stroke();label('✦',a,h+6,20)}
for(let j=0;j<stage;j++){label('ϟ',a-12+j*23,b+8,19);label('✦',a+Math.cos(t*4+j*3)*32,b-22,13)}}
for(let p of pulses)pulseArt(p);
for(const actual of towers){
 const a=boostedLevel(actual)===actual.level?actual:{...actual,level:boostedLevel(actual)};
 let q=types[a.kind],u=a.x,v=a.y,tesla=a.kind==='特斯拉电磁塔',elapsed=artTime-(a.upAt??-5);
 if(a.carry){
  const f=clamp((t-a.carry.start)/.8);u=mix(a.carry.x,u,f);v=mix(a.carry.y,v,f)-Math.min(75,Math.min(v,a.carry.y)-55)*Math.sin(f*Math.PI);
  oval(u,v+24,49,9,'#30403842',null)
 }
 if(a.mirror){x.save();x.globalAlpha=.73*Math.min(1,(a.until-t)*3);x.filter='hue-rotate(139deg) saturate(1.3)'}
 shadow(u,v);
 if(selected===actual&&q.range)oval(u,v,reach(a),reach(a),'#ffffff21','#fff9bc');
 if(tesla)oval(u,v+9,footprint/2-8,12,'#33667a',rankColor[a.level]);
 x.save();x.translate(u,v);
 if(elapsed<.6){
  const f=elapsed/.6,scale=f<.22?1-.65*f:1+Math.sin((f-.22)*9-0.45)*.32*(1-f);
  x.scale(scale,scale)
 }
 if(tesla&&!a.height&&elapsed>=.6){
  oval(0,7,23,9,rankColor[a.level]);oval(0,7,18,6,'#254362');label('ϟ',0,11,16);
 }else{
  if(tesla)x.scale(1,Math.max(a.height||0,elapsed<.6?Math.sin(elapsed/.6*Math.PI):0));
  miniature(x,a,0,0)
 }
 x.restore();
 if(a.carry){
  x.save();x.beginPath();x.roundRect(u-47,v+11,94,9,4);x.fillStyle='#e5a756';x.fill();x.strokeStyle='#653721';x.lineWidth=2;x.stroke();x.restore();
  for(const j of [-1,1]){x.save();x.translate(u+j*34,v+27+Math.sin(t*29+j)*4);x.scale(-j*.54,.54);petArt(x,5,t);x.restore()}
 }else if(a.shift)label(Math.ceil(a.shift),u,v+25,14);
 else if(a.kind!=='采集器'){
  x.save();x.font='900 15px system-ui';x.textAlign='center';x.lineWidth=3;x.strokeStyle='#502d38';
  let stars='★'.repeat(actual.level)+(actual!==a?'✦':'');x.strokeText(stars,u,v+25);x.fillStyle=rankColor[a.level];x.fillText(stars,u,v+25);x.restore()
 }
 if(elapsed<.6)upgradeArt(a,elapsed/.6);if(a.mirror)x.restore()
}
for(let e of enemies)if(!e.boss)critter(e);
if(boss&&boss.hp>0){
let {x:a,y:b,rage}=boss;
if(L===15&&boss.hp<=boss.max/2){
 const pulse=Math.max(0,1-Math.abs(boss.summon-t-.4)/.7);
 x.save();x.translate(a,b+23);x.scale(1,.48);x.rotate(artTime*1.3);
 x.globalAlpha=.68+.27*pulse;
 for(let i=0;i<6;i++){
  x.rotate(Math.PI/3);
  oval(43+pulse*8,0,4+2*pulse,5,'#ffdb73','#69328c')
 }
 x.restore()
}
bossBody();
























if(focus===boss)label('▼',a,b-42);
}
for(let e of [...obstacles,...enemies]){if(e.boss)continue;if(e.hp<e.max||focus===e){x.fillStyle='#623946';x.fillRect(e.x-22,e.y-34,44,6);x.fillStyle='#a6f45f';x.fillRect(e.x-21,e.y-33,42*e.hp/e.max,4)}if(focus===e)label('▼',e.x,e.y-39)}
for(const a of towers)if(!a.carry&&a.kind==='地狱塔')infernoArt(a);
for(let s of shots)if(s.k!=='地狱塔')shotArt(s)
pops=pops.filter(p=>p.end>t);for(let p of pops){let f=(p.end-t)/1.6;label(p.title,p.x,p.y-70+f*35,20);if(!p.k)for(let j=0;j<5;j++){let z=Math.min(1,f*1.4+j*.05);oval(120+(p.x-120)*z+j*4,30+(p.y-30)*z,6,8,'#d96cff')}}
specialFX();effects();giftFX();
for(let idx=0;idx<routes.length;idx++){
let progress=(t-breath)/flight;
if(progress>=0&&progress<1.22){
let head=length*(1-progress);
x.save();x.globalAlpha=Math.min(1,(1.22-progress)*5);
for(let i=45;i>=0;i--){
let d=head+i*10;if(d<0||d>length)continue;
let p=segment(d,idx),r=19*(1-i/48),a=p.x+Math.sin(i*.6+t*12)*4,b=p.y+Math.cos(i*.55+t*12)*5;
oval(a,b,r*1.42,r*1.42,'#ff411e69',null);oval(a,b,r,r,'#ff8b13',null);oval(a,b,r*.58,r*.58,i%4?'#ffe454':'#fff8b1',null);
if(i%3===0)oval(a+Math.cos(i)*24,b+Math.sin(i)*23,3,3,'#fff5a2',null)}
if(head>=0){let p=segment(head,idx),q=segment(Math.min(length,head+9),idx);x.translate(p.x,p.y);x.rotate(Math.atan2(p.y-q.y,p.x-q.x));for(let j of [-1,1]){x.beginPath();x.moveTo(5,j*8);x.lineTo(-36,j*28);x.lineTo(-12,j*3);x.fillStyle='#ffc02a';x.fill()}
oval(0,0,24,19,'#fd4e19','#ffcf31');oval(19,0,15,10,'#ffad18','#ffe979');for(let j of [-1,1]){oval(6,j*10,7,4,'#fffbc6',null);oval(9,j*10,2,3,'#6f241a',null);oval(27,j*4,3,2,'#9b390e',null)}}
x.restore()}
}drawPet();previewRoutes();bossOverlay()}
function boomerang(g,level=1){
 g.save();g.lineJoin=g.lineCap='round';
 for(let [c,w] of [['#482839',13],[level===1?'#ff9228':level===2?'#6f8daf':'#e57725',9],[level===2?'#d9f6ff':'#ffdf58',5]]){
 g.strokeStyle=c;g.lineWidth=w;g.beginPath();g.moveTo(-16,-8);g.quadraticCurveTo(-6,-4,0,6);g.quadraticCurveTo(6,-4,16,-8);g.stroke()}
 if(level===3){g.fillStyle='#4affeb';g.beginPath();g.arc(0,5,4,0,Math.PI*2);g.fill();g.stroke()}
 for(let j of [-1,1]){g.beginPath();g.moveTo(9*j,-7);g.lineTo(13*j,-1);g.strokeStyle='#168c91';g.lineWidth=4;g.stroke()}
 g.restore()
}
function previewPoint(r){
 const [[a,b],[u,v]]=r;
 return [a+57*Math.sign(u-a),b+79*Math.sign(v-b)]
}
function flagBounds(r){
 const [u,v]=previewPoint(r),[a,b]=r[0];
 return [(a+u)/2,(b+v)/2-7,Math.abs(a-u)+84,Math.abs(b-v)+94]
}
function drawGate(r,i){
 const [a,b]=r[0];
 x.save();x.translate(a,b);x.lineJoin='round';
 function shade(y,h,...colors){
  const g=x.createLinearGradient(0,y,0,y+h);
  colors.forEach((c,j)=>g.addColorStop(j/(colors.length-1),c));return g
 }
 function path(d,f,s='#93401e',w=2){
  const p=new Path2D(d);if(f){x.fillStyle=f;x.fill(p)}
  if(s){x.lineWidth=w;x.strokeStyle=s;x.stroke(p)}
 }
 function bar(u,v,w,h,f,border='#893e22'){
  x.beginPath();x.roundRect(u,v,w,h,4);x.fillStyle=f;x.fill();
  if(border){x.lineWidth=1.8;x.strokeStyle=border;x.stroke()}
 }
 oval(0,30,25,7,'#74462166',null);
 bar(-6,-47,12,79,'#b86938');bar(-4,-45,3,74,'#fca953',null);
 oval(0,-46,6,3,'#ffcd78','#8c4026');
 x.save();x.transform(1,0,.036*Math.sin(artTime*3+i),1,0,0);
 path('M-25 -30 L-29 -18 Q-32 -14 -26 -11 L-30 -2 Q-32 2 -26 4 L-27 11 Q-27 15 -20 14 L-16 21 L-8 19 L0 26 L8 19 L16 21 L20 14 Q27 15 27 11 L26 4 Q32 2 30 -2 L26 -11 Q32 -14 29 -18 L25 -30Z','#ff8522');
 path('M-24 -31 L-22 7 Q-21 15 0 20 Q21 15 22 7 L24 -31Z',shade(-31,52,'#ed8a19','#ffcc31','#ffe46d','#ffbe24'),'#c66314');
 x.setLineDash([3,3]);path('M-19 -25 L-17 6 Q-16 11 0 15 Q16 11 17 6 L19 -25',null,'#ec941d',1.5);x.setLineDash([]);
 path('M-7 -8 C-17 -24 -6 -26 -3 -12 L3 -12 C6 -26 17 -24 7 -8 C18 0 10 8 0 8 C-10 8 -18 0 -7 -8Z','#e48a0c',null);
 for(const j of [-1,1]){x.save();x.translate(j*5,-1);x.rotate(-j*.45);oval(0,0,3,2,'#fff290',null);x.restore()}
 x.restore();
 bar(-31,-39,62,10,shade(-39,10,'#ffe38d','#ca7534','#94421e'));
 for(const u of [-29,-12,7,24])bar(u,-39,6,11,shade(-39,11,'#fff9b5','#ffc42b','#ed8313'),'#a85a1d');
 if(routes.length>1){
  const side=r[1][0]<a?1:-1;
  oval(side*24,16,12,12,'#9b4223','#ffea82');label(i+1,side*24,22,16)
 }
 x.restore()
}

function previewRoutes(){
 if(!pick.hidden||!alive||won||draft)return;
 const next=started?wave:startWave-1;
 if(next>=waves||started&&spawn<next*count)return;
 const group=schedule.slice(next*count,(next+1)*count);
 routes.forEach((r,i)=>{
  const first=group.find(e=>e.route===i);if(!first)return;
  const [u,v]=previewPoint(r),clock=started?t:previewTime;
  const ghost={k:kindTest<0?first.k:Math.min(3,kindTest),dragon:kindTest<0?first.dragon:kindTest===4,lane:0};
  x.save();x.globalAlpha=.65;oval(u,v,28,26,'#175f77','#b0ffff');
  critter({...ghost,x:u,y:v-4+Math.sin(clock*4)*3});
  if(!started){
   const f=clock/6%1;
   x.globalAlpha=.52*Math.min(1,f*12,(1-f)*12);
   critter({...ghost,...segment(length*f,i)})
  }
  x.restore()
 })
}
const skill=document.querySelector('article'),cast=document.querySelector('#cast');
const burnRate=.03;function ignite(e,power=1,owner=null){if(e.burn>0&&(e.firePower??1)>power)return;e.burn=6;e.firePower=power;e.fireOwner=owner}
const flight=2.35/.6,trailTime=2.5;
function drawTrail(idx){
let elapsed=t-breath;if(elapsed<0||elapsed>flight+trailTime)return;
x.save();
for(let d=0;d<=length;d+=10){
let age=elapsed-flight*(1-d/length);if(age<0||age>=trailTime)continue;
let p=segment(d,idx),fade=Math.min(1,(trailTime-age)/1.1),phase=age*12+d*2.3;
let a=p.x+Math.sin(d)*9,b=p.y+Math.cos(d)*8,h=(19+6*Math.sin(phase))*fade;
x.globalAlpha=fade*.42;oval(p.x,p.y,19,14,'#ff5716',null);
x.globalAlpha=fade*.92;
for(let j=0;j<2;j++){let r=j?4:8,y=b-h*(j?.55:1);
x.beginPath();x.moveTo(a-r,b);x.quadraticCurveTo(a-r,y+6,a+5*Math.cos(phase),y);x.quadraticCurveTo(a+r*2,b+4,a,b+3);x.fillStyle=j?'#fff29a':'#ff8315';x.fill()}
if(d%40===0)oval(a+4*Math.cos(phase),b-10-(age*26+d)%22,2,2,'#ffe881',null)
}x.restore()}
let breath=-10,ready=30;

let pet=2,maxHP=9000;
const pick=document.querySelector('#pick'),swap=document.querySelector('#swap'),bio=document.querySelector('#bio');
function initialReady(){return fastSkills?0:pet===10?28:pets[pet][3]}
function selectPet(i){if(run||t||(!LAB&&!replay&&!save.collection.includes(i)))return;friendIndex=pet=i;let [icon,name,h,cool,title,desc]=pets[i];maxHP=hp=h;ready=initialReady();bio.innerHTML=name+' · '+title+'<br>'+desc+'<br>'+(cool?'冷却 '+cool+' 秒':'被动 · 自动生效');cast.hidden=!cool;loadout();msg()}
const roster=[2,3,4,5,6,7,8,9,10,0,1],colors=['#ffb13b','#6acd90','#ff9b84','#ff7656','#ffc641','#ee9a4f','#3ccbc8','#bf98fc','#95b1c7','#ff7658','#a9d84e'];
let displayHero=null;
