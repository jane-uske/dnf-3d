import {openGame} from './test.mjs'
import fs from 'node:fs'
import path from 'node:path'
import assert from 'node:assert/strict'
import {forms} from './src/green-road.js'
const tag=process.env.TAG||'cards',size={width:+process.env.W||1366,height:+process.env.H||768,seed:74123}
const {browser,page:p,errors}=await openGame(size)
const home=process.env.GRAN_PROOF||'../proof/gran',root=path.join(home,tag)
fs.mkdirSync(root,{recursive:true})
const restore=process.env.RESTORE||'route04/post'
p.setDefaultTimeout(58000)
const click=k=>p.locator('[data-do="'+k+'"]').first().click()
const wait=t=>p.waitForTimeout(t)
const records=[],actions=[]
async function photo(label){
 await p.evaluate(()=>{app.draw(.01,.045);app.bgm(.03)})
 await wait(161)
 await p.screenshot({path:path.join(root,label+'.png')})
}
const report=()=>{
 fs.writeFileSync(path.join(root,'run.json'),JSON.stringify({records,actions,errors:errors.map(String)},null,1))
}
try{
 await p.waitForFunction(()=>window.ready,null,{timeout:150000})
 await p.evaluate(()=>{app.frozen=true;window.samples={};app.audio.onSample=(k)=>samples[k]=(samples[k]||0)+1})
 if(restore){
  const s=JSON.parse(fs.readFileSync(path.join(home,restore+'.json'),'utf8'))
  await p.evaluate(v=>{
   if(!app.vault.save(0,v)||!app.vault.read(0))throw Error('test save unreadable')
  },s)
 }
 await click('login')
 await p.waitForSelector('[data-do="slot:0"]')
 await click('slot:0')
 if(!restore){
  await p.waitForSelector('.class-entry')
  await click('arrival')
 }
 await p.waitForFunction(()=>app.page==='play'&&!app.busy)

 await p.evaluate(()=>{app.draw(.03,.03);app.open('log',{tab:6})})
 await p.waitForSelector('[data-do="wild:0"]')
 await photo('first')
 const all=Object.values(forms)
 for(const [i,form] of all.entries()){
  await click('wild:'+i)
  const test=async(mode)=>{
   if(mode)await click('wildStudy:'+mode)
   const run=await p.evaluate(m=>{
    const l=app.lesson
    let peak=0,cmd=false,id='',frames=0
    for(let j=0;j<(m?94:3);j++){
     l.paint(.067)
     frames++;peak=Math.max(peak,l.wounds);cmd||=!!l.commanded;id=l.last?.name||id
     if(l.done)break
    }
    return {name:l.wild?.artCode,mode:m,peak,id,cmd,frames}
   },mode)
   if(errors.length)throw Error(errors[0])
   assert.equal(run.name,form.artCode);assert(!mode||run.id&&run.cmd)
   assert(!mode||run.id===(mode===2?form.special:form.chain?.[0]||form.style))
   actions.push(run)
   console.log(form.name,run.mode,run.id,run.peak,run.frames)
  }
  await test(0)
  if([0,11,15,16,17,19,20,22].includes(i)){
   await photo(form.artCode)
   await click('closer');await p.evaluate(()=>{for(let n=0;n<10;n++)app.lesson.paint(.07)})
   await photo(form.artCode+'-close')
  }
  await test(1)
  if(form.boss)await test(2)
  report()
 }
 await p.keyboard.press('ArrowRight')
 await p.waitForSelector('[data-do="wild:0"][aria-pressed="true"]')
 await click('tab:5');await photo('classic')
 await click('tab:6');await photo('return')
 assert(!errors.length);assert.equal(actions.filter(x=>x.peak).length,0)
 console.log('PASS',all.length,'cards',actions.filter(x=>x.mode).length,'moves, hits',actions.filter(x=>x.peak))
}catch(e){await photo('failure').catch(()=>{});throw e}finally{report();await browser.close()}

