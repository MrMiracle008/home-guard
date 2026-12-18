const main=document.querySelector('main'),template=main.innerHTML,legacyKey=LAB?'mint-home-lab-20261217':'mint-home-story',key=legacyKey+'.v2';
const schema=2;
let save={},persistent=true,raf,ac,beat=0,battle=false,priorGame=null;
const record=o=>o&&typeof o==='object'&&!Array.isArray(o);
const arr=o=>Array.isArray(o)?o:[];
try{
 const raw=localStorage.getItem(key)??localStorage.getItem(legacyKey);
 if(raw!==null){
  const old=JSON.parse(raw);
  if(!record(old)||old.version>schema)throw Error('unknown save');
  save=old;
  if(!old.version||old.version<schema){
   if(!localStorage.getItem(key+'.pre-v2'))localStorage.setItem(key+'.pre-v2',raw)
  }
 }
}catch{persistent=false}
function persist(){
 if(priorGame||!persistent)return;
 try{localStorage.setItem(key,JSON.stringify(save))}catch{persistent=false}
}
save.version=schema;
if(!record(save.chapters))save.chapters={};
function progress(c=chapter){return save.chapters[c.id]}
for(const c of chapters){
 const p=record(progress(c))?progress(c):{};
 for(const field of ['stars','hardStars']){
  const src=arr(p[field]??(c===forest?save[field]:null));
  p[field]=Array.from({length:c.levels},(_,i)=>Number.isInteger(src[i])?Math.max(0,Math.min(3,src[i])):0)
 }
 p.teams=record(p.teams)?p.teams:c===forest&&record(save.teams)?save.teams:{};
 for(const [id,v] of Object.entries(p.teams)){
  if(!record(v)){delete p.teams[id];continue}
  if(!Number.isInteger(v.pet)||!pets[v.pet])v.pet=2;
  v.deck=[...new Set(arr(v.deck).filter(k=>unlock.includes(k)))]
 }
 save.chapters[c.id]=p
}
delete save.stars;delete save.hardStars;delete save.teams;
save.collection=[...new Set([2,...arr(save.collection).filter(i=>Number.isInteger(i)&&pets[i])])];
save.seen=arr(save.seen);save.legacy=arr(save.legacy).filter(k=>unlock.includes(k));
if(!record(save.unread))save.unread={};
for(const k of ['tower','mob'])save.unread[k]=arr(save.unread[k]);
if(!record(save.lessons))save.lessons={};
let hard=!!save.lastHard,progression=!LAB;
const score=(h,c=chapter)=>progress(c)[h?'hardStars':'stars'];
const sumStars=(h,c=chapter)=>score(h,c).reduce((a,b)=>a+b,0);
const chapterStars=c=>sumStars(false,c)+sumStars(true,c);
const totalStars=()=>chapters.reduce((n,c)=>n+chapterStars(c),0);
const maxTotal=()=>chapters.reduce((n,c)=>n+2*c.maxStars,0);
const honors=[
 ['sprout','家园守护者','普通通关',()=>score(false,forest).filter(Boolean).length,forest.levels],
 ['star','完美守护者','普通星数',()=>sumStars(false,forest),forest.maxStars],
 ['crown','传奇守护者','双难度星数',()=>chapterStars(forest),2*forest.maxStars]
];
function grantHonors(){
 const p=progress(forest),added=[];
 p.medals=arr(p.medals);
 for(const [id,title,,read,goal] of honors)if(read()>=goal&&!p.medals.includes(id)){
  p.medals.push(id);added.push(title)
 }
 if(p.medals.includes('crown'))p.partnerBonus=true;
 return added
}
grantHonors();
const credits=()=>Math.max(0,Math.floor(totalStars()/10)+Number(!!progress(forest).partnerBonus)-save.collection.length+1);


function unlocked(j,h){return !progression||!!(h?score(false)[j-1]:j===1||score(false)[j-2])}

function notifyEntry(type,id){if(!save.unread[type].includes(id))save.unread[type].push(id)}
function hasNews(){return !!(credits()||save.unread.tower.length||save.unread.mob.length)}
let openingPending=true;
save.owned=LAB?pets.map((_,i)=>i):save.collection;
// Preserve discoveries made under the old chapter order, even on out-of-order test saves.
if(!save.chapterOrder){
 const oldOrder=["加农炮","箭塔","火法塔","采集器","冰法塔","地狱塔","炸弹塔","X连弩","特斯拉电磁塔","防空火箭","巨型之塔","电法塔","激光炮","回旋镖发射器","空中炸弹发射器"];
 save.earlierTowers=oldOrder.filter((k,i)=>i===0||score(false)[i-1]);
 save.unread.tower=save.unread.tower.map(i=>unlock.indexOf(oldOrder[i])).filter(i=>i>=0);
 save.chapterOrder=1;persist()
}
function collected(i){return !i||!!score(false)[i-1]||save.earlierTowers?.includes(unlock[i])}
persist();let chapterTesting=!LAB;
// Migrate the old shared mute setting only once.
save.musicOff??=!!save.mute;
save.effectsOff??=!!save.mute;
