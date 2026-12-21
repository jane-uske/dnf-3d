import assert from 'node:assert/strict'
globalThis.window={MEDIA:{}}
const {monster,beastPose}=await import('./src/beasts.js')
const {Rig}=await import('./src/rig.js')
let checks=0,minimum=100,maximum=0,ground=0
const toes=[6,9,12,15,18,21,24,31]
for(let id of [3,12]){
 const def=monster(id)
 const rig=new Rig(def)
 assert.ok(def.geo.boundingSphere.radius<3)
 for(let anim of ['rest','walk','bite','web','silk','venom','leap']){
  const unit={data:def.enemy,air:0,seed:1.56}
  for(let i=0;i<300;i++){
   const t=i/122
   unit.walk=anim==='walk'?1:0;unit.stride=t*10.2
   unit.act=['rest','walk'].includes(anim)?null:{t,wind:.728,duration:1.59,name:anim}
   beastPose(rig,unit,t)
   let support=0
   for(let b of toes){
    const v=rig.point(b,0,0,.207)
    const y=v.y/def.scale
    minimum=Math.min(minimum,y);maximum=Math.max(maximum,y)
    assert(y>-.012&&Number.isFinite(v.x+v.y+v.z)&&Math.hypot(v.x,v.z)<3.67,[id,i,b,anim,y].join(' '))
    if(y<.03){ground++;support++}
    checks++
   }
   assert(support>=4||anim!=='rest'&&anim!=='walk')
  }
 }
}
console.log('PASS spider kinematics -',checks,'tips /',ground,'planted, range',minimum,maximum)

