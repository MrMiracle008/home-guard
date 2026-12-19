'use strict'
const crypto=require('crypto')
const random=()=>crypto.randomBytes(32).toString('hex')
const hash=s=>crypto.createHash('sha256').update(s).digest('hex')
const digest=(pw,salt)=>crypto.scryptSync(pw,salt,64,{N:32768,r:8,p:3,maxmem:64*1024*1024}).toString('hex')
const fail=error=>({error})
const list=a=>Array.isArray(a)?a:[]
function validSave(s){
 if(!s||s.version!==2||JSON.stringify(s).length>30000)return false
 const f=s.chapters?.forest
 if(!f||!['stars','hardStars'].every(k=>list(f[k]).length===15&&f[k].every(n=>Number.isInteger(n)&&n>=0&&n<=3)))return false
 if(!Array.isArray(s.collection)||!s.collection.every(i=>Number.isInteger(i)&&i>=0&&i<11))return false
 if(!Array.isArray(s.seen)||!s.seen.every(i=>Number.isInteger(i)&&i>=0&&i<10))return false
 if(s.earlierTowers&&!Array.isArray(s.earlierTowers))return false
 return true
}
async function handle(b,db,inviteHash){
 if(!b||typeof b.name!=='string'||!/^[a-z0-9_]{4,20}$/.test(b.name))return fail('name')
 const id=hash(b.name).slice(0,24),users=db.collection('hg-users')
 const now=Date.now(),u=(await users.doc(id).get()).data[0]
 const valid=p=>typeof p==='string'&&p.length>=8&&p.length<=80
 const profile=p=>typeof p.nick==='string'&&/^[\u4e00-\u9fffA-Za-z0-9_]{1,12}$/.test(p.nick)&&Number.isInteger(p.avatar)&&p.avatar>=0&&p.avatar<11
 const view=a=>({uid:id.slice(0,12),nick:a.nick,avatar:a.avatar,rev:a.rev,save:JSON.parse(a.snapshot)})
 const session=token=>({key:hash(token),until:now+90*86400000})
 const token=random()
 if(b.op==='register'){
  if(typeof b.invite!=='string'||b.invite.length>64)return fail('invite')
  const codeHash=hash(b.invite.trim().toLowerCase())
  if(!inviteHash.includes(codeHash)&&!(await users.doc('issued_'+codeHash.slice(0,24)).get()).data.length)return fail('invite')
  if(u)return fail('taken')
  if(!valid(b.password)||!profile(b)||!validSave(b.save))return fail('invalid')
  const salt=random(),row={_id:id,salt,pw:digest(b.password,salt),nick:b.nick,avatar:b.avatar,rev:1,snapshot:JSON.stringify(b.save),sessions:[session(token)],seq:1,failures:0,blocked:0}
  const claim='invite_'+hash(b.invite.trim().toLowerCase()).slice(0,24)
  const used=async()=>!!(await users.doc(claim).get()).data.length
  if(await used())return fail('invite')
  const tx=await db.startTransaction()
  try{
   const entries=tx.collection('hg-users')
   await entries.add({_id:claim,kind:'invite',usedAt:now})
   await entries.add({...row,createdAt:now})
   await tx.commit()
  }catch(e){
   try{await tx.rollback()}catch{}
   if(await used())return fail('invite')
   if((await users.doc(id).get()).data.length)return fail('taken')
   return fail('server')
  }
  return {...view(row),token}
 }
 if(!u)return fail(b.op==='login'?'credentials':'expired')
 const update=async fields=>(await users.where({_id:id,seq:u.seq}).update({...fields,seq:u.seq+1})).updated===1
 const sessions=u.sessions.filter(s=>s.until>now)
 const authorized=typeof b.token==='string'&&sessions.some(s=>s.key===hash(b.token))
 if(b.op==='login'||b.op==='password'){
  if(b.op==='password'&&!authorized)return fail('expired')
  if(now<u.blocked)return fail('locked')
  if(!valid(b.password)||!crypto.timingSafeEqual(Buffer.from(digest(b.password,u.salt),'hex'),Buffer.from(u.pw,'hex'))){
   const count=u.failures+1
   await update({failures:count%5,blocked:count>=5?now+300000:0})
   return fail('credentials')
  }
  const fields={failures:0,blocked:0,sessions:[...sessions.slice(-4),session(token)]}
  if(b.op==='password'){
   if(!valid(b.next))return fail('invalid')
   fields.salt=random();fields.pw=digest(b.next,fields.salt);fields.sessions=[session(token)]
  }
  if(!await update(fields))return fail('retry')
  return {...view(u),token}
 }
 if(!authorized)return fail('expired')
 if(b.op==='round')return submitRound(db,id,b.row)
 if(b.op==='logout')return await update({sessions:sessions.filter(s=>s.key!==hash(b.token))})?{ok:true}:fail('retry')
 if(b.op==='profile'&&profile(b))return await update({nick:b.nick,avatar:b.avatar})?{ok:true}:fail('retry')
 if(b.op!=='sync')return fail('invalid')
 if(!b.save||b.rev!==u.rev)return view(u)
 if(!validSave(b.save))return fail('invalid')
 const old=JSON.parse(u.snapshot)
 if(['stars','hardStars'].some(k=>old.chapters.forest[k].some((n,i)=>b.save.chapters.forest[k][i]<n))||old.collection.some(i=>!b.save.collection.includes(i)))return view(u)
 if(!await update({snapshot:JSON.stringify(b.save),updatedAt:now,rev:u.rev+1,backup:u.snapshot}))return fail('retry')
 return {rev:u.rev+1,ok:true}
}
exports.main=async event=>{
 try{
  if(event.httpMethod!=='POST')return fail('invalid')
  if(typeof event.body==='object')event.body=JSON.stringify(event.body)
  if(typeof event.body!=='string'||event.body.length>100000)return fail('invalid')
  const body=event.isBase64Encoded?Buffer.from(event.body,'base64').toString():event.body
  const request=JSON.parse(body)
  if(request?.op==='health')return {ok:true,service:'home-guard-120',revision:141,dualClock:true}
  return await handle(request,uniCloud.database(),require('./invite.json').hashes)
 }catch(e){return fail('server')}
}
exports.handle=handle

