import {openGame} from './test.mjs'
import fs from 'node:fs'
import assert from 'node:assert/strict'
const tag=process.argv[2]||'bookFit'
const {page,browser,shot,errors}=await openGame({width:393,height:850,mobile:true})
import {fresh} from './src/vault.js'
import {found} from './src/bestiary.js'
const q=fresh(JSON.parse(fs.readFileSync('../testing/path9/complete.json')).file)
for(const i of [18,19,20])found(q,i)
try{
 await page.waitForFunction(()=>window.ready)
 await page.evaluate(async p=>{
  app.begin(await app.vault.import(new File([JSON.stringify({format:'WINDWARD',file:p})],'current.json')))
  app.command('log');app.click('tab:5');app.frozen=true
  app.box.insertAdjacentHTML('beforeend','<style>.frame{animation:none!important}</style>')
 },q)
 let samples=0,bad=[]
 for(const [width,height] of [[393,850],[390,750],[375,750],[376,750],[400,720],[401,720],[391,750],[450,750],[451,750],[600,800],[601,800],[500,500],[568,320],[360,780],[1050,680],[1600,900],[2560,1080]]){
  await page.setViewportSize({width,height})
  await page.evaluate(()=>{app.size();let s=document.querySelector('#force')??document.createElement('style');s.id='force';s.textContent='.frame,.scrim{animation:none!important}';document.head.append(s)})
  const data=await page.evaluate(()=>{
   let worst={top:1e5},exit=0,over=[]
   for(let i=0;i<21;i++){
    app.click('record:'+i)
    for(let m=0;m<=(i>10&&i<19?2:1);m++){
     if(m)app.click('study:'+m)
     const node=document.querySelector('.field-frame'),r=node.getBoundingClientRect()
     const boxes=['.card-tell','.record-stage','.card-mode','.hunt-path','.record-note','.journal-bottom','.specimen','.tabs']
     const bottom=r.bottom-innerHeight
     if(r.top<worst.top)worst={which:[i,m],top:Math.floor(r.top),left:Math.floor(r.left),w:Math.round(r.width),h:Math.round(r.height)}
     exit++
     for(let j of boxes){
      let v=node.querySelector(j)
      if(!v)continue
      if(v.clientHeight+4<v.scrollHeight||v.clientWidth+4<v.scrollWidth)over.push([i,m,j,v.scrollWidth-v.clientWidth,v.scrollHeight-v.clientHeight])
     }
     if(bottom>0||r.top<0||r.left<0||r.right>innerWidth)over.push([i,m,'bounds',r.top,r.left])
    }
   }
   return {worst,exit,over}
  })
  console.log(width,height,data.worst,'fail',data.over.length,data.over.slice(0,2))
  samples+=data.exit
  if(data.over.length){bad.push([width,height,data.worst,data.over.slice(0,1)])}
  if(data.over.length||[393,600,450,568].includes(width)){
   await page.evaluate(([i,m])=>{app.click('record:'+i);if(m)app.click('study:'+m);app.draw(0,.037)},data.worst.which)
   await shot(tag+'-'+width)
  }
 }
 console.log('samples',samples,'failed viewports',bad.length)
 assert.deepEqual(errors,[])
 assert.equal(bad.length,0)
}finally{await browser.close()}

