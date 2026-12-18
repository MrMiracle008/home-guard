function boost(j){
 if(j<=2)return [110,30];
 if(j<=4)return [45,20];
 if(j===5)return [38,16];
 if(j===6)return [40,18];
 if(j===7)return [35,15];
 return j<=10?[25,10]:[20,10]
}
const mobNames=['红帽菇','疾风狐','紫岩巨怪','青羽蝠','重甲飞龙','血怒兽','戈仑石人','女巫','小石头人','小骷髅'];
const specialStats=[[60000,24.5,500,150],[83000,21,620,210],[116600,23,520,260],[10000,43,140,28],[1550,66,52,3]];
function forestStats(id,w,level,isHard){
 const [life,speed,attack,loot]=baseStats(id,w,level);
 if(!isHard)return [life,speed,attack,loot];
 const [h,d]=boost(level);
 if(level===5&&id<5&&w>=1&&w<=5)return [Math.round(life*(100+h)*(w<=2?0.80:0.90)/100),speed,+(attack*(100+d)/100).toFixed(3),loot];
 return [Math.round(life*(100+h)/100),speed,+(attack*(100+d)/100).toFixed(3),loot]
}
function baseStats(id,w,level){
 if(id>=5)return specialStats[id-5];
 if(id===4)return [4800+400*(Math.max(10,level)-10)+200*(w-1),52,105,24];
 let k=id;
 let [health,v,d,r]=[[900+Math.min(level,6)*250,54,44,16],[700+Math.min(level,6)*130,88,50,18],[4200,38,90,35],[1250,70,level<=10?44:55,22]][k];health=Math.round((health+110*(w-1))*[0,1.08,.96,1.02,1.04,1.05,1,1.03,1.06,1.09,1.12,1.22,1.21,1.35,1.5,1.5][level]);
health=Math.round(health*[.45,.55,.8,.6][k]);
if(k===2&&level>=6)health=Math.round(health*(level<11?1.15:1.3));
if(k===3)health=Math.round(health*.95);
d*=.7;r=Math.round(r*.45);
 return [health,v,d,r];
}
