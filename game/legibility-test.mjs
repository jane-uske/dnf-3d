import assert from 'node:assert/strict'
import {addNumber,floatWord,comboAnchor} from './src/legibility.js'
const pack=Array.from({length:9},(_,i)=>({i}))
let comparisons=0,summed=0,drawn=0,emitted=0
for(let f of [30,60,90,120,144]){
 let queue=[],launches=0,expired=0,total=0
 const show=(u,kind,msg)=>{
  addNumber(queue,{x:u.i,y:2,z:0,dx:1,life:.753,t:0,msg,kind},u,kind)
  if(typeof msg==='number'&&kind!=='hurt'){total+=msg;launches++}
 }
 const h={W:1180,H:720,app:{settings:{touch:f===90}},labelTime:1/f}
 let sent=0,score=0
 for(let i=1;i<f*15;i++){
  if(i*12/f>sent){
   const k=sent++
   for(let u of pack){
    show(u,k%6?'hit':'crit',u.i*74+20)
    if(k%2)show(u,'ally',110-u.i*2)
   }
   show(pack[1],'hurt',31)
   show(pack[1],k%2?'ally':'break',k%2?'星弦抛':'破甲！')
   show(pack[3],'heal','+70')
  }
  const places=[{x:589,y:233,b:316,w:63}]
  for(let e of queue){
   assert.ok(e.count>=1&&e.count<=6)
   if(e.member){
    assert.equal(e.msg,(e.kind==='ally'?110-e.member.i*2:e.member.i*74+20)*e.count)
    assert.equal(typeof e.msg,'number')
    comparisons++
   }else assert.equal(e.count,1)
   const [x,y]=floatWord(h,places,e,566+Math.sin(i/f*8)*128,311-e.t*80,24)
   assert.ok(x>=0&&x<=h.W&&y>=0&&y<=h.H)
   e.t+=1/f
   if(e.t>=e.life&&e.member){score+=e.msg;expired+=e.count;drawn++}
  }
  queue=queue.filter(e=>e.t<e.life)
  assert.ok(queue.length<=58)
  assert.equal(expired+queue.reduce((n,e)=>n+(e.member?e.count:0),0),launches,'all events accounted for')
  assert.equal(score+queue.reduce((n,e)=>n+(e.member?e.msg:0),0),total,'damage conserved')
 }
 for(let e of queue)if(e.member)drawn++
 summed+=total;emitted+=launches
}
for(let H of [680,720,810,825,900,1400,2067]){
 const W=1280,h={W,H,app:{settings:{touch:true}}}
 const [x,y,s]=comboAnchor(h)
 assert.ok(y+66*s<H-324||x+107*s<W-187)
}
console.log({comparisons,emitted,drawn,summed})

