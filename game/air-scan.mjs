import assert from 'node:assert/strict'
import {chase} from './air-case.mjs'
const failures={},ok={},examples=[],worst=[0,0,0]
let n=0,loss=0
for(let k=0;k<5;k++)for(let id of [0,2])for(let fps of [30,60,90,120,144,240])for(let lag of [0,70,145,240,320])for(let xLag of [0,66,125,175,235]){
 const key=[k,id,fps,lag,xLag].join(' ')
 const c=chase(k,fps,{id,lag,xLag})
 n++
 const good=c.link===3&&c.spikes.length===1
 if(!good){loss++;if(examples.length<5)examples.push([key,c.ready,c.link,c.moves.map(m=>m.flight?'F'+m.idx:m.i).join(',')])}
 for(let group of ['class'+k,'ZQ'[id/2],'C'+lag,'X'+xLag,'fps'+fps,'link'+c.link]){
  const map=good?ok:failures
  map[group]=(map[group]||0)+1
 }
 for(let [i,[x,y]] of c.height.entries())worst[i]=Math.max(worst[i]||0,Math.abs(y-x))
}
console.log({n,loss,ok,failures,worst,examples})
assert.equal(n,1500)
assert.equal(loss,0)
console.log('PASS 1500 airborne attack strings')

