// A charge is a moving hitbox. Compare the warning time against physical
// contact and verify that heroes can enter the wake without a phantom hit.
import {plan,enemyAction,dangers,arrival} from './src/tactics.js'
import {enemies} from './src/roster.js'
import {Collision} from './src/valley.js'
import {strict as assert} from 'node:assert'
let total=0,worst=0,sample
for(let [id,turn] of [[4,0],[11,2],[15,0],[16,2]]){
 for(let yaw of [0,.339,1.481,2.233,-1.661])for(let hz of [60,120,144,240]){
  let data=enemies[id],s=Math.sin(yaw),c=Math.cos(yaw)
  const loc=(z,x=0)=>({x:z*s+x*c,z:z*c-x*s,y:0,air:0,inv:0})
  const along=u=>u.x*s+u.z*c
  for(let pattern of ['full','edge','behind','blink','block','stagger','miss','leap','late','far','close']){
   const w=new Collision();w.field=()=>0
   if(pattern==='block'){
    const m=loc(2.77)
    w.rect(m.x,m.z,9,.614,yaw)
   }
   const a=loc(pattern==='far'?8.61:pattern==='close'?1.71:4.5),ally=loc(6.16)
   const u={...loc(0),data,yaw,radius:data.radius,phase:+(hz===240),turn,armor:false,lv:3}
   let one=[],two=[],dt=1/hz
   const b={a,party:{alive:true,a:ally,take:e=>two.push([e.time,along(u)])},w,hazards:[],fire(){},take(e){one.push([e.time,along(u)])}}
   plan(b,u)
   const m=u.act,e=m.rush
   assert(e?.drive)
   const seek=m.wind-.221
   if(pattern==='edge')Object.assign(a,loc(4.5,e.width+.201))
   if(pattern==='miss'||pattern==='late')Object.assign(a,loc(4.5,-e.width-.26))
   if(pattern==='blink')a.inv=1
   const expected=arrival(b,e,seek)
   if(pattern==='block')assert(e.r<2.77&&expected>1)
   if(pattern==='miss'||pattern==='late'||pattern==='blink')assert(expected>1)
   let touched=false
   for(let i=0;m.t<m.wind+.395&&u.act;i++){
    if(pattern==='leap')a.air=1.56
    if(pattern==='stagger'&&m.t>m.wind+.023){u.act=null;dangers(b,dt);break}
    if(pattern==='behind'&&m.t>m.wind+.042)Object.assign(a,loc(-.3))
    if(pattern==='late'&&along(u)>4.5+e.tail+.06)Object.assign(a,loc(4.5))
    enemyAction(b,u,dt)
    dangers(b,dt)
    if(e.fire)touched=true
    assert(i<850)
   }
   assert(touched)
   const hit=['full','edge','blink','far','close'].includes(pattern)
   assert.equal(one.length,+hit,[id,turn,hz,yaw,pattern,'1P'])
   assert.equal(two.length,+(!['stagger','block','close'].includes(pattern)),[id,turn,hz,yaw,pattern,'2P'])
   if(hit){
    let [time,where]=one[0],z=along(a),err=Math.abs(time-expected-seek)
    assert(z-where<=e.front+.0001&&z-where>=-e.tail-.001)
    if(pattern!=='blink'){
     assert(err<dt+.0001,['ETA drift',hz,err,pattern])
     worst=Math.max(worst,err*hz)
    }
    if(pattern==='full'&&hz===120&&yaw===0&&id===11)sample={planned:m.wind,expected:seek+expected,time,where,z,second:two[0]}
   }
   if(pattern==='block')assert(along(u)<2.77)
   total++
  }
 }
}
console.log({total,worst,sample})
console.log('PASS physical charges and warning ETA. Walls, sidesteps, knock-out, leap, wake, and both victims.')
