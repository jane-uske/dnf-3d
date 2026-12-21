import {openGame} from './test.mjs'
import {strict as assert} from 'node:assert'
const {page,errors,browser,shot}=await openGame({width:852,height:393,mobile:true,url:process.env.BUILD||'../play.html'})
const wait=n=>page.waitForTimeout(n)
const press=async (key,ms=75)=>{const op=({Shift:'press:dash',c:'press:jump',x:'hit',f:'press:talk',Escape:'press:pause'})[key]||'press:'+'zeqrt'.indexOf(key)
 await page.locator((key==='f'?'#touch ':'')+'[data-do="'+op+'"]').first().tap({timeout:2600});if(ms)await wait(ms)}
const click=async op=>{await page.locator('[data-do="'+op+'"]').first().tap({timeout:4500});await wait(193)}
const ready=(fn,timeout=2033)=>page.waitForFunction(fn,null,{timeout})
const keyStats=()=>page.evaluate(()=>{let p=app.p;return [p.k,p.lv,p.hp,p.mp,p.main,p.peak,p.gold,p.focus,app.a.x,app.a.z,p.skill.join(),p.cons.join()]})
let suffix=''
try{
 await page.waitForFunction(()=>window.ready,null,{timeout:30000})
 for(let k=0;k<5;k++){
  suffix=k+''
  const [z,e,q,r,t,talk]=['z','e','q','r','t','f']
  if(!k)await click('start')
  else{
   await press('Escape');await click('title');await click('slots');await click('slot:'+k)
  }
  await page.setViewportSize(k%2?{width:393,height:852}:{width:852,height:393})
  await wait(357)
  await click('class:'+k)
  await click('begin')
  const base=await keyStats()
  await press('Escape',300);await click('window:help');await shot('tgym-help'+k);await click('window:gym')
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
    const pad=await page.locator('#touch [data-do="hit"]').boundingBox()
    await page.mouse.move(pad.x+pad.width*.5,pad.y+pad.height*.5)
    await page.mouse.down();await wait(1057);await page.mouse.up()
   }
   else{
    await shot('tgym-'+k+'-ready')
    const pad=await page.locator('#touch .pad').boundingBox()
    await page.mouse.move(pad.x+pad.width*.5,pad.y+pad.height*.2);await page.mouse.down()
    await wait(42);await press('Shift',51);await press('x',109);await page.mouse.up()
    await press(z,396)
    await shot('tgym-'+k+'-6')
   }
   if(k<2||i===4)await shot('tgym-'+k+'-'+i)
   await ready(()=>app.c.match.pass>1.37)
   await press(talk,187)
  }
  await press(t,675)
  await press('Escape')
  await shot('tgym-'+k+'-book')
  await click('home')
  assert.deepEqual(await keyStats(),base)
  assert.equal(await page.evaluate(()=>app.c.match),null)
  assert.equal(await page.evaluate(()=>app.vault.read(app.slot).yard.marks),63)
  assert.equal(await page.evaluate(()=>app.vault.read(app.slot).yard.flight),true)
  assert.deepEqual(await page.evaluate(()=>app.vault.read(app.slot).skill),[1,0,0,0,0,0,0,0])
  console.log('PASS',k,await page.evaluate(()=>[app.p.name,app.p.yard,app.slot]))
 }
 assert.deepEqual(errors,[])
 console.log('PASS training with touch, five roles, 35 lessons')
}catch(err){
 console.error(err)
 await shot('tgym-fail'+suffix)
 console.log(await page.evaluate(()=>[app.page,app.modal,app.p?.name,app.c?.match?.id,app.c?.match?.hint,app.b?.combo]))
 process.exitCode=1
}finally{await browser.close()}


