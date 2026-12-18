// Run after python build.py --lab. No npm dependencies.
const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path');
function game(file){
 const s=fs.readFileSync(path.resolve(__dirname,file),'utf8').split('<script>')[1].split('</script>')[0];
 new Function(s);
 return new Function(s.split('const main=document')[0]+';return {types,forest,unlock,forestStats,pets,pool}')()
}
const current=game('index.html'),lab=game('lab/index.html');
const prior=process.argv[2]&&game(process.argv[2]);
assert.equal(current.types.巨型之塔.cost,180);
assert.equal(current.unlock.length,15);
assert.equal(current.pets.length,11);
assert.equal(current.pool.length,18);
assert.deepEqual(current.types,lab.types);
if(prior){
 prior.types.巨型之塔.cost=180;
 for(const k of ['types','pets','pool','unlock'])assert.deepEqual(current[k],prior[k]);
 for(const k of ['maps','funds','bosses'])assert.deepEqual(current.forest[k],prior.forest[k]);
}
for(let l=1;l<=15;l++)for(const hard of [false,true]){
 const wave=g=>g.forest.schedule(l,hard,6);
 const data=wave(current);
 assert.deepEqual(data,wave(lab));
 assert.equal(data.schedule.length,data.count*6);
 if(l===9&&!hard){
  const ref=wave(current);
  for(let w=0;w<6;w++){
   const pack=ref.schedule.slice(w*data.count,(w+1)*data.count);
   assert.equal(pack.filter(o=>o.k===2).length,[2,2,3,3,3,3][w]);
  }
 }
 if(prior){
  const old=wave(prior);
  if(l===9&&!hard)for(let w=0;w<6;w++){
   const pack=old.schedule.slice(w*old.count,(w+1)*old.count);
   pack.filter(o=>o.k===0&&!o.dragon).at(-1).k=2
  }
  assert.deepEqual(data,old);
  for(let id=0;id<10;id++)for(let w=1;w<=6;w++)assert.deepEqual(current.forestStats(id,w,l,hard),prior.forestStats(id,w,l,hard))
 }
}
console.log('Both builds passed all 30 stages.');
