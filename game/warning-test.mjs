import {plan} from './src/tactics.js'
import {leadIn} from './src/omens.js'
import {T,V} from './src/math.js'
import {Brush,warning} from './src/brush.js'
import assert from 'node:assert/strict'
const pad=new T.Scene(),b=new Brush(pad),f=new Brush(pad,true)
b.camera=f.camera=new T.PerspectiveCamera(43,16/9,.16,200)
b.camera.position.set(2,4,-5);b.camera.lookAt(V(0,1,0));b.camera.updateMatrixWorld()
const boss={x:0,y:0,z:0,poise:7,lv:15}
const scene={a:{x:1.2,z:-2.35},w:{field:()=>0},fire(){}}
const dust={fire:{add(){}},solid:{add(){}}}
let checks=0,visits=0,peak=0,short=100
const names=new Set()
for(let i=0;i<8;i++){
 for(let p of [0,1]){
  const n=[6,5,6,6,6,7,8,7][i]
  for(let k=-1;k<n;k++){
   let u={...boss,phase:p,turn:k,chargeNext:k<0,data:{id:i+11,col:0xdb712c,boss:true,range:2}}
   plan(scene,u)
   const a=u.act
   names.add(a.name)
   const end=Math.max(...a.marks.map(e=>e.end))
   for(let e of a.marks){
    const lead=leadIn(e)
    assert.ok(lead>=.37&&lead<=e.life,a.name)
    short=Math.min(lead,short)
    e.shown=0
   }
   for(let frame=0;frame<=Math.ceil(end*60);frame++){
    const t=frame/60
    for(let e of a.marks){
     if(e.end<t)continue
     e.fire=t>=e.life
     if(e.swell&&e.fire){
      e.r=e.origin+e.swell*(t-e.life)
      e.inner=Math.max(0,e.r-e.band)
     }
     const start=f.index+b.index
     warning(b,f,e,t,dust)
     const drew=f.index+b.index!==start,rem=e.life-t
     if(!e.fire&&drew)e.shown+=1/60
     if(rem>leadIn(e)+.119)assert.equal(drew,false,a.name+' premature')
     if(rem<=.33&&rem>.002)assert.ok(drew,a.name+' missing')
     checks++
    }
    for(let q of [f,b]){
     peak=Math.max(peak,q.index)
     assert.ok(q.index<q.size*.92,'particle overflow')
     for(let j=0;j<q.index*3;j+=131)assert.ok(Number.isFinite(q.pos.array[j]),a.name)
     q.finish()
    }
   }
   for(let e of a.marks){
    assert.ok(e.shown>=.36,a.name+' visible '+e.shown)
    visits++
   }
  }
 }
}
console.log('PASS',names.size,'boss moves and both phases,',visits,'marks /',checks,'frames checked, min lead',short,'s, peak',peak,'vertices')
