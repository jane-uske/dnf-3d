// Browser-level creation, jump-cancel and airborne chain test for all
// five roles. The shipping game is offline and has no testing hooks.
import assert from 'node:assert/strict'
import {chromium} from 'playwright-core'
import {pathToFileURL} from 'node:url'
const file=process.argv[2]||'../../outputs/归风战记.html'
const name=process.argv[3]||'keys'
const width=Number(process.env.W)||1520,height=Number(process.env.H)||866
const browser=await chromium.launch({executablePath:process.env.CHROME_PATH||'C:/Program Files/Google/Chrome/Application/chrome.exe',headless:true,args:['--enable-webgl','--enable-unsafe-swiftshader']})
const context=await browser.newContext({offline:true,viewport:{width,height}})
let attempts=0
await context.exposeBinding('reportLockAttempt',()=>{attempts++})
await context.addInitScript(()=>{
 Object.defineProperty(Element.prototype,'requestPointerLock',{configurable:true,value:function(){
  window.reportLockAttempt()
  return Promise.reject(Error('unexpected cursor capture'))
 }})
})
const page=await context.newPage()
const errors=[]
const wait=t=>page.waitForTimeout(t)
const press=async k=>{await page.keyboard.press(k);await wait(207)}
const find=k=>page.locator('[data-do="'+k+'"]').first()
const click=async k=>{await find(k).click({timeout:3820});await wait(352)}
const state=()=>page.evaluate(()=>[!!document.pointerLockElement,document.body.classList.contains('relative-mouse'),!!document.querySelector('#modal .scrim'),document.querySelector('#notice')?.innerText])
const check=async (name,on)=>{
 const [native,soft,panel,text]=await state()
 console.log(name,native?'relative':soft?'window':'cursor',panel?'UI':'world',text?.slice(0,19)||'')
 assert.equal(native||soft,on,name)
 assert.equal(native,false,name)
 assert.equal(attempts,0,'unexpected cursor capture at '+name)
}
const snap=label=>page.screenshot({path:'../shots/'+name+'-'+label+'.png'})
page.on('request',q=>{if(/^https?:/.test(q.url()))errors.push(q.url())})
page.on('pageerror',q=>{console.error(q);errors.push(q.message)})
try{
 await page.goto(pathToFileURL(file).href)
 await page.waitForFunction(()=>window.ready,null,{timeout:41000})
 assert(!await page.evaluate(()=>window.app))
 await check('title',false)
 for(let k=0;k<5;k++){
  if(k===0)await click('start')
  else{
   await click('slots')
   await page.locator('[data-do="slot:'+k+'"]').last().click()
   await wait(411)
  }
  await click('class:'+k)
  await click('begin')
  await check('rear '+k,true)
  await press('h')
  await click('window:gym')
  const lesson=process.env.LESSON||'7'
  await click('drill:'+lesson)
  await check('dojo '+k,true)
  await wait(378)
  for(let i=0;i<2;i++){
   const useMouse=(k+i)%2===0
   if(i){await press('Escape');await click('drill:'+lesson);await wait(406)}
   await page.keyboard.press('z')
   await wait(211)
   await page.keyboard.press('c')
   await wait(48)
   if(useMouse)await page.mouse.down()
   else await page.keyboard.down('x')
   const note=page.locator('#buffs').filter({hasText:'落式'})
   await note.waitFor({state:'visible',timeout:3800})
   const move=await note.innerText()
   await wait(120)
   if(useMouse)await page.mouse.up()
   else await page.keyboard.up('x')
   if(!i)await snap('air-'+k)
   await wait(485)
   await check(k+' '+(useMouse?'LMB':'X')+' '+move.replace(/[\r\n]/g,' ').slice(-19),true)
   if(lesson==='7')assert.match(await page.locator('#track-text').innerText(),/修习完成/)
  }
  await press('Escape')
  await click('home')
  await press('Escape')
  await click('title')
  await check('title again',false)
 }
 assert.deepEqual(errors,[])
 assert.equal(attempts,0)
 console.log('PASS all 5 characters, 10 airborne finishers from fresh saves with left mouse and X, no network or native mouse capture',browser.version())
}finally{await browser.close()}
