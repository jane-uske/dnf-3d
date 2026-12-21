import {chromium} from 'playwright-core'
import {serve} from './server.mjs'
import fs from 'node:fs'
import assert from 'node:assert/strict'
export async function lab({name=process.env.NAME||'trial',w=+process.env.W||844,h=+process.env.H||390,desktop=!!process.env.DESKTOP,url=process.env.LIVE,debug=!url&&!process.env.REL,record=!!process.env.RECORD}={}){
 const srv=url?null:await serve()
 url=url||srv.url+(debug?'qa.html':'')
 const dir='../proof/mobile/'+name+'/'
 fs.mkdirSync(dir,{recursive:true})
 const browser=await chromium.launch({executablePath:process.env.CHROME_PATH,headless:true,args:['--enable-gpu','--use-angle=d3d11','--enable-webgl','--enable-unsafe-swiftshader','--disable-background-timer-throttling','--disable-renderer-backgrounding','--autoplay-policy=user-gesture-required']})
 const size={width:w,height:h}
 const context=await browser.newContext({viewport:size,isMobile:!desktop,hasTouch:!desktop,deviceScaleFactor:desktop?1:+process.env.DPR||2,...record?{recordVideo:{dir,size:{width:Math.round(w*1.5),height:Math.round(h*1.5)}}}:{},...desktop?{}:{userAgent:'Mozilla/5.0 (Linux; Android 14; Pixel 8 Pro) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/141.0.0.0 Mobile Safari/537.36'}})
 const p=await context.newPage(),cdp=await context.newCDPSession(p)
 const errors=[],requests=[],warning=new Set()
 const log=(...args)=>{const msg=args.map(t=>typeof t==='object'?JSON.stringify(t):String(t)).join(' ');console.log(msg);fs.appendFileSync(dir+'trace.log',msg+'\n')}
 fs.writeFileSync(dir+'trace.log','')
 const delay=t=>p.waitForTimeout(t)
 p.setDefaultTimeout(8500)
 p.on('pageerror',e=>{const msg=(e.stack||e.message).slice(0,590);errors.push(msg);log('ERROR',msg)})
 p.on('console',m=>{
  const msg=m.text().slice(0,440)
  if(m.type()==='error'&&!msg.includes('ERR_ABORTED')){errors.push(msg);log('ERROR',msg)}
  if(/warning|warn/.test(m.type())&&!warning.has(msg)&&!msg.includes('GPU stall')&&warning.size<8){warning.add(msg);log('WARN',msg)}
 })
 p.on('response',r=>{if(!r.url().startsWith('blob:'))requests.push([r.url(),r.status(),Number(r.headers()['content-length'])||0]);if(r.status()>=400)log('NET',r.status(),r.url())})
 p.on('requestfailed',r=>{if(!/ABORTED/.test(r.failure()?.errorText))log('FAIL',r.url(),r.failure())})
 await p.addInitScript(()=>{
  window.tunes=[];window.watched=[]
  const AP=HTMLMediaElement.prototype.play
  HTMLMediaElement.prototype.play=function(){
   if(!window.watched.includes(this)){
    window.watched.push(this)
    for(let e of ['playing','error','pause','stalled','waiting'])this.addEventListener(e,()=>window.tunes.push([e,this.currentSrc.split('/').at(-1),+this.currentTime.toFixed(2),Math.round(performance.now())]))
   }
   return AP.call(this)
  }
  window.decoded=0
  const decoder=AudioContext.prototype.decodeAudioData
  AudioContext.prototype.decodeAudioData=function(...a){return decoder.apply(this,a).then(b=>{window.decoded++;return b})}
 })
 const shot=async (s,ms=350)=>{await delay(ms);await p.screenshot({path:dir+s+'.png',timeout:40000});log('shot',s)}
 const btn=k=>p.locator('[data-do="'+k+'"]:visible').first()
 const tap=async (k,t=340)=>{const b=btn(k);await (desktop?b.click():b.tap());await delay(t)}
 const controls=async()=>p.evaluate(()=>Array.from(document.querySelectorAll('[data-do]')).filter(e=>e.offsetWidth).map(b=>b.dataset.do).slice(0,60).join(','))
 const state=()=>p.evaluate(()=>{
  const a=window.app
  const info={touch:matchMedia('(pointer:coarse)').matches,game:!!a,decode:window.decoded,song:window.watched.map(e=>[e.src.split('/').at(-1),+e.currentTime.toFixed(2),!e.paused]),size:[world.width,world.height],heap:Math.round((performance.memory?.usedJSHeapSize||0)/1e6)}
  if(!a)return info
  const r=a.view.renderer
  let rms=0
  if(a.audio.meter){const d=new Float32Array(1024);a.audio.meter.getFloatTimeDomainData(d);rms=Math.sqrt(d.reduce((s,n)=>s+n*n,0)/1024)}
  return {...info,mode:a.page,modal:a.modal,avatar:[a.a?.x,a.a?.z,a.lens?.yaw,a.p?.lv,a.p?.mp],lodge:!!a.c?.lodge,mix:[a.audio.ctx?.state,a.audio.current,a.audio.sourceFile?.name,+rms.toFixed(4)],fps:a.fps,...r.info.render,geo:r.info.memory.geometries,textures:r.info.memory.textures}
 })
 const open=async()=>{
  const start=Date.now()
  const main=await p.goto(url,{waitUntil:'domcontentloaded',timeout:60000})
  log('OPEN',main.status(),url,await p.title())
  await p.waitForFunction(()=>window.ready||document.querySelector('#loading button')||/异常|中断|开启 WebGL/.test(document.querySelector('#progress')?.textContent),null,{timeout:125000})
  const ready=await p.evaluate(()=>!!window.ready)
  if(!ready)throw Error(await p.locator('#loading').innerText())
  log('READY',Date.now()-start,requests.length,'files',requests.reduce((s,r)=>s+r[2],0),'bytes',await state())
  await delay(650)
  if(!debug)assert(!await p.evaluate(()=>window.app||window.stats))
 }
 const close=async()=>{
  try{log('FINAL',await state());fs.writeFileSync(dir+'report.json',JSON.stringify({errors,requests,tunes:await p.evaluate(()=>window.tunes)},null,1))}catch{}
  await context.close().catch(()=>{});await browser.close().catch(()=>{});srv?.close()
 }
 const fail=async e=>{log(e.stack?.slice(0,900));log('choices',await controls().catch(()=>''));await shot('failure',50).catch(()=>{});process.exitCode=1}
 const touch=(type,...touchPoints)=>cdp.send('Input.dispatchTouchEvent',{type:'touch'+type,touchPoints})
 const point=async (id,sel,dx=0,dy=0)=>{
  const b=await (typeof sel==='string'?p.locator(sel).first():sel).boundingBox()
  assert(b&&b.width>0&&b.height>0)
  return {id,x:b.x+b.width*(.5+dx),y:b.y+b.height*(.5+dy),force:.84,radiusX:4,radiusY:4}
 }
 return {p,cdp,dir,debug,desktop,begin:open,delay,shot,tap,btn,controls,state,errors,log,close,fail,touch,point}
}
