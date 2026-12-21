import {openGame} from './test.mjs'
import fs from 'node:fs'
import assert from 'node:assert/strict'
const root=process.argv[2]||'duo'
const {page,browser,errors,shot}=await openGame({width:1344,height:756})
const wait=n=>page.waitForTimeout(n),key=page.keyboard
const ready=()=>page.waitForFunction(()=>window.ready&&!!window.app)
const btn=action=>page.locator('[data-do="'+action+'"]').first()
const click=async (q,n=142)=>{await btn(q).click({timeout:3600});await wait(n)}
const press=async (k,n=129)=>{await key.press(k);await wait(n)}
const photo=async(k,n=194)=>{await wait(n);await shot(root+'-'+k)}
const file=n=>JSON.parse(fs.readFileSync('../testing/path'+n+'/complete.json')).file
try{
 await ready()
 await page.evaluate(([host,guest])=>{
  guest.name='唐霜';guest.weave=[3,3,2]
  app.vault.save(1,guest);app.settings.arcade=true;app.apply()
  app.begin(host,0)
 },[file(1),file(4)])
 await wait(750)
 await press('F2')
 await click('invite:5');await click('mateMode:1')
 await page.locator('#ally-name').fill('红豆')
 await photo('pick')
 await click('enlist',410)
 assert.equal(await page.evaluate(()=>app.b.party.p.name),'红豆')
 assert.equal(await page.evaluate(()=>app.b.party.p.k),3)
 assert.equal(await page.evaluate(()=>app.arcade),false)
 assert.equal(await page.evaluate(()=>app.vault.read(1).name),'唐霜')
 await page.reload();await ready()
 await click('start',651)
 assert.equal(await page.evaluate(()=>app.b.party.p.name),'红豆')
 assert.equal(await page.evaluate(()=>app.b.party.local),true)
 let begin=await page.evaluate(()=>[app.a.x,app.a.z,app.b.party.a.x,app.b.party.a.z])
 await key.down('ArrowLeft')
 await wait(691)
 await key.up('ArrowLeft')
 let end=await page.evaluate(()=>[app.a.x,app.a.z,app.b.party.a.x,app.b.party.a.z])
 assert(Math.hypot(begin[0]-end[0],begin[1]-end[1])<.3,'guest moved 1p')
 assert(Math.hypot(begin[2]-end[2],begin[3]-end[3])>2,'guest did not move')
 await photo('apart')
 await key.down('ArrowRight');await wait(537);await key.up('ArrowRight')
 await key.down('w');await wait(185);await key.up('w')
 await press('k',70)
 assert(await page.evaluate(()=>app.b.party.a.cd[0]>0&&app.a.cd[0]===0))
 await wait(471)
 await press('ShiftRight',110)
 assert(await page.evaluate(()=>app.b.party.a.dashCd>0&&app.a.dashCd===0))
 await wait(526)
 await press('/',163);assert(await page.evaluate(()=>app.b.party.a.air>0&&!app.a.air))
 await photo('jump',60);await wait(770)
 await press('Escape',215);await photo('pause')
 await click('window:party');await click('disband')
 assert.equal(await page.evaluate(()=>app.arcade),true)
 assert.equal(await page.evaluate(()=>app.b.party),null)
 console.log('PASS guest copy, custom name, independent movement, lift, dodge, jump, arcade restoration, persistence')
 for(let k of [3,1,0,2,4]){
  await page.evaluate(p=>{app.settings.arcade=false;app.apply();app.begin(p)},file(1))
  await wait(252)
  await press('F2',191);await click('invite:'+k);await click('mateMode:1')
  await click('mateJob:'+(k%2+1))
  await click('enlist',331)
  await page.evaluate(()=>{
   enter(app.c,6,0)
   const r=app.c.run,n=r.current.next[0]
   app.b.warp(n.x,n.z+4,Math.PI)
   app.lens.snap(0,5.7,.18)
  })
  await wait(921)
  await key.down('j');await key.down('x')
  await press('u',145);await press('z',153)
  await photo('chain'+k,158)
  await key.up('j');await key.up('x')
  const describe=()=>page.evaluate(()=>{
   const {a,queue,p}=app.b.party,m=a.act
   return {move:m?.i,now:m?.t,until:m?.cancel,hits:m?.next,chain:m?.hit,queued:queue.map(q=>q.id),hurt:a.hurt,dash:a.dash,mana:p.mp,ready:a.cd[5]}
  })
  const pre=await describe()
  await press(';',186)
  const mid=await describe()
  await photo('secret'+k,273)
  await wait(769)
  const out=await page.evaluate(()=>({tier:app.b.party.p.job,hero:app.b.total,secret:app.b.party.a.cd[5],spells:app.c.run.uses.size,hits:app.c.run.hits,hp:app.b.party.p.hp,party:app.b.party.p.k}))
  console.log('JOINT',k,out)
  if(!out.secret||process.env.TRACE)console.log('SECRET',JSON.stringify({pre,mid,after:await describe()}))
  assert(out.hits>0&&out.secret>0)
  await press('F2')
  assert(await btn('invite:0').isDisabled())
  await click('mateMode:0')
  await click('enlist',314)
  assert(!await page.evaluate(()=>app.b.party.local))
  await press('Escape');await click('save')
  assert(await page.evaluate(()=>app.vault.read(app.slot).journey?.id===6))
  await page.reload();await ready();await click('start',513)
  assert(await page.evaluate(i=>app.b.party.p.k===i&&!app.b.party.local&&app.c.run.id===6,k))
  await photo('resume'+k)
 }
 assert.deepEqual(errors,[])
 console.log('PASS dungeon co-operation, five guest careers, player 2 finisher, AI handoff, dungeon save and restore')
}finally{await browser.close()}
