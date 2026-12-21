import {enemies} from './roster.js'
import {story} from './story.js'
import {camps,gates,region} from './valley.js'
import {chart,members} from './routes.js'

// Older characters kept a total and their journal. Infer only confirmed
// encounters, never award invented counts or optional side-room enemies.
const mandatory=[]
export function guaranteed(id){
 if(mandatory[id]!=null)return mandatory[id]
 const {rooms,spawn,boss}=chart(id)
 const packs=rooms.map(r=>members(id,r).flat().reduce((m,u)=>m|1<<u.id,0))
 let result=0
 for(let k=0;k<enemies.length;k++){
  // A card is certain if removing those rooms severs every route to the boss.
  const visited=new Set([spawn])
  for(const room of visited)for(const next of room.next){
   if(!(packs[next.i]&1<<k))visited.add(next)
  }
  if(!visited.has(boss))result|=1<<k
 }
 return mandatory[id]=result
}
function oldRecords(p){
 let legacy=0
 for(let i=0;i<story.length;i++){
  const q=story[i]
  if(q.kind==='kill'&&(i<p.main||p.counts?.[i]>0))legacy|=1<<camps[q.camp][3]
 }
 for(let i=0;i<gates.length;i++)if(p.clears?.[i]>0)legacy|=guaranteed(i)
 return legacy
}
function extendBook(e){
 if(Array.isArray(e?.wins)&&e.wins.length===18)e.wins=e.wins.concat([0,0,0])
 return e
}
export function recoverBook(p){
 if(p.codex)return extendBook(p.codex)
 const legacy=oldRecords(p)
 let last=0
 for(let i=1;i<enemies.length;i++)if(legacy&1<<i)last=i
 return p.codex={legacy,last,wins:enemies.map(()=>0)}
}
export function checkBook(p){
 const e=extendBook(p.codex)
 if(e===undefined){recoverBook(p);return}
 const size=enemies.length
 const ok=n=>Number.isSafeInteger(n)&&n>=0
 if(!e||typeof e!=='object'||Array.isArray(e)||!ok(e.legacy)||e.legacy>=1<<size||!ok(e.last)||e.last>=size||!Array.isArray(e.wins)||e.wins.length!==size||!e.wins.every(ok)||e.wins.reduce((a,b)=>a+b,0)>p.kills){
  throw new Error('魔物图鉴记录损坏')
 }
 if((e.legacy&~oldRecords(p))!==0||!known(p,e.last)&&(e.last!==0||printed(p)))throw new Error('魔物图鉴记录有误')
 p.codex={legacy:e.legacy,last:e.last,wins:e.wins}
}
export const known=(p,i)=>!!(p.codex?.wins[i]||p.codex?.legacy&1<<i)
export const printed=p=>enemies.filter(e=>known(p,e.id)).length
export function found(p,id){
 const q=recoverBook(p)
 const first=!known(p,id)
 q.wins[id]++
 if(first)q.last=id
 return first
}
export function habitat(i){
 if(i>=18)return gates[7]
 if(i>=11)return gates[i-11]
 const [x,z,lv]=camps.find(c=>c[3]===i)
 return {x,z,lv,name:region(x,z)+' · '+enemies[i].name}
}
