import {openGame} from './test.mjs'
import fs from 'node:fs'
const name=process.argv[2]||'heights'
const {page,browser,errors}=await openGame({width:1075,height:654})
try{
 await page.waitForFunction(()=>window.ready)
 const cases={}
 for(let k of [0,2,3]){
  let save=JSON.parse(fs.readFileSync('../testing/class'+k+'-1/save-47.json','utf8'))
  let report=await page.evaluate(({data,slope})=>{
   app.frozen=true;app.begin(data)
   const {a,b,c}=app,rig=app.team.rig
   let gx=0,gz=0
   c.populate=()=>{};c.w.field=(x,z)=>x*gx+(z-138)*gz;c.w.push=()=>{}
   b.units.length=0
   const rest={move:false,yaw:0,dir:0},run={...rest,move:true,sprint:true}
   const cases={}
   for(let tier of [0,1,2,3,4])for(let rate of [30,60,120,165]){
    const heading=rate*.3159+tier*2.37
    gx=Math.sin(heading)*slope;gz=Math.cos(heading)*slope
    b.p.equip[0].tier=tier
    const dt=1/rate
    const step=(ctl,render=true)=>{
     for(let i=0;i<Math.ceil(dt*120);i++)b.step(dt/Math.ceil(dt*120),ctl)
     if(render)app.team.paint(b,b.time,dt,app.view.camera,true,null)
    }
    const M=rig.node.matrix.clone()
    let pts=[]
    const floor=id=>{
     let value=9
     M.multiplyMatrices(rig.node.matrix,rig.mats[id])
     const m=M.elements,arr=pts[id]
     const X=m[1]-gx*m[0]-gz*m[2],Y=m[5]-gx*m[4]-gz*m[6],Z=m[9]-gx*m[8]-gz*m[10],base=m[13]-c.w.field(m[12],m[14])
     for(let j=0;j<arr.length;j+=3)value=Math.min(value,X*arr[j]+Y*arr[j+1]+Z*arr[j+2]+base)
     return value
    }
    for(let phase of ['idle','run','standing dodge','running dodge','dodge to run','dodge back','dodge from attack','jump','hurt','basic','skill0','skill1','skill2','skill3','skill4','skill5']){
     b.warp(0,138,0)
     a.ready=1;a.inv=0;b.p.focus=100;b.p.mp=b.p.stat.mp
     const warm=phase==='running dodge'||phase==='dodge back'?run:rest
     step(warm)
     if(!pts.length){
      const {position,paint}=rig.mesh.geometry.attributes
      for(let id of [21,22]){
       let c=pts[id]=[]
       for(let i=0;i<position.count;i++)if(Math.round(paint.getW(i))===id)c.push(position.getX(i),position.getY(i),position.getZ(i))
      }
     }
     for(let t=0;t<.51;t+=dt)step(warm)
     if(phase==='dodge from attack'){
      b.act(-1,0)
      for(let t=0;t<.14;t+=dt)step(rest)
     }
     const ctl=phase==='running dodge'||phase==='dodge to run'||phase==='run'?run:rest
     const id=phase.includes('dodge')?'dash':phase==='jump'?'jump':phase==='basic'?-1:phase.startsWith('skill')?Number(phase[5]):null
     if(id!=null&& !b.act(id,phase==='dodge back'?Math.PI:0))throw Error(phase)
     if(phase==='hurt')a.hurt=.26
     const result=cases[phase]??={frames:0,clips:0,low:9,time:0}
     const end=a.act?a.act.end+.27:1.084
     for(let t=0;t<end;t+=dt){
      step(ctl);rig.node.updateMatrix()
      const y=Math.min(floor(21),floor(22))
      result.frames++
      if(y<-.015)result.clips++
      if(y<result.low)Object.assign(result,{low:+y.toFixed(4),time:+t.toFixed(4),tier,rate})
     }
    }
   }
   return cases
  },{data:save,slope:+process.env.SLOPE||0})
  cases[k]=report
  console.log(k,JSON.stringify(Object.fromEntries(Object.entries(report).map(([phase,r])=>[phase,[r.clips,r.low,r.time]]))))
 }
 fs.writeFileSync('../'+name+'.json',JSON.stringify(cases))
 if(errors.length)throw Error(errors.join('\n'))
 if(process.env.CHECK&&Object.values(cases).some(v=>Object.entries(v).some(([q,o])=>q.includes('dodge')&&o.clips)))throw Error('weapon clipping')
}finally{await browser.close()}
