import {openGame} from './test.mjs'
import fs from 'node:fs'
const run=process.argv[2]||'boss-framing'
const {page,browser,errors}=await openGame({width:1280,height:720})
try{
 await page.waitForFunction(()=>window.ready)
 const result=await page.evaluate(({save,spin,follow,team,series,high})=>{
  app.frozen=true
  app.begin(save)
  const b=app.b,a=b.a,s=app.lens,w=app.c.w,cam=s.camera
  w.field=()=>0;w.camera=(x,y,z,r,l)=>l;w.ray=()=>1
  b.units.length=0
  const q=cam.position.clone(),geo={}
  const report=[],worst=[],space={},lost=[],misfit=[],jog=1/60
  for(let id=0;id<7;id++){
   let out={id,n:0,head:0,hero:0,torso:0,weapon:0,weaponClip:0,headOff:0,ally:0,maxDist:0,mean:0}
   let moves=[6,5,6,6,6,7,8][id]
   b.units.length=0;app.team.clear()
   const u=b.spawn(11+id,6,0,0,{arena:true,aggro:3,cd:0})
   const k=11+id,len=k===11?1.189:k===15?1.114:k===17||k===16?1.376:.976
   const focus=(o,x=0,y=0,z=0)=>q.set(o.x+x,o.y+o.air+y,o.z+z)
   for(let turn=-1;turn<moves;turn++)for(let yaw of spin?[0,-.7,.654,1.567,-1.568,2.387,3.134,-2.37]:[0,-.646,.59,1.568,-1.57])for(let d of [1.75,3.26,5.64,7.42])for(let aspect of [4/3,16/9,21/9]){
    cam.aspect=aspect;cam.updateProjectionMatrix()
    b.warp(0,d,Math.PI)
    Object.assign(u,{x:0,z:0,y:0,yaw:0,act:null,air:0,turn:Math.max(turn,0),phase:turn===-1?1:0,chargeNext:turn===-1})
    if(b.party){b.party.a.x=-2.73;b.party.a.z=d+.816;b.party.a.y=0}
    b.combat=3.41
    b.target=follow?u:null
    windUp(b,u)
    s.snap(yaw,5.537,high||.201)
    s.pause=3;s.side=!high&&Math.abs(yaw)>1.5&&Math.abs(yaw)<1.65;s.step(b,0)
    const m=u.act,info=[id,m.name,yaw,d,aspect]
    for(let moment of series?[.263,.433,.592,.671,.744,.805,.861,.923,.964,1.012,1.083,1.149,1.296]:[.592,.861,1.012]){
     while(m.t<m.wind*moment){
      advanceEnemy(b,u,jog)
      s.step(b,jog)
     }
     app.team.paint(b,m.t,0,cam,true,null)
     const r=app.team.actors.get(u)
     const covered=(v,margin=.009)=>{
      v.project(cam)
      return v.z>1||v.y>1-margin||v.y<-.691||Math.abs(v.x)>.963||
       (v.y>.721&&Math.abs(v.x)<.456)||(v.y>(turn===-1?.527:.633)&&Math.abs(v.x)<(turn===-1?.237:.136))
     }
     if(yaw===0&&aspect===4/3&&d>3&&d<4){
      const tool=r.point(21,0,id===0?.213:0,len),head=r.point(2,0,.188,.015)
      const key=id+'-'+m.name,box=space[key]??=[]
      box.push([tool.x,tool.y-u.air,tool.z-u.z,head.x,head.y-u.air,head.z-u.z].map(x=>+x.toFixed(2)))
     }
     const head=covered(r.point(2,0,id===1?.07:.196,.048))
     if(head){
      out.head++
      if(q.z>1)out.headOff++
      if(worst.length<16)worst.push([...info,moment])
     }
     if(covered(focus(a,0,-.03)))out.hero++
     if(covered(focus(a,0,1.051)))out.torso++
     if(b.party&&covered(focus(b.party.a,0,.961))){
      out.ally++
      if(misfit.length<50)misfit.push([id,m.name,yaw,d,aspect,moment,q.x,q.y,q.z,s.dist,s.focus.x,s.focus.y,s.focus.z,cam.position.y,cam.position.z,b.party.a.x,b.party.a.y,b.party.a.z,s.spread,s.longShot].map(x=>typeof x==='number'?+x.toFixed(3):x))
     }
     if(id!==1){
      const tool=r.point(21,0,id===0?.213:0,len)
      if(covered(tool)){
       out.weapon++
       lost.push([...info,moment,+tool.x.toFixed(2),+tool.y.toFixed(2),+tool.z.toFixed(2)])
       if(Math.abs(tool.x)>1||Math.abs(tool.y)>1||tool.z>1)out.weaponClip++
      }
      const top=Math.max(r.point(21,0,id===0?.213:0,len).y,r.point(2,0,.259).y)
      const row=geo[m.name]??=[0,0,0]
      const k=moment<.61?0:moment<1?1:2
      row[k]=Math.max(row[k],+top.toFixed(2))
     }
     out.maxDist=Math.max(out.maxDist,s.dist)
     out.n++;out.mean+=s.dist
    }
   }
   out.mean=+(out.mean/out.n).toFixed(2);out.maxDist=+out.maxDist.toFixed(2)
   report.push(out)
  }
  return {report,worst,geo,space,lost,misfit}
 },{save:JSON.parse(fs.readFileSync(process.env.TEAM?'../testing/path6/complete.json':'../testing/path1/complete.json','utf8')).file,spin:process.env.SPIN,high:+process.env.HIGH||0,series:process.env.SERIES,follow:process.env.TARGET,team:process.env.TEAM})
 fs.writeFileSync('../'+run+'.json',JSON.stringify(result))
 console.table(result.report)
 console.log('clipped',result.report.reduce((a,b)=>a+b.weaponClip,0),'heads obstructed',result.report.reduce((a,b)=>a+b.head,0))
 if(errors.length)throw Error(errors.join('\n'))
}finally{await browser.close()}
