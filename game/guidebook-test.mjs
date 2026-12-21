import {openGame} from './test.mjs'
import fs from 'node:fs'
import {fresh} from './src/vault.js'
import {printed,found} from './src/bestiary.js'
import assert from 'node:assert/strict'
const tag=process.argv[2]||'entry',mobile=!!process.env.MOBILE,fast=!!process.env.FAST
const {page,browser,errors,shot}=await openGame({width:+process.env.W||(mobile?851:1360),height:+process.env.H||(mobile?393:778),mobile})
const id=process.env.SAVE||9
const data=JSON.parse(fs.readFileSync('../testing/path'+id+'/complete.json','utf8'))
const save=fresh(data.file)
assert.equal(printed(save),18)
for(const i of [18,19,20])found(save,i)
assert.equal(printed(save),21)
let bad=[],frames=0,fail=0
try{
 await page.waitForFunction(()=>window.ready)
 await page.evaluate(p=>{
  app.frozen=true;app.begin(p);app.command('log');app.click('tab:5')
  window.prior=JSON.stringify(app.p)
  window.viewFoe=(id,mode,dt,close)=>{
   app.click('record:'+id)
   if(mode)app.click('study:'+mode)
   if(close)app.click('closer')
   const l=app.lesson
   let j=0,peak=0,cropped=0,worst=0,winner='',range={},corners=[]
   l.isolate()
   const render=l.renderer.render
   l.renderer.render=()=>{}
   try{
    while((!j||!l.done)&&j<(mode?332:16)){
     l.simulate(dt)
     const u=l.target,r=l.company.actors.get(u),cw=l.view.camera
     if(!r||!r.node.visible)throw Error('not visible '+id)
     function check(b,key,v){
      if(!Number.isFinite(v.length()))throw Error('bad point '+key+' '+id)
      let pol=v.project(cw)
      const edge=Math.max(Math.abs(pol.x),Math.abs(pol.y))
      if(edge>worst){worst=edge;winner=key+' '+j}
      range[key]=Math.max(edge,range[key]||0)
      if(edge>.982)cropped++
     }
     check(r,'head',r.point(2,0,id===3||id===12?.07:.147,.011))
     if(!close){
      check(r,'root',r.point(0))
      if(![3,12,19].includes(id)){
       check(r,'foot',r.point(12,0,-.116,.111))
       check(r,'lfoot',r.point(15,0,-.116,.111))
      }
      if(mode){
       const partner=l.company.rig
       check(partner,'actor',partner.point(2,0,.147))
       check(partner,'boot',partner.point(15,0,-.103,.01))
      }
     }
     peak=Math.max(peak,l.wounds)
     j++
    }
   }finally{l.renderer.render=render;l.restore()}
   return {id,mode,close,cropped,worst:+worst.toFixed(3),winner,wounds:peak,frames:j,done:l.done,move:l.last?.name,range}
  }
 },save)
 const runs=[]
 for(let dt of fast?[1/36]:[1/40,1/20,.073]){
  for(let id=process.env.TIDE?18:0;id<21;id++)for(let m of (id>10&&id<=18?[0,1,2]:[0,1])){
   for(let close of m?[false]:[false,true]){
    let v=await page.evaluate(([id,m,dt,close])=>viewFoe(id,m,dt,close),[id,m,dt,close])
    runs.push({...v,dt})
    if(m&&(!v.done||v.wounds))fail++
    frames+=v.frames
    if(v.wounds||v.cropped||m&&!v.done)bad.push([id,m,close?'zoom':'',dt.toFixed(3),v.worst,v.cropped,v.winner,v.wounds])
   }
  }
 }
 fs.writeFileSync('../testing/'+tag+'.json',JSON.stringify(runs))
 console.log('tested',frames,'frames',runs.length,'loops',bad.length,'bounds/wounds, attacked',fail,bad.slice(0,19))
 const ui=await page.evaluate(()=>[app.box.firstChild.firstChild.getBoundingClientRect().toJSON(),prior===JSON.stringify(app.p)])
 console.log('no live writes',ui[1],ui[0].left,ui[0].top)
 assert.ok(ui[1]);assert.ok(ui[0].top>=-1&&ui[0].left>=-1)
 if(!process.env.NOIMG){
  for(let id of (process.env.TIDE?[18,19,20]:Array.from({length:21},(_,i)=>i))){
   for(let [label,mode,close,marker] of [['head',0,true,.9],['body',0,false,.9],['attack',1,false,-.051],...id>=11&&id<=18?[['special',2,false,-.078]]:[]]){
    await page.evaluate(({id,mode,close,marker})=>{
     app.click('record:'+id);if(mode)app.click('study:'+mode)
     if(close)app.click('closer')
     const l=app.lesson,render=l.renderer.render
     l.isolate();l.renderer.render=()=>{}
     try{
      for(let j=0;j<170;j++){
       l.simulate(1/60)
       if(mode?(l.last&&l.last.t>l.last.wind+marker):l.life>marker)break
      }
     }finally{l.restore();l.renderer.render=render}
     app.draw(0,1/30)
    },{id,mode,close,marker})
    if(process.env.FRAMES){
     const src=await page.evaluate(()=>app.lesson.canvas.toDataURL('image/png').split(',')[1])
     fs.writeFileSync('../shots/'+tag+'-'+label+'-'+String(id).padStart(2,'0')+'.png',Buffer.from(src,'base64'))
    }else if((mode===2||close)&&[1,4,11,14,16,17,18,19,20].includes(id))await shot(tag+'-'+label+'-'+String(id).padStart(2,'0'))
   }
  }
 }
 assert.equal(await page.evaluate(()=>prior===JSON.stringify(app.p)),true)
 assert.deepEqual(errors,[])
 assert.equal(fail,0)
 assert.ok(bad.length===0)
}finally{await browser.close()}
