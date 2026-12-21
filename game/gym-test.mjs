import {openGame} from './test.mjs'
import {strict as assert} from 'node:assert'
const {page,errors,browser,shot}=await openGame({width:1320,height:742,url:process.env.BUILD||'../play.html'})
const wait=n=>page.waitForTimeout(n)
const press=async (key,ms=75)=>{await page.keyboard.press(key);if(ms)await wait(ms)}
const click=async op=>{await page.locator('[data-do="'+op+'"]').first().click({timeout:4500});await wait(193)}
const ready=(fn,timeout=2033)=>page.waitForFunction(fn,null,{timeout})
const keyStats=()=>page.evaluate(()=>{let p=app.p;return [p.k,p.lv,p.hp,p.mp,p.main,p.peak,p.gold,p.focus,app.a.x,app.a.z,p.skill.join(),p.cons.join()]})
let suffix=''
try{
 await page.waitForFunction(()=>window.ready,null,{timeout:30000})
 for(let k=0;k<5;k++){
  suffix=k+''
  const [z,e,q,r,t,talk,help]=k%2?['a','s','d','f','g','Enter','/']:['z','e','q','r','t','f','h']
  if(!k)await click('start')
  else{
   await press('Escape');await click('title');await click('slots');await click('slot:'+k)
  }
  await page.evaluate(v=>{app.settings.arcade=v;app.apply()},!!(k%2))
  await click('class:'+k)
  await click('begin')
  const base=await keyStats()
  await press(help);await click('window:gym')
  await click('drill:0')
  for(let i of [0,1,2,3,4,6,7]){
   assert.equal(await page.evaluate(()=>app.c.match?.id),i)
   await wait(197)
   if(!i){await press(z,248);await press(e,168)}
   else if(i===1){await press(q,769);await press(z,332)}
   else if(i===2){await press(r,593);await press('x',268)}
   else if(i===3){
    await ready(()=>app.c.match.beat?.time>1.138&&!app.c.match.beat?.fire,5100)
    await press('Shift',275)
   }else if(i===4){await press(q,907);await press(z,457);await press(e,411)}
   else if(i===7){
    await press(z,192);await press('c',66)
    await page.keyboard.down('x');await wait(1057);await page.keyboard.up('x')
   }
   else{
    await shot('gym-'+k+'-ready')
    await page.keyboard.down('ArrowUp');await press('Shift',56);await press('x',86);await page.keyboard.up('ArrowUp')
    await press(z,381)
    await shot('gym-'+k+'-6')
   }
   if(k===1||i===4)await shot('gym-'+k+'-'+i)
   await ready(()=>app.c.match.pass>1.37)
   await press(talk,187)
  }
  await press(t,675)
  await press('Escape')
  await shot('gym-'+k+'-book')
  await click('home')
  assert.deepEqual(await keyStats(),base)
  assert.equal(await page.evaluate(()=>app.c.match),null)
  assert.equal(await page.evaluate(()=>app.vault.read(app.slot).yard.marks),63)
  assert.equal(await page.evaluate(()=>app.vault.read(app.slot).yard.flight),true)
  assert.deepEqual(await page.evaluate(()=>app.vault.read(app.slot).skill),[1,0,0,0,0,0,0,0])
  console.log('PASS',k,await page.evaluate(()=>[app.p.name,app.p.yard,app.slot]))
 }
 await page.evaluate(()=>{app.b.warp(3.38,135.13,0);app.lens.snap(Math.PI,5,.1)})
 await wait(500);await press('Enter')
 assert.equal(await page.evaluate(()=>app.modal),'gym')
 await click('drill:5');await press('z',591)
 await page.reload();await page.waitForFunction(()=>window.ready)
 await click('start')
 const result=await page.evaluate(()=>[app.p.yard.marks,app.p.skill.join(),app.c.match?.id??null])
 assert.deepEqual(result,[63,'1,0,0,0,0,0,0,0',null])
 assert.deepEqual(errors,[])
 console.log('PASS F at board, reload during practice, five roles, 35 lessons, six hotkeys')
}catch(err){
 console.error(err)
 await shot('gym-fail'+suffix)
 console.log(await page.evaluate(()=>[app.page,app.modal,app.p?.name,app.c?.match?.id,app.c?.match?.hint,app.b?.combo]))
 process.exitCode=1
}finally{await browser.close()}
