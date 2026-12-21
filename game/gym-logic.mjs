// Course navigation and course state without creating native windows.
import {Campaign} from './src/campaign.js'
import {Collision} from './src/valley.js'
import {newHero,configureKeys} from './src/book.js'
import {train,lessonOrder,mastered} from './src/practice.js'
import {fresh} from './src/vault.js'
import assert from 'node:assert/strict'
globalThis.window={MEDIA:{}}
const {Windows}=await import('./src/panels.js')
let count=0,replays=0
for(let k=0;k<5;k++)for(let mode=0;mode<3;mode++){
 const world=new Collision()
 const p=newHero(k,'小小回信')
 const touch=mode===2,arcade=mode===1
 configureKeys(arcade)
 const c=new Campaign(p,world)
 const app={settings:{touch,arcade},c}
 const wi=new Windows(app)
 const checkMenu=()=>{
  const s=wi.gym()
  assert.deepEqual(Array.from(s.matchAll(/data-do="drill:(\d+)"/g),x=>+x[1]),lessonOrder)
  assert.equal((s.match(/◆ 已掌握/g)||[]).length,c.match?.id===5||!c.match&&p.yard?7:lessonOrder.indexOf(c.match?.id||0))
  assert(!/undefined|NaN|\[object/.test(s))
  const sub=s.match(/<b>跟跳三连<\/b>[^]*?<p>(.*?)<\/p>/)?.[1]
  assert(sub&&sub.includes(touch?'跃':'C'))
  if(touch)assert(!/[CXZ]/.test(sub))
  for(const [,text] of s.matchAll(/<p>([^<>]*)<\/p>/g)){
   // The narrowest available text column in the course window is 391px.
   // Use a conservative advance for both full-width and ASCII characters.
   const width=Array.from(text).reduce((v,z)=>v+(z.charCodeAt(0)>255?14:z===' '?5:11),0)
   assert(width<=391,text)
  }
  replays++
 }
 checkMenu()
 const old=[p.hp,p.mp,p.focus,p.lv,p.gold,p.main,p.x,p.z,p.skill.join()]
 const m=train(c,0)
 const step=(n,hold=false,move=false)=>{
  for(let i=0;i<Math.round(n*.12);i++)m.tick(1/120,{hold,move,dir:Math.PI,yaw:Math.PI,mouse:!touch})
 }
 const cast=(i,n,hold=false,forward=false)=>{c.b.press(i);step(n,hold,forward)}
 for(let id of lessonOrder){
  assert.equal(m.id,id)
  checkMenu();step(209)
  if(id===5)break
  if(id===0){cast(0,248);cast(1,495)}
  if(id===1){cast(2,769);cast(0,539)}
  if(id===2){cast(3,593);cast(-1,516)}
  if(id===3){
   for(let j=0;j<710&&!(m.beat?.time>1.14&&!m.beat.fire);j++)step(9)
   cast('dash',366)
  }
  if(id===4){cast(2,907);cast(0,457);cast(1,621)}
  if(id===6){
   step(49,false,true)
   cast('dash',48,false,true);cast(-1,87,false,true);cast(0,663)
  }
  if(id===7){cast(0,194);cast('jump',60);cast(-1,1047,true)}
  step(341)
  assert(m.pass&&mastered(p.yard,id),'missed '+[k,mode,id,m.hint,m.message])
  count++;m.start(m.next)
 }
 cast(-1,613,true);m.leave()
 checkMenu()
 assert.equal(c.match,null)
 assert.deepEqual(old,[p.hp,p.mp,p.focus,p.lv,p.gold,p.main,p.x,p.z,p.skill.join()])
 assert.deepEqual(fresh(p).yard,p.yard)
}
configureKeys(false)
console.log('PASS',count,'completed drills in sequence,',replays,'generated menus across 5 characters, default/arcade/touch labels, return and save')

