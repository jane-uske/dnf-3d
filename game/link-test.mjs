import {Battle} from './src/battle.js'
import {newHero,derive} from './src/book.js'
import {Companion,invitation} from './src/duet.js'
import {Collision} from './src/valley.js'
import assert from 'node:assert/strict'
const w=new Collision()
w.field=()=>0
const newParty=(k,j,duo)=>{
 const p=newHero(k,'剑冢')
 p.x=p.z=p.yaw=0;p.lv=18;p.job=j;p.skill.fill(1)
 derive(p,true)
 const b=new Battle(p,w)
 let g=b
 if(duo){
  const spec=p.partner=invitation(k,true);spec.job=j
  g=b.party=new Companion(b,spec);g.warp(.4,0,0)
 }
 const t=b.spawn(1,18,0,1.36,{display:true,mult:300})
 return {b,g,t}
}
let total=0,failed=[],special=0
for(let k=0;k<5;k++)for(let j=1;j<=2;j++)for(let duo of [false,true])for(let rate of [60,120,165]){
 const dt=1/rate
 for(let when of [.229,.302,.329,.36,.39,.443,.515,.607,.693]){
  const {b,g}=newParty(k,j,duo)
  g.press(2)
  const m=[]
  let pressed=false,t=0,h=0
  for(let i=0;i<2*rate;i++){
   b.step(dt)
   const q=g.a.act
   if(q?.i===2&&!pressed&&q.t>=when){
    assert(q.hit,'The setup should hit')
    g.press(5)
    t=q.t;pressed=true
   }
   if(q?.i===2)h=q.next
   if(q?.i===5)break
  }
  total++
  if(!pressed||g.a.cd[5]<=0)failed.push([k,j,+duo,rate,t.toFixed(3)])
  if(g.a.cd[5]>0&&h!==4)throw Error('Finisher deleted an unpaid hit')
 }
}
console.log('Trial',total,'Lost',failed.length,'Cases',JSON.stringify(failed.slice(0,4)))
if(process.env.CHECK){
 assert.equal(failed.length,0)
 for(let k=0;k<5;k++)for(let duo of [false,true])for(let option of ['dash','replace','pause','miss','spam']){
  const {b,g,t}=newParty(k,1,duo)
  if(option==='miss')t.x=t.z=28
  g.press(2)
  for(let i=0;i<41;i++)b.step(1/120)
  assert(g.a.act.t<.358)
  if(option==='replace')g.press(0)
  g.press(5)
  if(option==='dash')g.press('dash',Math.PI)
  if(option==='pause')g.cancel()
  if(option==='spam')for(let i=0;i<25;i++)g.press(5)
  for(let i=0;i<182;i++)b.step(1/120)
  assert.equal(g.a.cd[5]>0,['replace','spam'].includes(option),k+' '+option+' cd '+g.a.cd[5])
  assert.equal(g.a.cd[0],0,'abandoned skill must remain available')
  special++
 }
 console.log('PASS all hits paid, priority, cancellation, no extra skill on miss or repeat',special)
}
