import {openGame} from './test.mjs'
import assert from 'node:assert/strict'
import fs from 'node:fs'
import {enemies} from './src/roster.js'
import {habitat} from './src/bestiary.js'
const tag=process.argv[2]||'catalogUI',mobile=!!process.env.MOBILE,vertical=!!process.env.PORTRAIT
const width=Number(process.env.W)||(vertical?393:mobile?850:1560),height=Number(process.env.H)||(vertical?850:mobile?393:900)
const {page,browser,errors,shot}=await openGame({width,height,mobile,url:process.env.BUILD||'../play.html'})
const wait=t=>page.waitForTimeout(t)
const act=op=>page.locator('[data-do="'+op+'"]').first()
const click=async op=>{const el=act(op);if(mobile)await el.tap({timeout:4012});else await el.click({timeout:4012});await wait(184)}
const key=async k=>{await page.keyboard.press(k);await wait(164)}
const cadre=async name=>{await wait(164);await shot(tag+'-'+name)}
const stats=async()=>{
 const q=await page.evaluate(()=>{
  const r=document.querySelector('.field-frame')?.getBoundingClientRect()
  if(!r)return {page:app.page,modal:app.modal,d:app.data.tab}
  const loc=e=>{const z=e.getBoundingClientRect();return [z.x,z.y,z.right,z.bottom].map(Math.round)}
  const contents=[...app.box.querySelectorAll('.record-display *:not(em),.record-note,.hunt-path,button')].filter(e=>e.offsetWidth>0).map(loc)
  return {info:[app.data.record,app.data.study??0,app.data.slow,app.data.closeView,app.data.angle],frame:[r.left,r.top,r.right,r.bottom].map(Math.round),over:contents.filter(([x,y,a,b])=>x<r.left-4||y<r.top-3||a>r.right+3||b>r.bottom+3),time:app.lesson?.time,canvas:!!app.lesson?.canvas}
 })
 if(!q.frame)throw new Error('no panel '+JSON.stringify(q))
 assert.equal(q.over.length,0,JSON.stringify(q))
 const [x,y,r,b]=q.frame
 assert.ok(x>=0&&y>=0&&r<=width&&b<=height,JSON.stringify(q))
 return q
}
async function drag(){
 const v=await page.locator('#lesson').boundingBox()
 const x=v.x+v.width*.27,y=v.y+v.height*.517,dx=v.width*.384
 if(!mobile){
  await page.mouse.move(x,y)
  await page.mouse.down()
  await page.mouse.move(x+dx,y,{steps:9})
  await page.mouse.up()
 }else{
  const session=await page.context().newCDPSession(page)
  const fire=(type,x0)=>session.send('Input.dispatchTouchEvent',{type,touchPoints:type==='touchEnd'?[]:[{x:x0,y,id:1}]})
  await fire('touchStart',x)
  for(let i=0;i<9;i++)await fire('touchMove',x+dx*(i+1)/9)
  await fire('touchEnd',x+dx)
  await session.detach()
 }
 await wait(211)
}
const snapshot=()=>page.evaluate(()=>JSON.stringify([app.p,app.b.time,app.b.units.map(u=>[u.x,u.y,u.z,u.hp]),app.a.x,app.a.z,app.lens.yaw]))
try{
 await page.waitForFunction(()=>window.ready)
 await click('start');await click('begin');await wait(812)
 await click('press:log');await click('tab:5');await click('record:17')
 assert.equal(await page.locator('.specimen.missing').count(),18)
 assert.equal((await stats()).canvas,false)
 assert(!await page.locator('.field-frame').innerText().then(s=>s.includes(enemies[17].name)))
 console.log('empty',await stats())
 await cadre('unseen')
 await click('hunt:17')
 let dest=await page.evaluate(()=>app.c.auto)
 assert.equal(dest?.name,habitat(17).name)
 const existing=JSON.parse(fs.readFileSync('../testing/path9/complete.json')).file
 await page.evaluate(async p=>app.begin(await app.vault.import(new File([JSON.stringify({format:'WINDWARD',file:p})],'current.json'))),existing)
 await wait(574)
 if(mobile)await click('press:log')
 else await key('p')
 await click('tab:5')
 const before=await snapshot()
 await click('record:0')
 assert.equal(await page.locator('.specimen.missing').count(),0)
 await click('closer')
 await cadre('face')
 const a=await stats()
 await drag()
 const b=await stats()
 assert.ok(b.info[4]>a.info[4]+1.7,'drag '+JSON.stringify([a,b]))
 await click('rotate');await click('closer')
 await click('record:1')
 await click('study:1');await click('pace');await click('repeat')
 await wait(338)
 assert.equal((await stats()).info[2],true)
 await cadre('throw')
 await click('record:14')
 if(!mobile){
  await key('ArrowLeft');await key('ArrowUp')
  assert.equal((await stats()).info[0],7)
  await key('ArrowRight');await key('ArrowDown')
  assert.equal((await stats()).info[0],14)
  await key('f');await key('Enter')
 }else await click('study:2')
 const k=await stats()
 assert.equal(k.info[1],2)
 await wait(1281)
 await cadre('signature')
 assert((await stats()).time>k.time+.34)
 assert.equal(before,await snapshot())
 await click('tab:0')
 assert.equal(await page.evaluate(()=>!!app.lesson?.canvas),false)
 await click('tab:5')
 await click('record:1');await click('hunt:1')
 const loc=await page.evaluate(()=>app.c.auto)
 assert.deepEqual([loc.x,loc.z],[habitat(1).x,habitat(1).z])
 await key('Escape')
 const download=page.waitForEvent('download')
 await click('export')
 const file=JSON.parse(fs.readFileSync(await (await download).path())).file
 assert.deepEqual(file.codex,await page.evaluate(()=>app.p.codex))
 assert.deepEqual(file.kills,existing.kills)
 assert.deepEqual(errors,[])
 console.log('PASS pointer'+(mobile?' touch':' mouse')+', keyboard, locked and unlocked, navigation, export',width,height,k)
}catch(e){await cadre('error');throw e}finally{await browser.close()}

