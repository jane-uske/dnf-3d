// Time scene changes, excluding browser startup. This reads frames and uses the regular UI.
import {openGame} from './test.mjs'
import fs from 'node:fs'
import assert from 'node:assert/strict'
const label=process.argv[2]||'timings'
const {browser,page,errors}=await openGame({width:1440,height:810})
try{
 await page.waitForFunction(()=>window.ready,null,{timeout:35000})
 console.log('ready',await page.evaluate(()=>Math.round(performance.now())))
 await page.evaluate(()=>{
  const samples=[],tasks=[],marks=[]
  window.timing={samples,tasks,marks}
  new PerformanceObserver(events=>{for(const event of events.getEntries())tasks.push([Math.round(event.startTime),Math.round(event.duration)])}).observe({type:'longtask'})
  const res=app.view.renderer
  const gl=res.getContext(),profile=timing.profile={},programs=timing.programs={}
  console.log('KHR compile',!!gl.getExtension('KHR_parallel_shader_compile'))
  for(const action of ['compileShader','linkProgram','getProgramParameter','getProgramInfoLog','getUniformLocation','getActiveUniform','getShaderInfoLog','getAttribLocation','getActiveAttrib','bufferData','texStorage3D','texSubImage3D','texSubImage2D','texStorage2D','generateMipmap','bufferSubData','vertexAttribPointer','getParameter','drawElements','drawArrays','useProgram']){
   const f=gl[action].bind(gl)
   gl[action]=(...args)=>{
    const start=performance.now(),r=f(...args),elapsed=performance.now()-start
    if(elapsed>1){
     const key=app.page==='create'?'create':app.c?.lodge?'inn':'street'
     const o=profile[key]??={}
     o[action]=Math.round((o[action]||0)+elapsed)
    }
    return r
   }
  }
  const imageLoads=timing.textures=[]
  const uploadImage=gl.texSubImage2D.bind(gl)
  gl.texSubImage2D=(...args)=>{
    const source=args.at(-1)
    const id=source?.src?Object.keys(window.MEDIA).find(k=>window.MEDIA[k]===source.src):app.team?.npc?.find(r=>r.main.uniforms.heroMap.value?.image===source)?.def.skin
    imageLoads.push([app.page==='create'?'c':app.c?.lodge?'i':'s',id||[source?.width,source?.height,source?.constructor?.name]])
    return uploadImage(...args)
  }
  let last=performance.now()
  const debug=timing.expensive=[]
  for(let [obj,name,fn] of [[app,'step','simulate'],[app.view,'render','draw'],[app.fx,'vfx','tick'],[app.team,'actors','paint'],[app.residents,'passers','paint'],[app.hud,'hud','paint'],[app,'audio','bgm'],[app.aviary,'aviary','paint'],[app.leaves,'leaves','paint']]){
   const old=obj[fn]
   if(!old)continue
   obj[fn]=function(...args){
    const t=performance.now()
    const result=old.apply(this,args)
    if(performance.now()-t>9)debug.push([Math.round(t),name,Math.round(performance.now()-t)])
    return result
   }
  }
  const draw=app.draw
  app.draw=function(...args){
   const mark=performance.now()
   const gap=mark-last
   const n=res.info.programs.length,t=res.info.memory.textures
   const frame=this.page==='create'?'create':this.c.lodge?'inn':'street'
   draw.apply(this,args)
   if(n!==res.info.programs.length)programs[frame]=res.info.programs.map(p=>p.cacheKey.slice(0,78))
   samples.push([Math.round(mark),frame,+gap.toFixed(2),+(performance.now()-mark).toFixed(2),res.info.programs.length-n,res.info.memory.textures-t,res.info.render.calls])
   last=mark
  }
 })
 const click=async (name,pause)=>{
  const ts=await page.evaluate(n=>{timing.marks.push([Math.round(performance.now()),n]);app.click(n);return performance.now()},name)
  await page.waitForTimeout(pause);return ts
 }
 await page.waitForTimeout(740)
 await click('start',1981)
 assert.equal(await page.evaluate(()=>app.page),'create')
 await click('arrival',3132)
 await page.evaluate(()=>timing.marks.push([Math.round(performance.now()),'exit']))
 await page.keyboard.down('s')
 await page.waitForFunction(()=>!app.c.lodge,null,{timeout:10000})
 await page.keyboard.up('s')
 await page.waitForTimeout(2190)
 const {samples,tasks,marks,profile,programs,textures,expensive}=await page.evaluate(()=>timing)
 console.log('GL calls over 1ms',JSON.stringify(profile))
 fs.writeFileSync('../'+label+'.json',JSON.stringify({samples,tasks,marks,profile,programs,textures,expensive}))
 console.log('long tasks',JSON.stringify(tasks),'choices',JSON.stringify(marks))
 for(const [i,phase] of ['create','inn','street'].entries()){
  const frames=samples.filter(f=>f[1]===phase)
  const intro=frames.slice(0,13)
  const lost=frames.filter(f=>f[2]>47||f[3]>38)
  const cpu=frames.map(f=>f[3]).sort((a,b)=>a-b)
  const elapsed=frames.at(-1)?.[0]-frames[0]?.[0]
  console.log(phase,frames.length+' frames in '+elapsed+'ms. First JS frame',frames[0]?.[0]-marks[i][0],'ms, peak gap ms',Math.max(...frames.map(f=>f[2])),'CPU median/p99',cpu[Math.floor(cpu.length*.5)],cpu[Math.floor(cpu.length*.99)],'ms')
  console.log('first CPU',intro.map(f=>f[3]).join('/'),'slow draws',JSON.stringify(lost.slice(0,8)))
 }
 assert.equal(errors.length,0);assert.equal(samples.at(-1)[1],'street')
}finally{await browser.close()}
