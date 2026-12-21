// Exercise the quest log, map pins, 14 NPC side tasks, all chests & letters,
// the blacksmith, each optional difficulty and post-game campaign continuity.
import {openGame} from './test.mjs'
import {coffers,notes} from './src/places.js'
import {stones} from './src/valley.js'
import {side} from './src/story.js'
import assert from 'node:assert/strict'
import fs from 'node:fs'
const stem=process.env.STEM||'voyage',dir='../testing/'+stem
fs.mkdirSync(dir,{recursive:true})
const save=JSON.parse(fs.readFileSync(process.argv[2]||'../testing/class0-1/save-47.json','utf8'))
const {page,browser,errors}=await openGame({url:process.env.BUILD||'../play.html',width:1200,height:700})
const limit=+(process.env.MAX||40000)
try{
 await page.waitForFunction(()=>window.ready)
 await page.evaluate(({save,coffers,notes,stones,side,limit})=>{
  const A=window.app;A.frozen=true;A.begin(save)
  const c=A.c,p=A.p,a=c.a,b=c.b
  const E=k=>document.querySelector('[data-do="'+k+'"]')
  const see=key=>E(key)&&!E(key).disabled
  const must=(q,...details)=>{if(!q)throw Error('Invalid: '+details.join(' '))}
  const btn=op=>{must(see(op),'button',op,A.modal);E(op).click()}
  const cmd=v=>A.command(v)
  const step=v=>A.simulate(1/120,v)
  const towards=(v,q=a)=>Math.atan2(v.x-q.x,v.z-q.z)
  const dist=(v,q=a)=>Math.hypot(v.x-q.x,v.z-q.z)
  const idle=(n=1)=>{for(let i=0;i<n;i++)step({yaw:a.yaw,dir:a.yaw,move:false,hold:false,sprint:false})}
  let t0=p.played,press=0,next=0,moved=0,stuck=0,x=a.x,z=a.z,nudge=0,turn=0
  const close=()=>{for(let i=0;i<4&&A.modal;i++)btn('close');must(!A.modal,'still open',A.modal)}
  const track=i=>{
   if(c.track===i)return
   if(A.modal)close()
   cmd('log');btn('tab:1');btn('select:'+i);btn('track:'+i)
   must(c.track===i,'bad track',i)
  }
  function interact(){
   cmd('talk')
   if(A.modal==='read')btn('read')
   if(A.modal==='map')close()
  }
  const log=(...q)=>console.log(Math.round(p.played-t0)+'s',...q)
  const info=()=>JSON.stringify({track:c.track,t:p.played,where:[a.x,a.z],hp:p.hp,skill:p.skill,lv:p.lv,atk:p.stat.atk,side:p.side,pin:c.pin,way:c.waypoint,near:c.nearby?.name,room:c.run?.current.i,modal:A.modal,looted:p.looted.length,post:p.post.length,hard:p.hard,kills:p.kills,turns:nudge,live:b.units.filter(x=>!x.death&&dist(x)<18).map(x=>[x.data.name,x.hp,x.aggro,x.poise,dist(x)])})
  function motion(v,over=false){
   if(A.modal==='dead'){btn('revive:'+(p.revive?'1':'0'));return}
   if(A.down){idle();return}
   const ranged=p.k===2||p.k===3
   const alive=b.units.filter(e=>!e.death&&e.hp&&!e.retired)
   let e=alive.filter(u=>u.arena||c.w.sight(a,u)&&(dist(u)<5.4||u.aggro&&dist(u)<10.6||v&&dist(v,u)<2.5&&dist(u)<9)).sort((i,j)=>dist(i)-dist(j))[0]
   let pin=e||v
   if(!pin||c.run?.ending){idle();return}
   let d=dist(pin),dir=towards(pin)
   let go=!e||d>(ranged?5.41:p.k===1?1.557:2.061)
   let hold=!!e&&d<(ranged?10:3)
   if(b.time>=press){
    if(p.hp<p.stat.hp*.532&&a.healthCd<=0)cmd(p.cons[0]?'heal':p.cons[4]?'meat':'bread')
    if(p.mp<23&&a.manaCd<=0&&p.cons[1])cmd('mana')
    let danger=alive.find(u=>(u.data.boss||u.elite)&&u.act&&!u.act.done&&u.act.wind-u.act.t<.167&&dist(u)<u.data.range+2.4)
    if(danger&&a.inv<.09&&a.dashCd<=0){
     b.press('dash',towards(danger)+Math.PI*.51);press=b.time+.32
    }else if(e&&d<(ranged?11.36:3.718)){
     for(let i of (c.track===10?[3,5,0,1,4,2]:[5,4,2,3,0,1])){
      if(p.skill[i]&&a.cd[i]<.091&&(i!==4||p.focus>=60)&&p.mp>=[6,11,15,21,0,20][i]){
       cmd(i);break
      }
     }
     press=b.time+.163
    }
   }
   if(go){
    if(moved>155){
     if(Math.hypot(a.x-x,a.z-z)<1.117){
      stuck=82;turn=dir+Math.PI*(nudge%3?1:-1)*(nudge%5===1?.791:.44);nudge++
     }
     moved=0;x=a.x;z=a.z
    }
    moved++;if(stuck-->0){dir=turn;hold=false}
   }else moved=0
   step({dir,move:go,hold,sprint:true,yaw:dir})
  }
  const waitFor=(fn,label,len=limit)=>{
   moved=0;stuck=0
   for(let i=0;i<len;i++){
    if(fn())return
    if(A.modal&&A.modal!=='dead')throw Error(label+' unexpected dialog '+info())
    motion(c.waypoint)
   }
   throw Error(label+' timeout '+info())
  }
  function hunt(i){
   const q=side[i],z=()=>c.nearby
   track(i);idle()
   waitFor(()=>z()?.type==='npc'&&z().key===q.npc,'find NPC for '+q.title)
   interact();must(A.modal==='npc','NPC not open',q.title)
   if(!p.side[i]){
    btn('side:'+i)
    must(p.side[i],'did not accept',q.title)
   }
   if(i===0){
    btn('window:forge')
    let e=p.equip[0],r=p.gold,ore=p.ore,tries=0
    btn('item:'+e.id)
    while(e.plus<10&&tries++<73){btn('smith');A.stage.workshop.paint(.49,8.46)}
    must(e.plus===10&&p.gold<r&&p.ore<ore,'smith',e.plus)
    log('+10',tries,'tries',r-p.gold,'gold',ore-p.ore,'ore')
    close();idle();interact()
   }
   if((i===1||i===2||i===3||i===6||i===7||i===8||i===9||i===10||i===11||i===13)&&c.pin?.type!=='npc'){
    btn('side:'+i);if(A.modal)close()
    idle()
    waitFor(()=>{
     const q=c.pin
     if(q?.type==='npc'&&c.nearby===q)return true
     if(c.nearby===q&&q&&['note','relic','chest'].includes(q.type))interact()
     return false
    },'finish '+side[i].title,180000)
    interact()
   }
   if(p.side[i].done){close();return}
   btn('side:'+i);must(p.side[i].done,'failed turn-in',q.title,info())
   log('PASS',i,q.title,'kills',p.kills,'notes',p.post.length,'coffers',p.looted.length)
   close();idle()
  }
  function mark(o){
   cmd('map')
   if(o.type==='gate'){btn('tab:1');btn('dest:1:'+o.i)}
   else if(o.type==='stone'){btn('dest:0:'+o.i)}
   else{
    btn('show')
    let canvas=E('chart'),rect=canvas.getBoundingClientRect()
    canvas.dispatchEvent(new MouseEvent('click',{bubbles:true,clientX:rect.left+rect.width*(o.x+176)/352,clientY:rect.top+rect.height*(o.z+176)/352}))
   }
   btn('pos')
   must(c.auto?.type===o.type&&c.auto?.i===o.i,'map detection',JSON.stringify(o),JSON.stringify(c.auto))
   idle()
  }
  function locate(o){
   mark(o)
   let i=0
   while(++i<limit){
    const v=c.nearby
    if(o.type==='stone'&&p.known.includes(o.i))return
    if(v?.type===o.type&&v.i===o.i)return interact()
    motion(c.auto?c.waypoint:o)
   }
   throw Error('missed '+o.type+o.i+' '+info())
  }
  function explore(){
   const items=[...coffers.filter(t=>!p.looted.includes(t.i)),...notes.filter(t=>!p.post.includes(t.i)),...stones.filter(t=>!p.known.includes(t.i))]
   while(items.length){
    const o=items.sort((a,b)=>dist(a)-dist(b)).shift()
    locate(o);idle(77)
    log('PASS',o.type,o.i,'at',o.x,o.z)
   }
   must(p.known.length===8&&p.post.length===12&&p.looted.length===23,'collection',info())
  }
  function raid(index,hard){
   const enterCount=p.clears[index]||0
   cmd('map');btn('tab:1');btn('dest:1:'+index);let q=A.data.dest;btn('pos');idle()
   for(let i=0;i<limit;i++){
    if(c.nearby===q){interact();break}
    motion(c.auto?c.waypoint:q)
   }
   must(A.modal==='gate','did not reach gate',q.name,info())
   btn('hard:'+hard);btn('enter');idle()
   must(c.run?.hard===hard&&c.run?.id===index,'difficulty mismatch',info())
   waitFor(()=>{
    if(A.modal==='clear')return true
    let n=c.nearby
    if(n&&(n.type==='spring'||n.type==='stash')&&!c.run.active)interact()
    return false
   },'clear '+q.name,80000)
   const r=c.run
   must(p.clears[index]===enterCount+1,'record',index)
   reportRaid.push([q.name,r.hard,r.level,r.grade,r.revives,r.peak,r.kills,Math.round(r.time),r.damage,p.hp])
   log('PASS raid',JSON.stringify(reportRaid.at(-1)))
   btn('prize:3');btn('leave')
   cmd('auto')
  }
  const reportRaid=[]
  window.voyage={hunt,raid,explore,info,reportRaid,summary(){
   return {t:p.played-t0,bag:p.bag.length,lv:p.lv,deaths:p.deaths,turns:nudge,post:p.post.length,looted:p.looted.length,known:p.known.length,
    tasks:Object.values(p.side).filter(s=>s.done).length,weapon:p.equip[0].plus,raids:reportRaid,hard:p.hard}
  }}
 },{save,coffers,notes,stones,side,limit})
 const tasks=process.env.LIST?process.env.LIST.split(','):[0,1,2,3,4,5,6,7,8,9,10,11,13,'collect',...Array.from({length:7},(_,i)=>'r'+i+'1'),...Array.from({length:7},(_,i)=>'r'+i+'2'),12]
 for(let task of tasks){
  console.log('BEGIN',task)
  await page.evaluate(t=>{
   if(t==='collect')voyage.explore()
   else if(t[0]==='r')voyage.raid(+t[1],+t[2])
   else voyage.hunt(+t)
  },String(task))
  const save=await page.evaluate(()=>{app.c.save();return app.p})
  fs.writeFileSync(dir+'/save-'+task+'.json',JSON.stringify(save))
  assert(await page.evaluate(()=>!!app.vault.read(app.slot)))
 }
 const summary=await page.evaluate(()=>voyage.summary())
 console.log('PASS',JSON.stringify(summary))
 fs.writeFileSync(dir+'/results.json',JSON.stringify(summary,null,2))
 if(!process.env.LIST){assert.equal(summary.tasks,14);assert.equal(summary.raids.length,14)}
 assert.equal(errors.length,0)
}catch(e){
 console.error(e.stack)
 console.log(await page.evaluate(()=>window.voyage?.info()))
 await page.evaluate(()=>app.draw(.016,.016))
 await page.screenshot({path:dir+'/failure.png'})
 process.exitCode=1
}finally{await browser.close()}
