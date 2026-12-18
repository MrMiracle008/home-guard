const unlock=["加农炮","箭塔","炸弹塔","火法塔","冰法塔","地狱塔","采集器","X连弩","防空火箭","特斯拉电磁塔","巨型之塔","激光炮","空中炸弹发射器","回旋镖发射器","电法塔"];
const types={箭塔:{cost:100,range:220,damage:450,rate:1.2,color:'#d8b468'},加农炮:{cost:140,range:192.5,damage:1800,rate:2.3,color:'#404b54'},火法塔:{cost:210,range:165,damage:300,rate:1.9,aoe:43.75,color:'#f67632'},冰法塔:{cost:190,range:165,damage:180,rate:1.5,aoe:53,color:'#80dafa'},采集器:{cost:130,color:'#bb65df'}};
Object.assign(types,{
'X连弩':{cost:195,range:245,rate:.35,damage:240,color:'#977655',mode:['地空','对地']},
地狱塔:{cost:220,range:193,rate:.25,damage:45,color:'#cc413b',mode:['三头','单头']},
巨型之塔:{cost:180,range:210,rate:1.6,damage:550,color:'#754797'},
防空火箭:{cost:160,range:280,rate:3.2,damage:3000,color:'#508db7'},
炸弹塔:{cost:150,range:157.5,rate:2.8,damage:1350,aoe:53,color:'#784745'},
特斯拉电磁塔:{cost:185,range:192.5,rate:1,damage:550,color:'#3678aa'}});
types.箭塔.mode=['降低','升高'];
types.电法塔={cost:205,range:180,damage:385,rate:1.1,color:'#6651df'};
types.激光炮={cost:160,range:213,damage:400,rate:1.2,color:'#68ab32'};
types.回旋镖发射器={cost:235,range:210,damage:1150,rate:.65,color:'#e37b38'};
types.空中炸弹发射器={cost:210,range:210,damage:1550,rate:1.95,aoe:65,color:'#be5262'};
const footprint=76;
for(const type of Object.values(types))type.size=footprint;
const list=Object.keys(types).filter(k=>k!=='采集器'),icons=['➶','●','🔥','❄','➳','♨','◆','🚀','💣','⚡'],tips=['地空 · 高低切换','对地 · 重击','地空 · 灼烧 3%/秒','地空 · 群体减速','对地 / 地空速射','单头 / 三头','对地 · 百分比','仅对空 · 重击飞龙','对地 · 群爆','对地 · 麻痹增伤','地空 · 每跳≤2.5格','对地 · 全图穿透','地空 · 往返穿透','仅对空 · 群爆'];
const groundOnly=new Set(['加农炮','炸弹塔','激光炮','巨型之塔','特斯拉电磁塔']);
const airOnly=new Set(['防空火箭','空中炸弹发射器']);
