function forestWaves(L,hard,waves){
const sizes=[[],[3,4,3,4],[4,3,5,4,3],[4,5,3,5,5],[4,5,3,6,4,4],[5,4,6,5,4,6],[5,5,5,5,5,5],[5,6,5,5,5,6],[6,5,6,6,6,5],[6,6,6,6,6,6],[7,6,6,7,6,6],...Array.from({length:5},(_,i)=>Array.from({length:6},(_,j)=>j<=i?8:7))][L],count=sizes.reduce((a,b)=>a+b);
const schedule=[];
// Six quotas per chapter level. Bosses and summoned minions are separate.
const rockWaves={6:[1,1,2,2,2,2],7:[1,1,1,2,3,4],8:[1,2,2,3,3,3],9:[1,1,2,2,2,2],
 10:[1,1,2,3,6,3],11:[5,4,4,3,3,3],12:[1,1,2,4,6,6],13:[1,2,3,3,4,5],
 14:[6,6,3,3,5,5],15:[1,2,4,6,8,9]};
const flyingCount=[0,0,0,0,0,0,9,5,10,15,10,4,13,18,7,14];
const airWaves={9:[13,14,14,15,16,18],12:[8,10,12,14,16,18],15:[11,12,14,15,16,16]};
for(let w=0;w<waves;w++){
let order=[[0,1,2,0,3,0],[0,3,0,2,1,0],[1,0,3,0,2,1],[0,2,1,3,0,1],[3,0,1,2,0,1],[0,2,3,1,0,1]][w];
if(L===2)order=[0,1,0,1,0];
if(L===3)order=[0,1,2,0,1];
let entrances=[3,6,8,13].includes(L)?2:[9,10,12,15].includes(L)?3:1;
let activeCount=entrances===3?[2,2,3,2,3,3][w]:entrances===2?[1,2,1,2,2,2][w]:1;
let start=0,airLeft=airWaves[L]?.[w]??flyingCount[L],rocks=rockWaves[L]?.[w]||0;
if(L>=6)order=order.map(k=>k===3?0:k);
const blockSizes=sizes.map((_,g)=>sizes[(g+w)%sizes.length]);
const packs=blockSizes.map((n,g)=>{
 let kind=order[g]<L?order[g]:0;
 return Array.from({length:n},(_,j)=>{
  if(L===4&&kind===3&&j>=[1,2,4,4,4,4][w])return 0;
  if(L===5&&w<2&&kind===3&&j>=2)return 0;
  if(L===5&&w===5&&g===3&&j<2)return 2;
  if(L<=5)return kind===2&&j>=(L===3?1:L===4?2:w<2?2:3)?0:kind;
  if(airLeft&&[1,4,5].includes(g)){airLeft--;return 3}
  return kind===2?0:kind
 })
});
// Alternate a vanguard, a tight column and a mixed pack of fast and heavy enemies.
if(rocks){
 const ground=packs.map((p,g)=>g).filter(g=>!packs[g].includes(3));
 const lead=ground.find(g=>order[g]===2)??ground[w%ground.length];
 const pattern=w%3;
 const line=pattern===2?[...ground.filter(g=>order[g]===1),lead,...ground]:[lead,...ground];
 for(const g of new Set(line)){
  const pack=packs[g],step=pattern===2?2:1;
  for(let j=0;j<pack.length&&rocks;j+=step){pack[j]=2;rocks--;if(pattern===0&&j===1)break}
 }
 if(rocks)for(const p of packs)for(let j=0;j<p.length&&rocks;j++)if(p[j]<2){p[j]=2;rocks--}
}
// Final challenge keeps 58 fast enemies, interleaved rather than clumped.
if(L===15){
 let foxNeed=[8,9,9,10,11,11][w]-packs.flat().filter(k=>k===1).length;
 for(let j=0;j<8&&foxNeed;j++)for(const p of packs){
  if(foxNeed>0&&p[j]===0){p[j]=1;foxNeed--}
  else if(foxNeed<0&&p[j]===1){p[j]=0;foxNeed++}
 }
}
packs.forEach((pack,g)=>{let delay=0;
for(let j=0;j<pack.length;j++){let k=pack[j];

let dragon=false;
if(k===3){
 if(g===1)dragon=(j===0&&(L>=11||L===10&&w>=2))||(L===14&&j===4&&w%2===1);
 if(L===14&&hard&&g===1){
  if(j===0&&w===0)dragon=false;
  if(j===3&&w===4)dragon=true;
 }
 if(g===4)dragon=j===0&&(L>=13||L===12&&w>=3)
}
// Replace the first three heavy flyers with ground tanks in these waves.
if(dragon&&((L===11&&w%2===0)||(L===12&&(w<2||w===3&&g===4))||(L===14&&j===4))){dragon=false;k=2}
schedule.push({dragon,route:(w+g%activeCount)%entrances,time:start+delay,k,lane:[-24,0,24,8,-17,12,-6,20][j]});delay+=(L===4&&k===3?27:L===1?25:L>=4?19:21)/[54,88,38,70][k]}
// Let slow groups clear the bend before the next rush.
if(hard&&L===5&&w<=4&&(pack.includes(2)||pack.includes(3)||packs[g+1]?.includes(3))&&g<5)start+=0.85;
if(L===14&&w<4&&g<2)start+=0.85;
if(hard&&L===8&&g<5)start+=0.8;
start+=delay+[0,2.9,1.8,w<4?1.45:1.15,1,w===5?.52:.82,.8,.78,.62,.48,.7,.62,1.16,.7,.55,.8][L]})}
// Plan B keeps the original spawn times, lanes and entrances.
if(L===9&&!hard){
 for(let w=0;w<waves;w++){
  for(let j=(w+1)*count-1;j>=w*count;j--){
   if(schedule[j].k===0&&!schedule[j].dragon){schedule[j].k=2;break}
  }
 }
}
return {schedule,count,sizes}
}
