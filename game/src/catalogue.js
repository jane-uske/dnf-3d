import {classes,keepsakes,power,ranks,slotNames,statLabels} from './book.js'
import {esc,act} from './widgets.js'
const quality=['全部品质',...ranks,'遗物','已强化']
const order=['原有顺序','评分优先','最新获得','等级优先','强化优先','品质优先']
const hues=['白 白色','蓝 蓝色','紫 紫色','粉 粉色','橙 橙色']
const normalize=s=>s.normalize('NFKC').trim().toLowerCase()
const header=(field,title,values,n=0)=>'<select aria-label="'+title+'" data-list="'+field+'">'+values.map((v,i)=>'<option value="'+i+'"'+(i===n?' selected':'')+'>'+v+'</option>').join('')+'</select>'
export const narrowed=d=>!!(d.filter||d.tier||d.find?.trim())
export function finder(d){
 return '<div class="inventory-finder flex">'+
  '<input type="search" id="equipment-search" autocomplete="off" spellcheck="false" aria-label="查找装备" placeholder="名称、属性、等级…" maxlength="40" value="'+esc(d.find||'')+'">'+
  header('tier','按品质筛选',quality,d.tier)+header('sorting','排序方式',order,d.sorting)+act('resetSearch','重置','mini')+'</div>'
}
function description(p,e){
 const r=keepsakes[e.relic]
 return normalize([e.name,slotNames[e.slot],e.slot?'':classes[p.k].weapon,ranks[e.tier],hues[e.tier],
  ...Object.keys(e.stats).map(k=>statLabels[k]),'lv.'+e.lv,'lv'+e.lv,e.lv+'级',
  r?'遗物 '+r.title+' '+r.text:'',e.plus?'强化 +'+e.plus:'',e.pin?'锁定':''].join(' '))
}
function match(p,e,q){
 if(!q.length)return true
 const s=description(p,e)
 return q.every(t=>{
  const n=t.match(/^(?:lv\.?)?(\d+)级?$/)
  if(n)return e.lv===+n[1]
  if(/^\+\d+$/.test(t))return e.plus===Number(t)
  return s.includes(t)
 })
}
export function matching(p,d){
 const {filter=0,tier=0,sorting=0}=d
 const search=normalize(d.find||'').split(/\s+/).filter(Boolean)
 const eq=filter===7?p.equip.map(power):null
 const list=p.bag.filter(o=>{
  if(filter===6?!o.pin:filter===7?power(o)<=eq[o.slot]:filter&&o.slot!==filter-1)return false
  if(tier===6?o.relic==null:tier===7?!o.plus:tier&&o.tier!==tier-1)return false
  return match(p,o,search)
 })
 if(!sorting)return list
 const key=['','','id','lv','plus','tier'][sorting],cache=new Map()
 const rating=e=>{if(!cache.has(e))cache.set(e,power(e));return cache.get(e)}
 return list.sort((a,b)=>(key?b[key]-a[key]:0)||rating(b)-rating(a)||b.id-a.id)
}

