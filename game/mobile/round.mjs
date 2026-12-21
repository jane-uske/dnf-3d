import {lab} from './lab.mjs'
const {p,begin,shot,tap,btn,controls,state,log,close,fail,debug,delay}=await lab()
try{
 await begin()
 await shot('01-gate',270)
 log('gate',await controls())
 await tap('playTheme',1550)
 log('title',await state())
 await tap('login',1050)
 await shot('02-slots')
 log('slots',await state(),await controls())
 await tap('slot:0',730)
 await shot('03-avatar')
 log('create',await controls())
 await tap('arrival',2100)
 await shot('04-room')
 log('room',await state(),await controls())
 await tap('desk:leave',1400)
 await shot('05-path')
 log('path',await state())
 if(debug){
  log('geometry',await p.evaluate(()=>{
    const set=new Set(),all={geo:0,verts:0,mb:0,nodes:0}
    app.view.scene.traverse(m=>{all.nodes++;if(!m.geometry||set.has(m.geometry))return
     let g=m.geometry;set.add(g);all.geo++
     all.verts+=g.attributes.position?.count||0
     for(let a of [...Object.values(g.attributes),g.index])if(a?.array)all.mb+=a.array.byteLength/1e6
    });return all
  }))
 }
} catch(e){await fail(e)} finally{await close()}

