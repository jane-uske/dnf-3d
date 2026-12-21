// Integration test. Uses the same Campaign and Battle clock as the rendered game.
// No level grants, positioning, artificial damage, or quest mutation.
import {openGame} from './test.mjs'
import assert from 'node:assert/strict'
import fs from 'node:fs'
const k=Number(process.argv[2]||0),job=Number(process.argv[3]||2)
const profile=(process.env.SET||'')+'class'+k+'-'+job,root='../testing/'+profile
fs.mkdirSync(root,{recursive:true})
const capture=Boolean(process.env.CAPTURE),full=Boolean(process.env.FULL),hard=Number(process.env.HARD||0)
const partner=Number(process.env.PARTNER??-1)
const simple=Boolean(process.env.SIMPLE),seed=+process.env.SEED||0
const {page,browser,errors}=await openGame({url:process.env.BUILD||'../play.html',width:1366,height:768})
const wait=t=>page.waitForTimeout(t)
const commands=[],log=[]
let final=false
try{
 await page.waitForFunction(()=>window.ready)
 await page.evaluate(({k,job,hard,full,simple,seed,partner})=>{
  if(seed){
   let s=seed
   Math.random=()=>{s=(Math.imul(1664525,s)+1013904223)>>>0;return s/4294967296}
  }
  const A=app,E=(k)=>document.querySelector('[data-do="'+k+'"]'),btn=(k)=>{
   let e=E(k)
   if(!e||e.disabled)throw Error('Cannot use '+k+' in '+app.modal)
   e.click()
  }
  A.frozen=true
  btn('start');btn('class:'+k);btn('begin')
  if(partner>=0){A.command('party');btn('invite:'+partner);btn('enlist')}
  const c=A.c,p=c.p,a=c.a,b=c.b
  window.bot={p,c,a,b}
  let pressT=0,frame=0,steps=0,rests=0,steered=0
  let measures=[],observe=b.fire
  const capture=()=>{
   let r=c.run
   if(!r)return
   return measures[r.id]??(measures[r.id]={maxhp:p.stat.hp,maxmp:p.stat.mp,atk:p.stat.atk,def:p.stat.def,crit:p.stat.crit,damage:0,evade:0,taken:0,raw:0,breaks:0,hit:0,air:0,counter:0,casts:0,mana:0,health:0,telegraphs:0,back:0,first:[],second:[],bossTime:0,skills:[]})
  }
  b.fire=(ev,x)=>{
   const r=c.run,u=x?.u,h=capture()
   if(h){
    if(ev==='hit'){
     if(x.guest)h.ally=(h.ally||0)+1
     h.hit++;if(x.air)h.air++;if(x.back)h.back++;if(x.counter)h.counter++;h.damage+=x.dmg
    }
    if(ev==='hurt'){h.taken++;h.raw+=x.damage}
    if(ev==='evade')h.evade++
    if(ev==='shatter')h.breaks++
    if(ev==='start'&&x.m.i>=0){h.casts++;h.skills.push(x.m.i)}
    if(ev==='windup'){h.telegraphs++;if(u.data.boss)(u.phase?h.second:h.first).push(x.act.name)}
   }
   observe(ev,x)
  }
  const cmd=x=>A.command(x),d=(v,u=a)=>Math.hypot(v.x-u.x,v.z-u.z),toward=o=>Math.atan2(o.x-a.x,o.z-a.z)
  const seen=new Set(),picks=[]
  let last={x:a.x,z:a.z,t:0},sidestep=0,theta=0,movet=0
  const stats=()=>({
   t:+p.played.toFixed(2),lvl:p.lv,xp:p.exp,gold:p.gold,mp:Math.round(p.mp),hp:Math.round(p.hp)+'/'+p.stat.hp,
   main:p.main,quest:c.quest?.title||'END',task:c.trackText,slot:A.slot,name:p.name,job:p.job,location:[+a.x.toFixed(2),+a.z.toFixed(2)],
   map:c.run?.id,room:c.run?.current.name,goal:c.pin?.name,near:c.nearby?.name,
   gear:p.equip.map(e=>e&&[e.lv,e.tier,e.plus]),kill:p.kills,peak:p.peak,deaths:p.deaths,feathers:p.revive,rest:rests,steered,
   taken:p.cons.slice(),modal:A.modal,known:p.known.slice(),hard:p.hard,records:JSON.parse(JSON.stringify(p.bests)),list:p.bag.length,sp:p.sp,learned:p.skill.slice(),drops:c.drops.length,
   route:c.route.slice(0,3).map(v=>[+v.x.toFixed(1),+v.z.toFixed(1)]),
   foes:b.units.filter(u=>!u.death&&d(u)<21).map(u=>[u.data.name,Math.round(d(u)*10)/10,u.hp,u.aggro?'engaged':'idle'])
  })
  const upgrades=()=>{
   if(!A.playing)return
   cmd('auto')
   if(p.sp){
    cmd('skills')
    for(let n of [6,0,1,7,3,2,4,5]){
     if(n<6&&!p.skill[n])continue
     while(p.sp>0&&p.skill[n]<5){btn('select:'+n);btn('learn:'+n)}
    }
    cmd('skills')
   }
   if(p.bag.length>=45){
    cmd('bag')
    if(!E('clearBag').disabled){btn('clearBag');btn('clearBag')}
    cmd('bag')
   }
  }
  let done=false
  function menu(){
   const r=c.run
   if(A.modal==='talk'){
    let i=0
    while(A.modal==='talk'&&i++<12){
     if(E('reply:1'))btn('reply:1')
     else btn('next')
    }
   }else if(A.modal==='job'){
    btn('career:'+job);btn('promote');btn('promote')
   }else if(A.modal==='promoted'){
    btn('done');upgrades()
   }else if(A.modal==='read')btn('read')
   else if(A.modal==='gate')btn('enter')
   else if(A.modal==='clear'){
    let h=capture()
    const cleared=r.graph.rooms.filter(o=>o.done).length
    if(full&&cleared!==r.graph.rooms.length)throw Error('Room missed '+cleared+'/'+r.graph.rooms.length)
    Object.assign(h,{peak:r.peak,tech:Math.round(r.tech),rooms:cleared,total:r.graph.rooms.length,rate:cleared/r.graph.rooms.length,uses:r.uses.size,score:r.score,grade:r.grade,time:Math.round(r.time),fights:r.fights,revives:r.revives,kill:r.kills})
    h.bossTime=Math.round(h.bossTime)
    const i=(k+r.id)%4
    btn('prize:'+i);picks.push(r.cards[i].name);btn('leave')
   }else if(A.modal==='dead'){
    if(p.revive)btn('revive:1')
    else btn('revive:0')
   }else if(A.modal==='ending'){btn('close');if(!A.playing)throw Error('Could not resume after ending');done=true}
   else throw Error('Unexpected panel '+A.modal)
   if(!A.modal)upgrades()
  }
  function approach(){
   let r=c.run,n=c.nearby,t=c.pin,q=c.quest
   if(r&&!r.active&&n&&(n.type==='spring'||n.type==='stash')){
    cmd('talk');return null
   }
   if(!r&&n&&n===t&&['npc','relic','gate'].includes(n.type)){
    cmd('talk')
    if(!A.modal)throw Error('Could not interact with '+n.name)
    return null
   }
   let nearest=null,dn=999
   for(let v of b.units){
    if(v.hp===0||v.death)continue
    let dd=d(v)
    if(dd>=dn||!v.arena&&dd>1.23&&!c.w.sight(a,v))continue
    let wanted=q?.kind==='kill'&&q.camp===v.camp
    if(v.arena||dd<5||v.aggro&&dd<13||wanted&&dd<13){
     dn=dd;nearest=v
    }
   }
   let ranged=p.k===2||p.k===3
   let path=c.waypoint
   if(!path&&!nearest)return null
   if(r&&r.ending)return {dir:a.yaw,move:false,sprint:false,hold:false,yaw:a.yaw}
   if(r&&!r.active&&full){
    let queue=[r.current],from=new Map()
    from.set(r.current,null)
    let dest=r.current
    for(let loc of queue){
     if(!loc.done&&loc.kind!=='B'){dest=loc;break}
     for(let other of loc.next)if(other.kind!=='B'&&!from.has(other)){from.set(other,loc);queue.push(other)}
    }
    if(dest!==r.current&&(!['h','t'].includes(r.current.kind)||r.current.collected||r.current.healed)){
     while(from.get(dest)!==r.current)dest=from.get(dest)
     const door=r.current.doors.find(a=>a.other===dest)
     if(d(door)<2.6||d(r.current)>r.current.r+1)path=dest
     else path=door
    }
   }
   const aim=nearest||path
   let dir=toward(aim),go=!nearest||dn>(ranged?6.64:k===1?1.53:k===4?2.116:1.971),hold=!!nearest&&dn<=(ranged?10:k===1?2.45:3.05)
   if(nearest&&b.time>=pressT){
    let h=b.time
    if(p.hp<.55*p.stat.hp&&!a.healthCd){
      if(p.cons[0]){cmd('heal');if(r)capture().health++}
      else if(p.cons[4])cmd('meat')
      else if(p.cons[3])cmd('bread')
    }
    if(p.mp<21&&!a.manaCd&&p.cons[1]){cmd('mana');if(r)capture().mana++}
    let threat=b.units.find(u=>u.act&&!u.act.done&&u.act.wind-u.act.t<.18&&d(u)<u.data.range+1.98&&(u.elite||u.data.boss))
    if(!simple&&threat&&!a.dashCd&&a.inv<.06){
     b.press('dash',toward(threat)+1.764);pressT=h+.33
    }else if(dn<(ranged?10.23:3.51)){
     for(let i of (simple?[0,1]:[5,4,2,0,1,3])){
      if(!p.skill[i]||a.cd[i]>.081||i===4&&p.focus<60||p.mp<[6,11,15,21,0,20][i])continue
      if(i===2&&b.units.filter(u=>!u.death&&d(u)<7).length===1)continue
      cmd(i);break
     }
     pressT=h+.167
    }
   }
   if(go){
    if(movet>1.43&&d(last)<1.27){
     sidestep=.751;theta=dir+Math.PI*.43*(steered%3?1:-1);steered++
    }
    if(movet>1.43){last={x:a.x,z:a.z};movet=0}
    if(sidestep>0){dir=theta;hold=false}
   }else movet=0
   return {dir,yaw:dir,sprint:true,hold,move:go}
  }
  bot.stats=stats
  bot.batch=(measure=false)=>{
   const initial=p.main,old=c.run?.current.i
   let t=p.played
   for(let i=0;i<650;i++){
    if(done)return 'end'
    if(A.modal){
     if(measure&&!seen.has(A.modal+p.main)){
      seen.add(A.modal+p.main)
      return 'menu-'+A.modal
     }
     menu()
     if(p.main!==initial||A.modal||done)return 'interact'
     continue
    }
    if(p.main!==initial){upgrades();return 'stage'}
    let r=c.run
    if(r&&r.current.i!==old)return 'room'
    let ctl=A.down?null:approach()
    if(A.modal)continue
    if(!ctl)ctl={move:false,sprint:false,yaw:a.yaw,dir:a.yaw,hold:false}
    let dt=1/120
    for(let j=0;j<10&&!A.modal&&p.main===initial;j++){
     if(c.run?.boss&&!c.run.boss.death)capture().bossTime+=dt
     A.simulate(dt,ctl);steps++
     sidestep-=dt
     if(ctl.move)movet+=dt
    }
    if(++frame%12===0){A.fx.clear();A.warpTimer=0}
    if(r&&measure&&r.boss&&!seen.has('boss'+r.id)&&r.boss.phase){
     seen.add('boss'+r.id);return 'phase'
    }
    if(i>2&&p.played-t>17.62)return 'chunk'
   }
   return 'loop'
  }
  bot.paint=()=>{if(!A.modal)A.lens.step(b,.018);A.draw(.016,.016)}
  bot.save=()=>{c.save();return A.vault.read(0)}
  bot.check=()=>({done,steps,picks,measures})
 },{k,job,hard,full,simple,seed,partner})
 let stage=-1,stuck=0,room='',start=Date.now()
 for(let seq=0;seq<720;seq++){
  let v=await page.evaluate(async capture=>{
   let event=bot.batch(capture)
   if(bot.c.run){
    bot.c.save()
    const saved=await app.vault.import(new Blob([JSON.stringify({format:'WINDWARD',file:app.p})]))
    if(!saved.journey||saved.main!==app.p.main||saved.journey.room!==bot.c.run.current.i)throw Error('Dungeon snapshot mismatch')
   }
   return {event,...bot.stats()}
  },capture)
  log.push(v)
  let newStage=v.main!==stage,newRoom=v.room!==room
  if(newStage||newRoom||v.event!=='chunk'||stuck>4){
   console.log(seq,v.t+'s','Lv.'+v.lvl,v.main,v.quest,v.room||'—',v.hp,v.kill+' kills',v.deaths+' down',v.event,v.modal)
  }
  if(errors.length)throw Error('Page error')
  if(capture&&((v.event.startsWith('menu')&&['talk','clear','promoted','job','ending','gate','dead'].includes(v.modal))||newRoom||newStage||v.event==='phase')){
   await page.evaluate(()=>bot.paint());await wait(v.modal?384:42)
   await page.screenshot({path:root+'/'+String(seq).padStart(3,'0')+'-'+v.main+'-'+v.event+'.jpg',quality:89})
  }
  if(newStage&&!v.map&&v.map!==0){
   let data=await page.evaluate(()=>bot.save())
   if(data?.main!==v.main)throw Error('Save not readable at '+v.main)
   fs.writeFileSync(root+'/save-'+v.main+'.json',JSON.stringify(data))
  }
  if(newStage||newRoom){stage=v.main;room=v.room;stuck=0}
  else stuck++
  if(stuck>9||v.deaths>14)throw Error('No progress')
  if(v.event==='end'){
   const result=await page.evaluate(()=>({saved:bot.save(),...bot.check()}))
   fs.writeFileSync(root+'/metrics.json',JSON.stringify(result.measures,null,1))
   assert(result.done&&result.saved.lv===18&&result.saved.job===job&&Object.keys(result.saved.clears).length>=7&&result.picks.length>=7)
   assert.equal(result.saved.main,47)
   if(partner>=0){
    assert.equal(result.saved.partner.k,partner)
    assert(result.measures.every(x=>x.ally>0))
    console.log('ALLY',partner,'hits',result.measures.map(x=>x.ally).join('/'))
   }
   console.log('PASS',profile,'time',v.t,'play seconds',result.steps,'simulation steps',v.peak,'max combo',v.deaths,'deaths',v.kill,'kills',v.steered,'detours',Math.round((Date.now()-start)/100)/10+'s CPU')
   final=true;break
  }
 }
 if(!final)throw Error('Did not finish')
}catch(e){
 console.error(e.stack);if(await page.evaluate(()=>!!window.bot).catch(()=>false)){
  console.log('state',await page.evaluate(()=>bot.stats()))
  await page.evaluate(()=>bot.paint()).catch(()=>{})
  await page.screenshot({path:root+'/error.png'}).catch(()=>{})
 }
 process.exitCode=1
}finally{fs.writeFileSync(root+'/events.json',JSON.stringify(log,null,2));await browser.close()}

