import {openGame} from './test.mjs'
import {newHero} from './src/book.js'
import fs from 'node:fs'
import assert from 'node:assert/strict'
const key=process.argv[2]||'bell'
const {page,browser,shot,errors}=await openGame({width:+process.env.W||1440,height:+process.env.H||810,mobile:!!process.env.MOBILE})
try{
 await page.waitForFunction(()=>window.ready)
 const p=Object.assign(newHero(4,'岑'),{lv:18,skill:[2,2,2,2,2,2,1,1],job:1,main:44,focus:74})
 await page.evaluate(p=>{
  app.frozen=true;app.begin(p)
  const c=app.c,b=app.b
  b.warp(-14.376,83.147,Math.PI);b.units=[]
  app.lens.snap(-.389,5.56,.216);app.lens.pause=22
  app.a.inv=0;app.hud.clear();app.hud.init();app.warpTimer=0
  c.areaTime=0;app.tm=2.107
  b.spawn(1,17,app.a.x,app.a.z-2.18,{display:true,arena:true,yaw:0,mult:52})
  c.populate=()=>{}
  b.p.hp-=77
  const ctx=window.ctx=new OfflineAudioContext(1,24000*5,24000)
  let sound=app.audio=new app.audio.constructor()
  sound.start(ctx)
  let ts=0,z=false,frame=0
  const draw=app.view.draw,original=sound.sample.bind(sound)
  const notes=window.notes=[],events=window.eventsList=[]
  const on=sound.on.bind(sound)
  sound.sample=(name,g,rate=1,lag=0,pan,to)=>{
   if(name==='peal')notes.push([rate,+(lag+ts).toFixed(3)])
   return original(name,g,rate,lag+ts,pan,to)
  }
  sound.on=(k,q,...a)=>{
   if(k==='hit'&&q.m.ring)events.push(['echo',q.dmg,+ts.toFixed(3)])
   if(['hymn','chime','ward','impact','mend','absorb'].includes(k))events.push([k,q.index||q.value||0,+ts.toFixed(3)])
   on(k,q,...a)
  }
  window.playTo=n=>{
   while(frame<n){
    let dt=0
    frame++
    ts=frame/60+.16
    if(!z&&app.a.notes===3){app.command(0);z=true}
    for(let i=0;i<2;i++)dt+=app.simulate(1/120,{move:false,hold:!z,dir:Math.PI,yaw:Math.PI})
    app.view.draw=frame===n?draw:()=>{}
    app.draw(dt,1/60)
   }
   const el=id=>document.querySelector(id)
   const rect=id=>{
    const r=el(id).getBoundingClientRect()
    return [id,r.x,r.y,r.right,r.bottom]
   }
   const meters=['#chord-hud','#ward-hud','#hold-indicator','#dash-indicator','#spirit-label','#menu-icons'].map(rect)
   return {time:frame,notes:app.a.notes,chord:el('#chord-hud')?.dataset.count,covered:!el('#ward-hud').hidden,meters}
  }
 },p)
 const samples=[]
 for(let f of [24,42,66,74,90,116,171]){
  const status=await page.evaluate(f=>playTo(f),f)
  samples.push(status)
  if([24,66,90,116].includes(f))await shot(key+f)
 }
 const {bits,pk,avg,events,notes}=await page.evaluate(async()=>{
  const events=window.eventsList
  const buf=await ctx.startRendering()
  let x=buf.getChannelData(0),peak=0,sum=0,arr=[]
  for(let v of x){sum+=v*v;peak=Math.max(peak,Math.abs(v));arr.push(Math.round(32767*Math.max(-1,Math.min(1,v))))}
  return{events,notes:window.notes,bits:arr,pk:peak,avg:Math.sqrt(sum/x.length)}
 })
 console.log('meter positions',samples.at(-1).meters)
 console.log('sync',samples.map(({time,notes,chord,covered})=>[time,notes,chord,covered]))
 console.log(JSON.stringify({events,notes}))
 let h=Buffer.alloc(44+bits.length*2)
 h.write('RIFF');h.writeUInt32LE(h.length-8,4);h.write('WAVEfmt ',8);h.writeUInt32LE(16,16);h.writeUInt16LE(1,20);h.writeUInt16LE(1,22);h.writeUInt32LE(24000,24);h.writeUInt32LE(48000,28);h.writeUInt16LE(2,32);h.writeUInt16LE(16,34);h.write('data',36);h.writeUInt32LE(bits.length*2,40)
 bits.forEach((v,j)=>h.writeInt16LE(v,44+j*2))
 fs.writeFileSync('../shots/'+key+'.wav',h)
 console.log(key,pk,avg)
 assert.ok(avg>.009&&pk<1)
 assert.deepEqual(events.filter(([k])=>k==='chime').map(e=>e[1]),[1,2,3])
 assert.deepEqual(notes.slice(0,3).map(n=>n[0]),[1,1.25,1.5])
 for(let e of events.filter(e=>e[0]==='chime'))assert.ok(Math.abs(notes[e[1]-1][1]-e[2]-.035)<.002)
 assert.ok(events.some(e=>e[0]==='hymn')&&events.some(e=>e[0]==='mend'))
 assert.ok(events.some(e=>e[0]==='echo'&&e[1]>0))
 assert.ok(samples.some(e=>e.covered))
 assert.ok(samples.every(e=>Number(e.chord)===(e.notes||0)))
 assert.deepEqual(errors,[])
}finally{await browser.close()}

