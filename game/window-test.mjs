// Entirely in memory. These events have no connection to the host desktop.
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {Input,Lens} from './src/lens.js'
import {MouseLook} from './src/mouselook.js'
import {Vault} from './src/vault.js'
const doEvent=(target,name,fields={})=>target.dispatchEvent(Object.assign(new Event(name,{cancelable:true}),fields))
const paths=[15,18,17,14,13,16,8,12,19,20]
const all=new Set()
for(const path of paths){
 const json=readFileSync('../testing/path'+path+'/complete.json')
 const store=new Map(),storage={
  getItem:k=>store.get(k)??null,setItem:(k,v)=>store.set(k,v),removeItem:k=>store.delete(k)}
 const v=new Vault(storage),character=await v.import(new Blob([json]))
 assert.equal(character.lv,18)
 assert.ok(character.job)
 const slot=character.k
 v.save(slot,character)
 for(const m of [false,true]){
  v.settings.mouseLook=m
  v.options()
  const reload=new Vault(storage),back=reload.read(slot)
  assert.equal(reload.settings.mouseLook,m)
  assert.equal(back.lv,18)
  for(const n of ['name','k','job','main','kills','deaths','played','lv','hp','mp'])assert.equal(back[n],character[n])
  all.add(back.k+'-'+back.job)
 }
}
assert.equal(all.size,10)
console.log('PASS 10 complete careers imported and restored in memory with direct and drag settings')
let requests=0,time=0,scans=0
Object.defineProperty(globalThis,'performance',{configurable:true,value:{now:()=>time}})
for(const [width,height] of [[400,720],[768,432],[1024,600],[1280,720],[1366,768],[1600,900],[1920,1080],[2560,1440],[3840,2160]]){
 const canvas=new EventTarget(),root=new EventTarget(),doc=new EventTarget()
 let focus=true,play=false,enabled=true,turns=[]
 canvas.requestPointerLock=()=>{requests++}
 doc.exitPointerLock=()=>{requests++}
 doc.hasFocus=()=>focus
 doc.hidden=false
 const classes=new Set()
 doc.body={classList:{add:k=>classes.add(k),remove:k=>classes.delete(k)}}
 Object.assign(globalThis,{window:root,document:doc,innerWidth:width,innerHeight:height})
 const lens={orbit:(x,y)=>turns.push([x,y])},held=new Set()
 const look=new MouseLook(canvas,lens,()=>play,held)
 const move=(x,y,buttons=0)=>doEvent(canvas,'pointermove',{pointerType:'mouse',buttons,clientX:x,clientY:y})
 const advance=(ms=16)=>{time+=ms;look.tick(.016)}
 look.allowed=()=>enabled
 look.auto=true
 advance()
 assert(!look.active)
 for(let i=0;i<100;i++){
  play=true
  look.resume();await Promise.resolve()
  assert(look.active&&classes.has('relative-mouse'))
  turns=[]
  move(width*.53,height*.57)
  move(0,0);advance(470)
  move(width*.53,height*.57)
  assert.deepEqual(turns,[])
  move(width*.54,height*.58)
  assert.equal(turns.length,1)
  for(const side of [-1,1]){
   doEvent(canvas,'pointerenter')
   move(width*.5,height*.5)
   move(width*(side>0?.85:.15),height*.5)
   move(side>0?width-3:3,height*.5)
   const at=turns.length
   advance(96)
   assert.equal(turns.length,at)
   advance(400)
   assert.equal(Math.sign(turns.at(-1)[0]),side)
   doEvent(canvas,'pointerleave')
   advance(400)
   assert.equal(turns.length,at+1)
  }
  held.add('Mouse')
  doEvent(root,'keydown',{code:'AltLeft'})
  advance()
  assert(!look.active&&!held.has('Mouse')&&!classes.size)
  doEvent(root,'keyup',{code:'AltLeft'})
  advance()
  assert(look.active)
  lens.side=true;advance();assert(!look.active)
  lens.side=false;advance();assert(look.active)
  enabled=false;advance();assert(!look.active)
  enabled=true;advance();assert(look.active)
  focus=false;doEvent(root,'blur');advance();assert(!look.active)
  focus=true;advance();assert(look.active)
  doc.hidden=true;doEvent(doc,'visibilitychange');advance();assert(!look.active)
  doc.hidden=false;advance();assert(look.active)
  doEvent(root,'pagehide');assert(!look.active)
  play=false;advance();assert(!look.active&&!classes.size)
  scans++
 }
}
assert.equal(requests,0)
console.log('PASS',scans,'synthetic window cycles, 9 sizes, corner, continuous edge turn, leave, Alt, menus, blur, hidden, pagehide. Native requests',requests)
let sequences=0
for(const [width,height] of [[426,752],[1366,768],[1440,810],[1920,1080],[3440,1440]]){
 const canvas=new EventTarget(),root=new EventTarget(),doc=new EventTarget()
 const start=()=>true, noop=()=>{}
 doc.hasFocus=start
 doc.body={classList:{add:noop,remove:noop}}
 canvas.setPointerCapture=noop
 root.matches=()=>false
 Object.assign(globalThis,{window:root,document:doc,innerWidth:width,innerHeight:height})
 const camera=new Lens({}),commands=[]
 const input=new Input(camera,canvas,cmd=>commands.push(cmd),start,noop,noop)
 const evt=(name,x,y,buttons=0,button=0)=>doEvent(canvas,name,{clientX:x,clientY:y,buttons,button,pointerId:7,pointerType:'mouse'})
 const key=(name,code)=>doEvent(root,name,{code})
 for(const direct of [true,false]){
  input.clear()
  input.mouse.auto=direct
  input.mouse.tick(.016)
  assert.equal(input.mouse.active,direct)
  for(const [cx,cy] of [[0,0],[width-1,0],[width-1,height-1],[0,height-1]]){
   for(const frac of [.1,.247,.337,.496,.611,.791,.953]){
    const x=frac*width,y=(frac*.596+.158)*height
    const btn=direct?0:2
    const prev=[camera.yaw,camera.pitch]
    evt('pointerenter',x,y)
    if(!direct)evt('pointerdown',x,y,2,2)
    evt('pointermove',x,y,btn)
    evt('pointermove',cx,cy,btn)
    input.mouse.tick(.073)
    evt('pointermove',x,y,btn)
    assert.deepEqual([camera.yaw,camera.pitch],prev,'corner return should never rotate the view')
    const dx=x>width/2?-11:11
    evt('pointermove',x+dx,y,btn)
    assert(Math.abs(prev[0]-camera.yaw-dx*.00531*(direct?.729:1))<1e-6)
    if(!direct)doEvent(root,'pointerup',{pointerType:'mouse',button:2,buttons:0,pointerId:7})
    assert(!camera.drag)
    sequences++
   }
  }
  evt('pointerdown',411,277,1)
  assert(input.read().hold&&commands.at(-1)===-1)
  evt('pointerleave',-1,277,1)
  assert(!input.read().hold)
  evt('pointerenter',411,277)
  evt('pointerdown',411,277,1)
  evt('pointercancel',411,277,0,-1)
  assert(!input.read().hold)
  evt('pointerdown',411,277,1)
  doEvent(root,'blur')
  assert(!input.read().hold&&!input.mouse.active)
  input.mouse.tick(.016)
  key('keydown','KeyW')
  const ctl=input.read(.016)
  assert(ctl.move&&Math.cos(ctl.dir-camera.yaw+Math.PI)>.999)
  key('keyup','KeyW')
  key('keydown','KeyX')
  assert(input.read().hold)
  evt('pointerleave',-1,277,0)
  assert(input.read().hold,'a mouse exit must not cancel the X key')
  key('keyup','KeyX')
  assert(!input.read().hold&&!input.read().move)
  const d=camera.zoom
  doEvent(canvas,'wheel',{deltaY:-1})
  assert(camera.zoom<d)
  evt('pointerdown',44,77,4,1)
  assert.equal(commands.at(-1),'lock')
  key('keydown','Home')
  assert.equal(commands.at(-1),'behind')
  key('keyup','Home')
  key('keydown','F4')
  assert.equal(commands.at(-1),'mouse')
  key('keyup','F4')
  key('keydown','KeyV')
  assert.equal(commands.at(-1),'side')
  key('keyup','KeyV')
  key('keydown','Escape')
  assert.equal(commands.at(-1),'pause')
  key('keyup','Escape')
 }
}
console.log('PASS',sequences,'full Input + Lens corner sequences, both modes, cancel/leave, held buttons, movement, wheel, middle, Home/F4/V/Esc')
// A mock browser can hold clientX/Y constant while relative motion continues.
{
 const canvas=new EventTarget(),root=new EventTarget(),doc=new EventTarget(),noop=()=>{}
 Object.assign(globalThis,{window:root,document:doc,innerWidth:1440,innerHeight:840})
 root.matches=()=>false
 doc.hasFocus=()=>true;doc.hidden=false
 doc.body={classList:{add:noop,remove:noop}}
 let live=true,lockedCalls=0,exitCalls=0,pauses=0
 const messages=[],attacks=[],camera=new Lens({})
 const fire=(t,n,data={})=>doEvent(t,n,data)
 canvas.setPointerCapture=noop
 canvas.requestPointerLock=()=>{lockedCalls++}
 const lock=v=>{doc.pointerLockElement=v;fire(doc,'pointerlockchange')}
 doc.exitPointerLock=()=>{exitCalls++;lock(null)}
 const key=code=>{fire(root,'keydown',{code});fire(root,'keyup',{code})}
 const m=(t,button,buttons,x=701)=>fire(canvas,t,{clientX:x,clientY:385,pointerId:7,button,buttons,pointerType:'mouse'})
 const client={page:'play',c:{b:{cancel:noop,press:a=>attacks.push(a)}},get b(){return this.c.b},lens:camera,settings:{},hideTip:noop,notify:t=>messages.push(t),vault:{options:noop}}
 const send=(code,k)=>{
  if(code==='pause'){pauses++;input.clear();live=false;return}
  if(globalThis.Client)return globalThis.Client.prototype.command.call(client,code,k)
  if(code==='capture')input.mouse.toggleLock()
  if(typeof code==='number')attacks.push(code)
 }
 client.command=send
 const input=client.input=new Input(camera,canvas,send,()=>live,noop,noop)
 const mouse=input.mouse
 mouse.auto=true;mouse.notify=client.notify;mouse.onUnlock=()=>send('pause')
 mouse.tick(.016)
 assert.equal(lockedCalls,0)
 const panel={dataset:{},firstElementChild:{},lastElementChild:{}}
 const state=(expected,visible=true)=>{
  mouse.showStatus(panel,visible)
  assert.equal(panel.dataset.state,expected)
  assert.equal(panel.hidden,!visible)
  if(!visible)return
  assert.equal(panel.firstElementChild.disabled,['locked','pending','exiting'].includes(expected))
  assert.equal(panel.lastElementChild.hidden,expected!=='denied')
 }
 const click=()=>globalThis.Client?globalThis.Client.prototype.click.call(client,'press:capture',{}):send('capture')
 state('hidden',false);state('window')
 click();assert.equal(lockedCalls,1);state('pending')
 assert.equal(attacks.length,0)
 lock(canvas);assert(mouse.locked);state('locked')
 assert.match(panel.firstElementChild.textContent,/已锁定/)
 for(const route of ['inn','hall','practice']){
  input.held.add('Mouse')
  if(globalThis.Client){
   globalThis.HTMLElement=class{}
   globalThis.Client.prototype.restoreInput.call(client,true)
  }else input.clear(true)
  await Promise.resolve()
  assert(!input.read().hold,route);state('locked')
  assert.equal(lockedCalls,1);assert.equal(exitCalls,0)
 }
 const start=camera.yaw
 for(let i=0;i<720;i++){
  m('pointermove',-1,0,0)
  fire(doc,'mousemove',{movementX:10,movementY:0,clientX:0,clientY:0})
  mouse.tick(.016)
 }
 assert(Math.abs(camera.yaw-start+7200*.729*.00531)<1e-7,'exactly one relative motion path')
 const angle=camera.yaw
 fire(doc,'mousemove',{movementX:1500,movementY:900})
 assert.equal(camera.yaw,angle)
 fire(root,'keydown',{code:'KeyW'})
 key('KeyQ')
 m('pointerdown',0,1);m('mousedown',0,1)
 m('mousedown',2,3);fire(root,'mouseup',{button:2})
 assert(input.read().hold&&input.read().move)
 key('KeyE')
 assert.deepEqual(attacks,[2,-1,0,1])
 fire(root,'mouseup',{button:0});assert(!input.read().hold)
 fire(root,'keyup',{code:'KeyW'})
 lock(null);assert.equal(pauses,1);assert(!mouse.active)
 live=true;mouse.resume();await Promise.resolve()
 assert.equal(lockedCalls,1);assert.equal(exitCalls,0)
 for(const evt of ['blur','pagehide','Alt','menu','hidden','F3','side']){
  key('F3');lock(canvas);assert(mouse.locked)
  const old=lockedCalls
  if(evt==='menu'){live=false;input.clear();live=true}
  else if(evt==='hidden'){doc.hidden=true;fire(doc,'visibilitychange');doc.hidden=false}
  else if(evt==='side'){camera.side=true;mouse.tick(.016);camera.side=false}
  else if(evt==='Alt')key('AltLeft')
  else if(evt==='F3')key('F3')
  else fire(root,evt)
  mouse.resume();await Promise.resolve();mouse.tick(.016)
  assert(!mouse.locked&&!doc.pointerLockElement)
  assert.equal(lockedCalls,old)
  assert.equal(pauses,1)
 }
 assert.equal(exitCalls,7)
 key('F3');input.clear();lock(canvas)
 assert.equal(exitCalls,8);assert(!mouse.locked)
 mouse.tick(.016)
 state('window')
 click();state('pending')
 time+=4100;mouse.tick(.016);state('denied')
 lock(canvas);state('denied');assert.equal(exitCalls,9)
 click();state('pending');fire(doc,'pointerlockerror');state('denied')
 const attempts=lockedCalls
 m('pointermove',-1,0);mouse.tick(.016);assert.equal(lockedCalls,attempts)
 canvas.requestPointerLock=()=>Promise.reject(new Error('denied'))
 key('F3');await Promise.resolve();assert(!mouse.pending&&mouse.active&&!mouse.locked)
 state('denied');assert.match(messages.at(-1),/F4/)
 canvas.requestPointerLock=null
 key('F3');assert(!mouse.pending&&!mouse.locked)
 state('denied')
 if(globalThis.Client)globalThis.Client.prototype.click.call(client,'press:mouse',{})
 else{mouse.auto=false;mouse.leave()}
 state('drag')
 const count=attacks.length
 m('pointerdown',2,2);m('mousedown',2,2)
 m('pointermove',-1,2,1460)
 const before=camera.yaw;time+=452;mouse.tick(.1)
 assert(camera.yaw<before&&camera.drag)
 fire(root,'pointerup',{button:2,buttons:0,pointerId:7,pointerType:'mouse'})
 const release=camera.yaw;time+=452;mouse.tick(.1)
 assert.equal(camera.yaw,release);assert.equal(attacks.length,count)
 key('KeyZ');assert.equal(attacks.at(-1),0)
 console.log('PASS HUD lock button, F3, status, travel resets, timeout, 4+ continuous revolutions, Q+held left+right+E while moving, ESC, menu, blur, Alt, visibility, F3, side, late grant, denial, unsupported, drag edge and keyboard')
}
if(process.argv[2]){
 const html=readFileSync(process.argv[2],'utf8')
 assert.equal(html.split('.requestPointerLock(').length,2)
 assert(!/\b(?:SetCursorPos|ClipCursor|SendInput)\b/i.test(html))
 console.log('PASS single manual lock entry, no desktop pointer APIs')
}
