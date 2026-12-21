import {openGame} from './test.mjs'
import fs from 'node:fs'
import assert from 'node:assert/strict'
const mark=process.argv[2]||'glass'
const mobile=!!process.env.TOUCH
const {page,browser,errors,shot}=await openGame({width:mobile?844:1390,height:mobile?390:818,mobile,seed:1726})
const act=what=>page.locator('[data-do="'+what+'"]').first()[mobile?'tap':'click']({timeout:4500})
const press=k=>page.keyboard.press(k)
const wait=ms=>page.waitForTimeout(ms)
const state=()=>page.evaluate(()=>{
 const d=app.data,g=app.loupe
 return [app.modal,d.o?.type,d.o?.i,d.detail,!!d.inspect,!!g?.canvas,!!g?.drag,g?.touches?.size,g?.yawTo,g?.tiltTo,g?.spanTo,!!app.audio.closeup]
})
const paint=()=>page.evaluate(()=>app.loupe.canvas.toDataURL('image/png').slice(1050,4450))
try{
 await page.waitForFunction(()=>window.ready,null,{timeout:50000})
 const p=JSON.parse(fs.readFileSync('../testing/pilgrimage/save-12.json','utf8'))
 const start=async name=>{
  await page.evaluate(({p,name,mobile})=>{
   p.name=name
   app.settings.touch=mobile;app.settings.assist=false;app.apply()
   app.begin(p);app.warpTimer=0;app.close();app.c.b.units.length=0
  },{p,name,mobile})
  await press('p')
  await act('tab:4')
  await act('sketch:7')
  if(!mobile)await press('t')
  else await act('examine')
  assert.deepEqual((await state()).slice(0,6),['read','relic',7,0,true,true])
  await act('lookAt:1')
  await wait(803)
 }
 await start('留一盏灯')
 const ref=await paint()
 await shot(mark+'-first')
 const stamp=()=>page.evaluate(()=>{
  const canvas=app.loupe.material.uniforms.signet.value.image
  const t=canvas.getContext('2d').getImageData(1024,256,512,256).data
  let k=1
  for(const byte of t)k=((Math.imul(k,31)+byte)|0)
  return k
 })
 const first=await stamp()
 const canvas=page.locator('#inspect')
 let box=await canvas.boundingBox()
 const x=box.x+box.width*.43,y=box.y+box.height*.51,d=box.width*.144
 const before=await state()
 if(mobile){
  const ctl=await page.context().newCDPSession(page)
  const point=(x,y,id=1)=>({x,y,id,force:.61,radiusX:4,radiusY:4})
  const event=(type,...touchPoints)=>ctl.send('Input.dispatchTouchEvent',{type,touchPoints})
  await event('touchStart',point(x,y))
  for(let j=1;j<7;j++)await event('touchMove',point(x+d*j/6,y+d*j/9))
  await event('touchEnd')
  await wait(171)
  const i=await state()
  assert(Math.abs(i[8]-before[8])>.164&&Math.abs(i[9]-before[9])>.12,JSON.stringify(i))
  await event('touchStart',point(x-d*.429,y),point(x+d*.429,y,2))
  for(let j=1;j<7;j++){
   const dx=d*(.429+j*.116)
   await event('touchMove',point(x-dx,y),point(x+dx,y,2))
  }
  await event('touchEnd')
 }else{
  await page.mouse.move(x,y);await page.mouse.down()
  await page.mouse.move(x+2*d,y+d,{steps:9});await page.mouse.up()
  await page.mouse.wheel(0,-131)
 }
 await wait(392)
 const moved=await state()
 console.log('Rotated and zoomed',moved)
 assert(Math.abs(moved[8]-before[8])>.14&&Math.abs(moved[9]-before[9])>.14&&moved[10]<before[10]&&!moved[6]&&!moved[7])
 assert.notEqual(await paint(),ref)
 await act('studySize:0')
 assert.deepEqual((await state()).slice(8,11),before.slice(8,11))
 if(!mobile){
  await press('a');await press('s');await press('q')
  const k=await state()
  assert(k[8]>before[8]&&k[9]<before[9]&&k[10]>before[10])
  await press('r')
  assert.deepEqual((await state()).slice(8,11),before.slice(8,11))
 }
 await act('studySize:1');assert((await state())[10]<before[10])
 await act('studySize:-1');assert(Math.abs((await state())[10]-before[10])<.001)
 await act('fold:1');assert.deepEqual((await state()).slice(2,6),[8,0,true,true])
 await press('ArrowLeft');assert.deepEqual((await state()).slice(2,6),[7,0,true,true])
 const check=()=>page.evaluate(()=>{
  const b=q=>document.querySelector(q).getBoundingClientRect()
  const v=b('.study-frame'),note=b('.fieldnote p'),line=b('.rubbed'),last=b('.rubbed span'),p=b('.fieldnote')
  return [v.left,v.top,innerWidth-v.right,innerHeight-v.bottom,line.top-note.bottom,p.bottom-last.bottom].map(x=>Math.floor(x))
 })
 const layout=async()=>{
  const all=[]
  for(let i=0;i<12;i++){
   if(i===7)await page.evaluate(()=>window.breaths=[])
   for(let j=0;j<3;j++){
    await press(String(j+1))
    assert.deepEqual((await state()).slice(2,6),[(7+i)%12,j,true,true])
    const b=await check()
    if(Math.min(...b)<0)console.log('Exceeds frame',i,j,b)
    all.push(...b)
   }
   await press('ArrowRight')
  }
  console.log('36 views, minimum clear space',Math.min(...all))
  assert(Math.min(...all)>=0)
 }
 await layout()
 await press('Escape');assert.deepEqual((await state()).slice(4,8),[false,false,false,0])
 assert(!(await state())[11])
 await act('read')
 assert(await page.evaluate(()=>app.modal==='log'&&app.data.tab===4))
 await act('leaf:1');await act('sketch:0');await press('t')
 assert.deepEqual((await state()).slice(0,3),['read','note',0])
 assert(!(await state())[4])
 await act('read');await press('Escape')
 await start('夜航')
 assert.notEqual(first,await stamp())
 await shot(mark+'-second')
 await act('read')
 assert(await page.evaluate(()=>app.modal==='log'&&app.data.tab===4))
 await press('Escape')
 await start('留一盏灯')
 assert.equal(first,await stamp())
 if(mobile){
  await page.setViewportSize({width:390,height:844})
  await wait(589);await shot(mark+'-upright')
  assert(Math.min(...await check())>=0)
 }
 assert.deepEqual(errors,[])
 console.log('PASS',mobile?'touch':'mouse',mark)
}finally{await browser.close()}
