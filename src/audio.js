let channels,autoPause=null,dimMusic=false;
function volumes(){
 if(!channels)return;
 channels.music.gain.value=save.musicOff?0:dimMusic?.28:1;
 channels.effects.gain.value=save.effectsOff?0:1
}
function sound(){
 if(document.hidden||save.musicOff&&save.effectsOff)return;
 try{
  if(!ac){
   ac=new AudioContext();
   channels={music:ac.createGain(),effects:ac.createGain()};
   for(const g of Object.values(channels))g.connect(ac.destination);
   volumes()
  }
  if(ac.state==='suspended')ac.resume().catch(()=>{})
 }catch{}
}
function audioSwitches(box){
 for(const [key,title] of [['musicOff','♫ 音乐'],['effectsOff','♪ 音效']]){
  const b=document.createElement('button');
  function refresh(){b.textContent=title+' '+(save[key]?'关':'开');b.setAttribute('aria-pressed',!save[key])}
  b.className=key;b.onclick=()=>{save[key]=!save[key];persist();sound();volumes();refresh();if(dimMusic)clickNote()};
  refresh();box.append(b)
 }
}
function suspendGame(){
 autoPause?.();
 if(ac?.state==='running')ac.suspend().catch(()=>{})
}
document.addEventListener('visibilitychange',()=>{if(document.hidden)suspendGame();else if(!dimMusic)sound()});
window.addEventListener('pagehide',suspendGame);
window.addEventListener('pageshow',()=>{if(ac&&!dimMusic)sound()});

function tone(n,d,vol,delay=0,type='sine',channel='effects'){
 if(!ac||document.hidden||save[channel+'Off'])return;let o=ac.createOscillator(),g=ac.createGain(),at=ac.currentTime+delay;o.type=type;o.frequency.value=440*2**((n-69)/12);g.gain.setValueAtTime(.0001,at);g.gain.exponentialRampToValueAtTime(vol,at+.014);g.gain.exponentialRampToValueAtTime(.0001,at+d);o.connect(g);g.connect(channels[channel]);o.start(at);o.stop(at+d+.01)}

function clickNote(){sound();tone(79,.13,.07);tone(86,.14,.045,.05)}
let bossTrack=0;
const march=[57,64,69,72,71,69,64,67,53,60,65,69,72,69,65,60,55,62,67,71,74,71,67,62,52,59,64,68,71,68,64,59];
function bossBeat(){
 const i=beat++%32,base=[45,41,43,40][i>>3],lift=bossTrack===15?7:bossTrack===10?-5:0;
 if(i%4===0)tone(base,.46,.048,0,'triangle','music');
 tone(march[i]+lift,.28,.037,0,bossTrack===15?'sine':'triangle','music');
 if(i%4===2)tone(35,.15,.053,0,'sine','music');
 if(i%8===7)tone(march[i]+12,.19,.023,.09,'sine','music')
}
function chime(notes,step=.095,vol=.055,type='triangle',delay=0){
 notes.forEach((n,i)=>tone(n,.29,vol,delay+i*step,type))
}
function slide(start,end,life,volume,type='triangle',delay=0){
 if(!ac||save.effectsOff||document.hidden)return;
 const o=ac.createOscillator(),g=ac.createGain(),at=ac.currentTime+delay;
 o.type=type;o.frequency.setValueAtTime(start,at);o.frequency.exponentialRampToValueAtTime(end,at+life);
 g.gain.setValueAtTime(.0001,at);g.gain.linearRampToValueAtTime(volume,at+.012);g.gain.exponentialRampToValueAtTime(.0001,at+life);
 o.connect(g);g.connect(channels.effects);o.start(at);o.stop(at+life+.015)
}
const shotVoices={
 '加农炮':()=>slide(176,43,.27,.075,'sine'),
 '箭塔':()=>slide(950,345,.12,.028),
 'X连弩':()=>{slide(730,235,.07,.018,'square');slide(425,175,.065,.018,'triangle',.046)},
 '火法塔':()=>slide(180,625,.32,.028,'sawtooth'),
 '冰法塔':()=>chime([91,98,95],.042,.023,'sine'),
 '地狱塔':()=>slide(116,279,.46,.032,'sine'),
 '电法塔':()=>{slide(1190,248,.1,.016,'square');slide(840,320,.1,.014,'square',.085)},
 '回旋镖发射器':()=>{for(let i=0;i<3;i++)slide(340,130,.17,.025,'triangle',i*.103)},
 '激光炮':()=>slide(855,120,.21,.026),
 '防空火箭':()=>slide(125,790,.28,.023),
 '炸弹塔':()=>slide(214,60,.18,.052),
 '空中炸弹发射器':()=>slide(370,92,.19,.03),
 '巨型之塔':()=>slide(290,61,.39,.055,'sine'),
 '特斯拉电磁塔':()=>slide(480,1040,.08,.015,'square')
};
function weaponSound(k){
 if(!ac||save.effectsOff||document.hidden||ac.state!=='running'||dimMusic)return;
 const now=ac.currentTime;
 if(now<nextSound||now<(voices[k]||0))return;
 nextSound=now+.075;voices[k]=now+(k==='地狱塔'?.46:k==='X连弩'?.21:.34);
 shotVoices[k]?.()
}

function music(b){bossTrack=0;battle=b;beat=0}
document.addEventListener('pointerdown',sound);
setInterval(()=>{if(!ac||save.musicOff||document.hidden)return;
if(bossTrack)return bossBeat();let i=(battle?beat:Math.floor(beat/2))%32;beat++;let mel=battle?[64,67,71,72,71,67,64,62,60,64,67,69,67,64,62,59,57,60,64,69,72,71,69,67,65,69,67,64,62,59,62,67]:[72,76,79,0,81,79,76,0,74,77,81,0,79,76,74,0,72,76,79,84,83,79,76,0,77,76,74,71,72,0,0,0];
if(!battle&&beat%2===0)return;
if(mel[i])tone(mel[i],battle?.29:.58,.042,0,battle?'triangle':'sine','music');
if(i%4===0)tone((battle?[45,40,41,43,45,40,41,43]:[48,48,50,43,48,45,41,43])[i/4],.62,.036,0,'triangle','music');
if(battle&&i%2===1)tone(39,.115,.06,0,'sine','music');
},195);
