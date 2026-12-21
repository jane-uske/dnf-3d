// Real, unmodified clock and keyboard combat from an imported clear profile.
import {openGame} from './test.mjs'
import fs from 'node:fs'
import assert from 'node:assert/strict'
const {page,browser,shot,errors}=await openGame({url:process.env.BUILD||'../play.html',width:1440,height:810})
const stem=process.env.STEM||'rival',img=s=>shot(stem+'-'+s),grade=+process.argv[2]||0
const wait=t=>page.waitForTimeout(t),key=page.keyboard
const press=async k=>{await key.press(k)}
const click=async op=>{await page.locator('[data-do="'+op+'"]').first().click({timeout:4010});await wait(314)}
const state=()=>page.evaluate(()=>{
 const {b,a,p,c}=app,m=c.match,q=m.duel,u=q.u,k=u.act,w=k?.marks[0]
 return {modal:app.modal,time:m.elapsed,won:m.won,intro:!m.running,done:m.done,cd:a.cd,job:p.k,mp:p.mp,focus:p.focus,
  d:Math.hypot(u.x-a.x,u.z-a.z),wind:k&&!k.done?k.total-k.delay:99,reach:w?.r||3,name:k?.name,
  cancel:a.act?a.act.cancel-a.act.t:0,hurt:a.hurt,dodge:a.dashCd,hp:Math.round(p.hp),vs:u.hp,
  combo:b.combo,avoids:q.dodges,blocks:q.cut,flung:u.air,action:a.act?.i,guard:a.armor,ready:m.running&&!m.done}
})
try{
 await page.waitForFunction(()=>window.ready)
 let v=process.env.FILE?JSON.parse(fs.readFileSync(process.env.FILE)):JSON.parse(fs.readFileSync('../testing/path1/complete.json')).file
 v.after={races:1,wins:1,fast:11.52,bouts:0,duels:0,swift:0,medals:0}
 await page.evaluate(p=>{app.begin(p);app.b.warp(44.36,19.7,-1.813);app.lens.snap(1.182)},v)
 await wait(651);await press('f');await click('window:appointment');await img('offer')
 await click('compete:duel:'+grade);await wait(561);await img('entrance')
 await press('Escape');await wait(463);await press('Escape');await wait(309)
 let start=Date.now(),moving=false,swing=false,cooldown=0,index=0,next=0,last=-1,special=0
 let names=new Set(),r,tag='',best=0
 while(Date.now()-start<180000){
  r=await state()
  if(r.modal==='matchResult')break
  if(r.ready){
   let move=r.d>(r.job>=2?6.73:1.911)
   if(move&&!moving){await key.down('w');moving=true}
   if(!move&&moving){await key.up('w');moving=false}
   if(!swing){await key.down('x');swing=true}
   if(!r.dodge&&r.wind<.174&&r.d<r.reach+1.65&&r.hurt<.01){
    await key.down('a');await press('ShiftLeft');await wait(28);await key.up('a')
   }
   if(r.d<(r.job>=2?11:4.81)&&r.cancel<.076&&r.hurt<=.025&&r.time>cooldown){
    const plan=grade?[5,4,3,1,0,2]:[5,0,1,4,3,2]
    for(let i of plan)if(!r.cd[i]&&(i!==4||r.focus>=60)){
     await press(['z','e','q','r','t','g'][i]);cooldown=r.time+.147;break
    }
   }
   const keyName=r.name&&r.wind<.372?'near-'+r.name:r.action!=null&&r.action>=0?'skill'+r.action:'normal'
   if(r.time>next||!names.has(keyName)){
    names.add(keyName)
    console.log(r.time.toFixed(2),r.hp,r.vs,r.combo,r.avoids,r.blocks,keyName)
    await img(String(index++).padStart(2,'0')+'-'+keyName)
    next=r.time+4.452
   }
  }
  if(errors.length)throw new Error(errors[0])
  await wait(48)
 }
 await key.up('w');await key.up('x');await wait(418);await img('conclusion')
 assert.equal(r.modal,'matchResult')
 const log=await page.evaluate(()=>app.c.match.actual.after)
 assert.equal(log.bouts,1)
 if(r.won){
  await press('f');await wait(923)
  assert.equal(await page.evaluate(()=>app.modal),'carve')
  await img('knife')
  await press('Escape')
  assert(await page.evaluate(()=>!app.p.notched&&!app.world.finds[9].cut.visible&&app.modal==='matchResult'))
  await click('carve');await wait(631)
  await press('f');await wait(603);await img('cutting')
  await page.waitForFunction(()=>app.loupe.engraving.done)
  await wait(2992);await img('even')
  assert(await page.evaluate(()=>app.c.match.actual.notched&&app.vault.read(app.slot).notched&&app.world.finds[9].cut.visible))
  await press('f')
 }
 await click('home:book')
 await img('book')
 await press('Escape')
 const after=await page.evaluate(()=>app.vault.read(app.slot))
 for(const k of ['deaths','hp','mp','focus','kills','skill','cons','ore','bests','main','peak'])assert.deepEqual(after[k],v[k],k)
 assert.equal(after.bag.filter(o=>o.relic===7&&o.pin).length,+r.won)
 assert.equal(after.gold-v.gold,r.won?(grade?727:375):0)
 assert.deepEqual(errors,[])
 await page.reload();await page.waitForFunction(()=>window.ready)
 await click('start')
 assert.equal(await page.evaluate(()=>app.p.after.bouts),1)
 assert.equal(await page.evaluate(()=>!!app.p.notched&&app.world.finds[9].cut.visible),!!r.won)
 if(process.env.NEED_WIN)assert(r.won)
 console.log('PASS real sparring at windmill',log,'return, pinned reward or safe defeat, and reload')
}catch(e){console.log(e);await img('failed');process.exitCode=1}finally{await browser.close()}
