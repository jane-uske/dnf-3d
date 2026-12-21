import {lab} from './lab.mjs'
import fs from 'node:fs'
import assert from 'node:assert/strict'
const {p,debug,delay,begin,controls,shot,tap,btn,state,log,point,touch,errors,fail,close}=await lab()
const nr=process.env.RAID||'0', file=JSON.parse(fs.readFileSync('../proof/gran/route04/'+nr+'-boss.json'))
try{
 await begin()
 await p.evaluate(()=>{
   window.tapped=[];
   for(let ev of ['pointerdown','pointerup','click'])document.addEventListener(ev,e=>window.tapped.push([e.type,e.target?.outerHTML?.slice(0,98),e.isTrusted,navigator.userActivation.isActive]),true)
   const click=HTMLInputElement.prototype.click
   HTMLInputElement.prototype.click=function(){window.tapped.push(['request',this.type,this.isConnected]);return click.apply(this,arguments)}
  })
 const upload=p.waitForEvent('filechooser')
 await tap('import',130);log('tapped',await p.evaluate(()=>window.tapped))
 await (await upload).setFiles({name:'boss.json',mimeType:'application/json',buffer:Buffer.from(JSON.stringify({format:'WINDWARD',file}))})
 await btn('slot:0').waitFor()
 assert(await btn('export:0').isVisible())
 await delay(660)
 await tap('slot:0',900)
 const status=async()=>p.evaluate(()=>{
  const bar=document.querySelector('#boss-bar')
  const hp=document.querySelector('.orb.hp .orb-n')
  const modal=document.getElementById('modal')
  return [(bar?.hidden?'done':bar?.querySelector('section span')?.textContent)||'',hp?.innerText,modal?.innerText?.slice(0,54),bar?.querySelector('section b')?.textContent]
 })
 log('boss',await status(),await state())
 await shot('01-encounter',100)
 const keys=['hit','press:0','press:1','press:2','press:heal','press:mana','press:lock']
 const [atk,cut,move,slash,heal,mana,lock]=await Promise.all(keys.map((k,i)=>point(i+11,btn(k))))
 const press=async(t,d=80)=>{await touch('Start',t);await delay(d);await touch('End');await delay(45)}
 await press(lock)
 let last=Date.now(),end
 for(let j=0;j<21;j++){
  let [health,hp,m]=await status()
  if(health==='done'||m){log('end',j,health,hp,m);end=true;break}
  log('turn',j,health,hp)
  if(j===3||j===8||j===13)await press(heal)
  if(j===5||j===12)await press(mana)
  const chosen=j%4===0?slash:j%2?move:cut
  await press(chosen)
  await delay(j%4===0?239:157)
  await touch('Start',atk)
  if([0,2,5].includes(j))await shot('02-fight-'+j,156)
  await delay(828)
  await touch('End')
  await delay(35)
  if(Date.now()-last>42000)break
 }
 await delay(1640)
 log('result',await status(),await state(),await controls())
 await shot('03-complete')
 log('hud',await p.locator('body').innerText().then(t=>t.slice(-354)))
 assert.equal(errors.length,0)
 assert(await p.evaluate(()=>window.tunes.some(q=>q[0]==='playing'&&q[1].startsWith('score20-')))||nr!=='0')
 assert(end,'boss fight incomplete')
 await btn('prize:0').waitFor()
 await tap('prize:0',2214)
 await shot('04-reward')
 log('reward',await controls(),(await p.locator('#modal').innerText()).slice(-175))
 await p.reload({waitUntil:'load',timeout:40000})
 await p.waitForFunction(()=>window.ready,null,{timeout:95000})
 await delay(660)
 await tap('login',795)
 await shot('05-restored')
 const current=await p.locator('[data-seat="0"]').innerText()
 log('restored',current)
 assert(current.includes(file.name))
 assert.equal(errors.length,0)
} catch(e){await fail(e)} finally{await close()}

