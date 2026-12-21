import {lab} from './lab.mjs'
import assert from 'node:assert/strict'
const {p,cdp,begin,delay,tap,btn,shot,state,controls,log,errors,fail,close}=await lab()
const ui=async s=>{
 log(s,await p.locator('#modal').innerText().then(v=>v.slice(0,114)),(await controls()).split(',').slice(22))
 for(const [w,h] of [[844,390],[375,667],[568,320]]){
  await p.setViewportSize({width:w,height:h})
  await shot(s+'-'+w,251)
 }
 await p.setViewportSize({width:844,height:390});await delay(200)
}
try{
 await begin()
 await tap('login',580);await tap('slot:0',480);await tap('arrival',1430)
 await tap('press:talk',448)
 await ui('01-inn')
 for(let n=0;n<9;n++){
  if(await btn('next').isVisible())await tap('next',204)
  else if(await btn('reply:0').isVisible())await tap('reply:0',266)
  else break
 }
 log('accepted',await p.evaluate(()=>window.app?.p?.main),await controls())
 if(await btn('close').isVisible())await tap('close',310)
 await tap('desk:leave',1490)
 await tap('press:talk',517)
 await ui('02-outdoor')
 for(let n=0;n<8&&await btn('next').isVisible();n++)await tap('next',305)
 if(await btn('close').isVisible())await tap('close',342)
 await p.evaluate(()=>document.dispatchEvent(new Event('freeze')))
 await cdp.send('Page.setWebLifecycleState',{state:'frozen'});await delay(670)
 await cdp.send('Page.setWebLifecycleState',{state:'active'});await p.evaluate(()=>document.dispatchEvent(new Event('resume')));await delay(883)
 log('after app swap',await state())
 if(!await btn('title').isVisible())await tap('press:pause')
 await ui('03-pause')
 await tap('window:help')
 await ui('04-help')
 assert.equal(errors.length,0)
}catch(e){await fail(e)}finally{await close()}

