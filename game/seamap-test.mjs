import {Passage,caps,slip,lane,letters,clearance} from './src/seamap.js'
import {rng,diff,dist,PI,angle} from './src/math.js'
import assert from 'node:assert/strict'
const range=rng(70316)
for(const g of [slip,...letters,...lane])assert(clearance(g.x,g.z)>.31)
for(const fps of [30,60,73,144]){
 const b=new Passage([],true)
 while(!b.done&&b.t<128)b.step(1/fps)
 assert(b.done);assert.equal(b.bumps,0);assert(b.time>59&&b.time<64)
 assert.equal(b.events.filter(e=>e.key==='pass').length,11)
 console.log('auto',fps,b.time.toFixed(2),b.haul.toFixed(2),b.bumps)
 const d=new Passage()
 for(let i=0;i<124*fps&&!d.done;i++){
  if(d.stage!==d.last||i%(fps*3)===0){d.last=d.stage;d.align()}
  if(d.pressure>=.48&&!d.boost&&Math.abs(diff(d.yaw,angle(d,d.next)))<.34&&dist(d,d.next)>16&&d.stage!==1)d.push()
  d.step(1/fps,0,1)
 }
 console.log('helm',fps,d.time.toFixed(2),d.haul.toFixed(2),d.bumps,d.stage)
 assert(d.done);assert(!d.assist&&d.time<61)
}
let count=0,failed=0,bumps=0,elapsed=0,far=0
for(let i=0;i<+(process.argv[2]||301);i++){
 const j=i%lane.length
 let b=new Passage()
 do{b.x=range(caps[0],caps[1]);b.z=range(caps[2],caps[3])}while(clearance(b.x,b.z)<0)
 b.stage=j
 b.yaw=range(-PI,PI)
 const at={x:b.x,z:b.z,yaw:b.yaw}
 if(i%2){
  const helm=range(-1,1)
  b.guide();b.push()
  for(let k=0;k<64;k++)b.step(.016,helm,1)
 }
 b.help(true)
 const legs=b.line.map(l=>[l.x,l.z])
 b.bumps=0
 while(b.stage===j&&b.time<=86)b.step(.025)
 if(b.stage===j){failed++;if(failed<=12)console.log('stuck',j,at,'to',b.x,b.z,b.bumps,legs)}
 else elapsed+=b.time
 far=Math.max(far,b.time)
 bumps+=b.bumps;count++
}
console.log({count,failed,bumps,mean:elapsed/count,far})
assert(!failed)