const num=(v,min,max)=>Number.isSafeInteger(v)&&v>=min&&v<=max
function clean(r){
 if(!r||typeof r.id!=='string'||!/^[a-f0-9]{32}$/.test(r.id)||typeof r.version!=='string'||!/^\d{1,3}\.\d{1,3}\.\d{1,3}$/.test(r.version))return
 const data={version:r.version}
 if(r.gameSeconds!==undefined){
  if(!num(r.gameSeconds,0,172800))return
  data.gameSeconds=r.gameSeconds
 }
 if(r.platform!=null){
  if(!['android','web'].includes(r.platform))return
  data.platform=r.platform
 }
 for(const [key,[lo,hi]] of Object.entries({mode:[0,1],level:[1,15],partner:[0,10],stars:[-1,3],wave:[1,6],seconds:[0,86400],skills:[0,10000]})){
  if(!num(r[key],lo,hi))return
  data[key]=r[key]
 }
 for(const [key,[size,max]] of Object.entries({built:[15,10000],spend:[15,1e7],damage:[15,1e9],spawned:[10,10000],killed:[10,10000],reached:[10,10000],hurt:[10,1e7],offered:[18,100],picked:[18,100],used:[18,100],blocks:[3,100],deck:[-6,14],cleared:[-100,2],prizes:[-100,44]})){
  const a=r[key]
  if(!Array.isArray(a)||(size<0?a.length>-size:a.length!==size)||!a.every(v=>num(v,0,max)))return
  data[key]=a
 }
 if(!data.deck.length||new Set(data.deck).size!==data.deck.length||data.spawned.some((n,i)=>n<data.killed[i]||n<data.reached[i]))return
 const split=['boxCost','boxDamage','mirrorDamage']
 if(split.some(k=>k in r)||r.version!=='1.3.0'){
  for(const k of split){
   if(!Array.isArray(r[k])||r[k].length!==15||!r[k].every(n=>num(n,0,1e9)))return
   data[k]=r[k]
  }
  if(r.damage.some((v,i)=>r.boxDamage[i]+r.mirrorDamage[i]>v||r.boxCost[i]>r.spend[i]))return
 }
 return data
}
async function submitRound(db,id,r){
 const data=clean(r)
 if(!data)return {error:'invalid'}
 const digest=s=>crypto.createHmac('sha256',require('./private.json').salt).update(s).digest('hex')
 const table=db.collection('hg-rounds'),key=digest(id+r.id).slice(0,24)
 try{await table.add({_id:key,player:digest(id).slice(0,24),time:Date.now(),record:JSON.stringify(data)})}
 catch(e){if(!(await table.doc(key).get()).data.length)throw e}
 return {ok:true,gameSeconds:data.gameSeconds,seconds:data.seconds}
}
