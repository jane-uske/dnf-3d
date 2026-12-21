import {lab} from './lab.mjs'
const {p,begin,shot,delay,log,tap,state,controls,close,fail,errors}=await lab()
try{
 await begin()
 for(let k of ['gate','slots','create','room','path']){
  if(k==='slots')await tap('login',550)
  if(k==='create')await tap('slot:0',550)
  if(k==='room')await tap('arrival',1420)
  if(k==='path')await tap('desk:leave',1250)
  for(const [width,height] of [[844,390],[390,844],[667,320],[360,640],[768,1024]]){
   await p.setViewportSize({width,height});await shot(k+'-'+width,295)
  }
  log(k,await state())
 }
 if(!process.env.REL)log('geometry',await p.evaluate(()=>{
    const set=new Set(),all={geo:0,verts:0,mb:0,nodes:0}
    app.view.scene.traverse(m=>{all.nodes++;if(!m.geometry||set.has(m.geometry))return
     let g=m.geometry;set.add(g);all.geo++
     all.verts+=g.attributes.position?.count||0
     for(let a of [...Object.values(g.attributes),g.index])if(a?.array)all.mb+=a.array.byteLength/1e6
    });return all
  }))
 log(errors.length,'errors')
} catch(e){await fail(e)} finally{await close()}

