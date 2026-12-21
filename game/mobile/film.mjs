import assert from 'node:assert/strict'
import fs from 'node:fs'
import {lab} from './lab.mjs'
import {listen,capture} from './take.mjs'
const {p,cdp,dir,touch,point,begin,delay,shot,tap,btn,log,state,errors,controls,fail,close}=await lab({w:864,h:400})
let captureStream,done=false
const marks=[]
const mark=async k=>{const now=await p.evaluate(()=>(performance.timeOrigin+performance.now())/1000);marks.push([k,now]);log(k,now)}
const down=(...a)=>touch('Start',...a),move=(...a)=>touch('Move',...a),lift=(...a)=>touch('End',...a)
const endFilm=async()=>{
 if(!captureStream)return
 const clock=await p.evaluate(()=>window.audioRecord?.finish())
 await captureStream.finish()
 fs.writeFileSync(dir+'clock.json',JSON.stringify(clock))
 fs.writeFileSync(dir+'cuts.json',JSON.stringify(marks))
 captureStream=null
}
try{
 await listen(p,dir)
 await begin()
 await p.evaluate(()=>{
  // Touch indicators exist only in this recording and never affect hit-testing.
  const dots=new Map()
  const follow=e=>{const circle=dots.get(e.pointerId);if(circle)circle.style.transform='translate3d('+(e.clientX-14)+'px,'+(e.clientY-14)+'px,0)'}
  document.addEventListener('pointerdown',e=>{
   if(e.pointerType!=='touch')return
   const circle=document.createElement('span')
   circle.setAttribute('aria-hidden','true')
   circle.style.cssText='position:fixed;top:0;left:0;z-index:99999;pointer-events:none;width:28px;height:28px;border:1.4px solid #fffbd4de;box-shadow:0 0 8px #ffa23777,inset 0 0 4px #fff8d490;border-radius:50%;background:#fffede22'
   dots.set(e.pointerId,circle);document.body.append(circle);follow(e)
  },true)
  document.addEventListener('pointermove',follow,true)
  for(const type of ['pointerup','pointercancel'])document.addEventListener(type,e=>{
   const circle=dots.get(e.pointerId)
   if(!circle)return
   dots.delete(e.pointerId)
   circle.animate([{opacity:1,scale:1},{opacity:0,scale:1.27}],{duration:220,fill:'forwards'})
   setTimeout(()=>circle.remove(),238)
  },true)
 })
 captureStream=await capture(cdp,dir,1728,800)
 await delay(332)
 await mark('登录')
 await tap('playTheme',1884)
 await mark('选择角色')
 await tap('login',1998)
 await tap('slot:0',1470)
 await tap('try:0',1240)
 await mark('赛丽亚的房间')
 await tap('arrival',1910)
 await tap('press:talk',2022)
 await tap('skip',1260)
 if(await btn('reply:0').isVisible())await tap('reply:0',534)
 else await tap('next',452)
 await mark('艾尔文防线')
 await tap('desk:leave',1996)
 const pad=await point(3,'.pad'),stick=await point(3,'.pad',.217,-.321)
 const hit=await point(7,btn('hit'))
 await down(pad);await move(stick);await delay(646)
 await down(stick,hit);await delay(343);await lift(stick);await delay(574);await lift()
 const finger=await point(8,'#world',.04,-.11)
 await down(finger)
 for(let i=1;i<=23;i++){await move({...finger,x:finger.x+i*8.5,y:finger.y-i*.24});await delay(19)}
 await lift();await delay(172)
 await tap('press:0',1148)
 await tap('press:pause',522)
 await tap('title',603)
 await mark('读取 3 级存档')
 const choose=p.waitForEvent('filechooser')
 await tap('import',50)
 const file=JSON.parse(fs.readFileSync('../proof/gran/route04/0-boss.json'))
 await (await choose).setFiles({name:'幽暗密林.json',mimeType:'application/json',buffer:Buffer.from(JSON.stringify({format:'WINDWARD',file}))})
 await btn('export:1').waitFor()
 await delay(1292)
 await mark('幽暗密林 · 牛头巨兽')
 await tap('slot:1',730)
 await btn('hit').waitFor()
 const keys=['hit','press:0','press:1','press:2','press:heal','press:mana','press:lock']
 const [atk,cut,step,slash,heal,mana,lock]=await Promise.all(keys.map((k,i)=>point(i+41,btn(k))))
 const press=async(t,d=65)=>{await down(t);await delay(d);await lift();await delay(42)}
 await press(lock)
 for(let j=0;j<26;j++){
  const boss=await p.locator('#boss-bar').isVisible()
  if(!boss)break
  if(j===4||j===10||j===16||j===22)await press(heal)
  if(j===7||j===15)await press(mana)
  const skill=j%4===0?slash:j%2?step:cut
  await press(skill)
  await delay(j%4===0?219:148)
  await down(atk);await delay(871)
  await lift();await delay(27)
  if(!(j%4))log('HP',await p.locator('#boss-bar section span').innerText({timeout:663}).catch(()=>''),await state())
 }
 await btn('prize:0').waitFor({timeout:5300})
 await mark('通关与翻牌')
 await delay(931)
 await tap('prize:0',2823)
 const title=await p.locator('#modal').innerText()
 log('result',title.slice(0,160),title.slice(-92))
 assert(title.includes('地下城通关'))
 await endFilm()
 assert.equal(errors.length,0)
 log('touch recording complete')
 done=true
}catch(e){await fail(e)}finally{if(!done)await endFilm().catch(()=>{});await close()}

