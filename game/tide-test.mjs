import assert from 'node:assert/strict'
import {plan,arrival,dangers,contact} from './src/tactics.js'
import {enemies} from './src/roster.js'
import {TAU,dist,clamp,sin,cos} from './src/math.js'
globalThis.window={MEDIA:{}}
const {monster,beastPose}=await import('./src/beasts.js')
const {Rig,placeRig}=await import('./src/rig.js')
const {swell}=await import('./src/tidefront.js')
let recorded=0,edge=0,leg=0,probe=0,actual=0,other=0
for(let id of [18,19,20]){
 const r=new Rig(monster(id)),v=r.def.geo.attributes
 console.log(id,'verts',v.position.count)
 for(let prop of ['position','sheet','normal','paint'])assert.ok(v[prop].array.every(Number.isFinite))
 for(let j=0;j<v.paint.count;j++)assert.ok(v.paint.getW(j)<32&&v.paint.getW(j)>=0)
 for(let sample=0;sample<234;sample++){
  const n=sample%17,yaw=sample*.239
  const field=(x,z)=>(n%2?.228:0)*x+.086*z*+(n%3===1)
  placeRig(r,0,0,0,yaw,id===18?()=>0:field)
  const k=sample%2?'equinox':'surge'
  const m={t:1,wind:1,duration:2.18,marks:[{kind:k}]}
  const a={stride:sample*.317,walk:sample%5===0?.75:0,act:m}
  const t=sample*.0937
  if(id===18){
   a.walk=0
   beastPose(r,a,t)
   const u=r.point(21,0,0,1.633)
   edge=Math.max(edge,Math.hypot(u.x-3.109*sin(yaw),u.z-3.109*cos(yaw),u.y))
  }
  if(id===19){
   a.walk=0
   beastPose(r,a,t)
   for(let i=0;i<6;i++){
    const f=i<3?-1:1
    const h=r.point(5+i*2,.631*f,0,0)
    let delta=Math.abs(h.y-field(h.x,h.z))
    leg=Math.max(leg,delta)
   }
  }
  for(let mode=0;mode<6;mode++){
   m.t=2.08*clamp((sample%16+mode)/19)
   beastPose(r,{...a,air:mode===1?1:0,hurt:mode===2?.21:0,death:mode===3?.4:0,rolled:mode===4?.671:0,breakTime:mode===5?.81:0},t)
   for(let mat of r.mats){assert.ok(mat.elements.every(Number.isFinite));probe++}
  }
 }
}
console.log({probe,edge,leg})
assert.ok(edge<.06)
assert.ok(leg<.051)
const move=(turn=0,chargeNext=true)=>{
 const u={x:0,y:0,z:0,yaw:0,data:enemies[18],lv:18,poise:24,turn,chargeNext,phase:1}
 const a={x:0,y:0,z:3,air:0,inv:0,dy:0}
 const b={a,w:{field:()=>0,ray:()=>1},fire(){},take(){},hazards:[]}
 plan(b,u,a)
 b.hazards=u.act.marks
 return [u,b]
}
for(let i=0;i<7;i++){
 const [u]=move(i,false),m=u.act
 assert.ok(m.marks.length&&m.wind>0&&m.duration>m.wind&&m.label)
 for(let e of m.marks)assert.ok(Number.isFinite(e.r+e.dmg+e.life+e.end))
}
let count=0,evaded=0
for(let rate of [30,60,120,144]){
 for(let j=0;j<=60;j++)for(let jump of [false,true]){
  let [u,b]=move(),a=b.a,m=u.act,e=m.marks[0],second=m.marks[1]
  const g={...a}
  a.x=g.x=e.x;a.z=g.z=e.z+j*.348
  let at=[],away=[]
  b.take=q=>{at.push(q.time);actual++}
  b.party={a:g,take:q=>{away.push(q.time);other++},alive:true}
  const hit=dist(e,a),due=e.life+Math.max(0,(hit-.229-e.origin)/e.swell)
  assert.ok(Math.abs(arrival(b,e,due-.363)-.363)<.00001)
  assert.equal(arrival(b,e,due-.7),99)
  assert.equal(arrival(b,e,due+.273),99)
  const dt=1/rate
  for(let n=1;n<rate*6;n++){
   const t=n*dt,offset=t-due+.279-(t>due+.5?1.014:0)
   a.air=jump?Math.max(0,8.73*offset-11.8*offset*offset):0
   dangers(b,dt)
   if(t>second.end)break
  }
  assert.equal(at.length,jump?0:2)
  assert.equal(away.length,2)
  assert.ok(Math.abs(away[0]-due)<=dt+.0001&&Math.abs(away[1]-due-1.014)<=dt+.0001)
  assert.equal(contact(e,{x:e.x,z:e.z,y:0,air:0}),false)
  count++;if(jump)evaded+=2
 }
}
const brush={
 beam(...args){check(args)},ring(...args){check(args)},quad(...args){check(args)}
}
function check(args){
 for(let x of args){
  if(typeof x==='number')assert.ok(Number.isFinite(x))
  if(typeof x==='object')assert.ok(Number.isFinite(x.x+x.y+x.z))
  recorded++
 }
}
const [,b]=move(),e=b.hazards[0]
for(let i=0;i<500;i++){
 const t=i/120
 e.time=t;e.fire=t>=e.life;e.r=e.origin+e.swell*Math.max(t-e.life,0);e.inner=Math.max(e.r-e.band,0)
 swell(brush,brush,e,t,{fire:{add:(...args)=>check(args)},solid:{add:(...args)=>check(args)}})
}
console.log('PASS moving wave at 30/60/120/144Hz across radii 0..20.88, predictions and two players',{count,actual,other,evaded,recorded})


const {newHero}=await import('./src/book.js')
const {Battle}=await import('./src/battle.js')
let avoided=0
for(let k=0;k<5;k++)for(let style of ['jump','dash'])for(let i=0;i<24;i++){
 const p=newHero(k,'潮汐')
 let evades=0
 const test=new Battle(p,{field:()=>0,ray:()=>1,push(){},sight:()=>true},e=>evades+=+(e==='evade'))
 const {a}=test,boss=move()[0],e=boss.act.marks[0],gap=1.46+.68*i
 const health=p.hp
 a.x=e.x;a.z=e.z+gap
 test.hazards=[e]
 e.time=e.life+(gap-.229-e.origin)/e.swell-(style==='jump'?.296:.136)
 assert.ok(test.act(style,Math.PI))
 for(let n=0;n<126;n++)test.step(1/120)
 assert.equal(p.hp,health)
 assert.equal(evades,+(style==='dash'))
 avoided++
}
console.log('PASS all classes evade via jump / forward dash with actual movement',avoided)

