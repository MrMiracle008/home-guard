const names=['','初晴草坡','金风弯道','紫岩谷','月光营地','赤角峡谷 · 血怒兽','双溪果园','风车河湾','蜜糖曲径','三叶草原','磐石山谷','向阳小径','风筝渡口','竹海回廊','星光长坡','月影森林'],news=['','加农炮 · 红帽菇','箭塔 · 疾风狐','炸弹塔 · 紫岩巨怪','火法塔 · 青羽蝠（加农炮无法对空）'];
const forest={
 id:'forest',number:1,title:'第一章 · 森林家园',maps:forestMaps,names,waves:6,
 schedule:forestWaves,stats:forestStats,slots:l=>l<=5?4:l<=10?5:6,
 funds:[0,360,400,430,510,505,690,680,590,720,850,850,1150,925,810,1160],
 bosses:{5:5,10:6,15:7},towers:unlock.slice()
};
const chapters=[forest];
for(const c of chapters){c.levels=c.maps.length-1;c.maxStars=c.levels*3}
let chapter=forest;
