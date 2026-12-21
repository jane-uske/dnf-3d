import {openGame} from './test.mjs'
import {npcs} from './src/valley.js'
import {story,lineFor,endingDetail} from './src/story.js'
import {classes,skillNames} from './src/book.js'
import assert from 'node:assert/strict'

const tag=process.argv[2]||'lectern'
const sizes=[[320,568,1],[393,852,1],[768,1024,1],[800,800,1],[853,393,1],[1184,732,0],[1280,720,0],[1920,1080,0]]
const {browser,page,shot,errors}=await openGame({width:1280,height:720})
try{
 await page.waitForFunction(()=>window.ready)
 const beats=[]
 for(let k=0;k<5;k++)for(let job of [1,2]){
  let p={k,job,choices:[1]}
  assert(lineFor(p,story[1],4).includes(skillNames[k][0]))
  assert(lineFor(p,story.find(q=>q.npc==='ferry'),1).includes(classes[k].jobs[job-1][3]))
  assert(endingDetail(p).length>5)
  for(let q of story.filter(v=>v.kind==='talk')){
   for(let j=0;j<q.lines.length;j++){
    const t=lineFor(p,q,j)
    if(job===2&&q.npc!=='ferry')continue
    assert(t.length>0&&t.startsWith('@')===q.lines[j].startsWith('@'))
    beats.push({k,job,o:npcs.find(n=>n.key===q.npc),q,line:j})
    if(q.options&&j===q.lines.length-1)beats.push({...beats.at(-1),extra:true})
   }
  }
 }
 await page.evaluate(beats=>{
  window.beats=beats
  app.click('start');app.click('begin')
  app.p.name='我的青春还在这条路上'
  app.p.choices[0]=1
  app.frozen=true;app.modal='talk'
 },beats)
 let failures=[]
 for(const [width,height,touch] of sizes){
  await page.setViewportSize({width,height})
  await page.evaluate(t=>{app.settings.touch=!!t;app.apply()},touch)
  await page.waitForTimeout(119)
  const info=await page.evaluate(()=>{
   let r={top:1,worst:0,bad:[],n:0}
   for(let [i,d] of beats.entries()){
    app.p.k=d.k;app.p.job=d.job;app.data=d;app.p.main=0;app.redraw()
    const top=document.querySelector('.dialogue').getBoundingClientRect().y
    if(top/innerHeight<r.top){r.top=top/innerHeight;r.worst=i}
    const errors=[]
    for(let q of ['.script','.script .corner','.script .speaker','.line','.lines-end','.dialogue-cap','.who','.who h2','button']){
     for(let el of app.box.querySelectorAll(q)){
      let b=el.getBoundingClientRect()
      if(b.x<-.2||b.y<-.2||b.right>innerWidth+.2||b.bottom>innerHeight+.2||el.scrollWidth>el.clientWidth+(q==='.script'?6:3))errors.push(q+':'+[b.x,b.right,b.bottom,el.scrollWidth-el.clientWidth].map(Math.round).join(','))
     }
    }
    const bounds=app.box.querySelector('.script').getBoundingClientRect()
    for(let q of ['.who','.line','.lines-end','.lines-end button']){
     for(let el of app.box.querySelectorAll(q)){
      let rect=el.getBoundingClientRect()
      if(rect.x<bounds.x-.1||rect.right>bounds.right+.1||rect.y<bounds.y-.1||rect.bottom>bounds.bottom+.1)errors.push(q+' outside frame')
     }
    }
    if(errors.length)r.bad.push([i,d.q.title,errors])
    r.n++
   }
   return r
  })
  if(info.bad.length)failures.push([width,height,info.bad.length,info.bad[0]])
  console.log(width,height,info.n,'checks','min vertical room',info.top.toFixed(3),'%bad',info.bad.length,info.bad[0]||'')
  await page.evaluate(i=>{
   const d=beats[i]
   app.p.k=d.k;app.p.job=d.job;app.p.clock=11.05
   app.b.warp(d.o.x+.418,d.o.z+1.929,Math.PI);app.close()
   app.lens.snap(0);app.draw(0,0)
   app.open('talk',d);app.draw(0,.1)
  },info.worst)
  await page.waitForTimeout(203)
  await shot(tag+'-'+width)
  await page.evaluate(()=>{app.modal='talk'})
 }
 assert.deepEqual(failures,[])
 assert.deepEqual(errors,[])
}finally{await browser.close()}

