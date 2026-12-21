import {keepsakes,skillName,unlock,keys,rankColor,jobName,statLabels,slotNames,bonus,slotsIcons,power,mpCost,cdFor,skillDescs,consumables} from './book.js'
import {displayCommand} from './commands.js'
import {artFor} from './arts.js'
import {adjective,potionInfo} from './campaign.js'
import {clamp} from './math.js'
import {media} from './paint.js'
export const $=s=>document.querySelector(s)
export const all=(s,root=document)=>[...root.querySelectorAll(s)]
export const text=(s,t)=>{const el=$(s);if(el&&el.textContent!==String(t))el.textContent=t??''}
export function esc(s){return (''+s).replace(/[<>&"']/g,x=>({'<':'&lt;','>':'&gt;','&':'&amp;','"':'&quot;',"'":'&#39;'}[x]))}
export function installUI(){
 const root=document.documentElement.style
 for(let k of ['typhoon','bestiary','scrapbook1','scrapbook2','scrapbook3','scrapbook4','scrapbook5','scrapbook6','scrapbook7','scrapbook8','portrait','portraits','errands','guild','heraldry','paths','townsfolk','civic','upland','seafarers','smalltide','bosses','keepsakes','weapons','armors','reunion','logo','splash','loot','moves','menu','medallion','brasswork','rebel','brawler','hawk','selenite','toll','bellart','oath','heroIcons','wood','lime','tiles','plate','fort','road','watch','flagstone','rune']){
  for(const prefix of ['','tiny-','mid-']){
   const key=prefix+k
   if(media[key])root.setProperty('--'+key,'url("'+media[key]+'")')
  }
 }
}
function swatch(name,x,y,size,cols,rows,extra,override){
 const source='var(--'+name+')',pos=x+'% '+y+'%',zoom=cols+'00% '+rows+'00%'
 const css=(suffix,value)=>override?'var(--'+override+suffix+','+value+')':value
 return '<i class="atlas '+extra+'" style="--s:'+size+'px;background-image:'+css('',source)+';background-position:'+css('pos',pos)+';background-size:'+css('size',zoom)+'"></i>'
}
export const atlas=(name,id,size=36,cols=4,rows=cols,extra='',override='')=>{
 const pixels=Number(size)*Math.min(2,window.devicePixelRatio||1)
 const prefix=pixels<=79?'tiny-':pixels<=206?'mid-':''
 if(prefix&&media[prefix+name])name=prefix+name
 const x=cols>1?id%cols/(cols-1)*100:0,y=rows>1?Math.floor(id/cols)/(rows-1)*100:0
 return swatch(name,x,y,size,cols,rows,extra,override)
}
// Percentage crops keep the same source pixels at the bottom bar's
// fractional scale, in the inventory and on the results screen.
export function motif(name,index=0,size=30,extra=''){
 const lib=window.localLibrary,f=lib?.leaves?.[name]?.frames[index],page=lib?.pages?.[f?.page]
 if(!page)return ''
 const uv=(v,n,dim)=>100*v/(dim-n)+'%'
 const style='--s:'+size+'px;--aspect:'+f.w+'/'+f.h+';background-image:var(--'+f.page+');background-size:'+(page.w/f.sw*100)+'% '+(page.h/f.sh*100)+'%;background-position:'+uv(f.u,f.sw,page.w)+' '+uv(f.v,f.sh,page.h)
 return '<i class="atlas token '+extra+'" style="'+style+'"></i>'
}
export const potionArt=(i,id,size)=>motif('consumable',i,size)||atlas('loot',id,size)
export const face=(id,size=54,letter=false)=>id===4?
 swatch((size<=64?'tiny-':size<=156?'mid-':'')+'toll',letter?89:15,0,size,3,2,'avatar','hero4'):atlas('portraits',id,size,2,2,'avatar','hero'+id)
export function playerMedal(p,size){
 if(p.k===0&&p.job&&media['bladePath'+p.job])return '<i class="atlas avatar blade-medal path'+p.job+'" style="--s:'+size+'px"></i>'
 return face(p.k,size)
}
export const pathFace=(k,j=1,size=156,cls='')=>k===0&&j&&media['bladePath'+j]?'<i class="atlas path-face blade-medal path'+j+' '+cls+'" style="--s:'+size+'px"></i>':k===4?atlas('toll',j+1,size,2,2,'path-face row-4 '+cls):atlas('paths',k*2+j-1,size,2,4,'path-face row-'+k+' '+cls)
export const npcFace=(id,size=168)=>atlas(id<6?'townsfolk':id<12?'civic':id<18?'upland':'seafarers',id%6,size,3,2,'avatar','npc'+id)
export const bossFace=(i,size=40)=>i===7?atlas('typhoon',0,size,2,2,'avatar','chief7'):atlas('bosses',i,size,3,3,'avatar','chief'+i)
export const monsterFace=(i,size=46)=>i>=18?atlas('typhoon',i-18,size,2,2):i>=11?bossFace(i-11,size):atlas('bestiary',i,size,4,3)
export const jewelIcon=(i,size=46)=>i===8?atlas('typhoon',3,size,2,2,'relic-art'):atlas('keepsakes',i,size,4,2,'relic-art')
export const icon=(id,size=24)=>atlas('menu',id,size)
export const keycap=k=>'<kbd>'+k+'</kbd>'
export function skillIcon(p,i,size=40){
 if(p.k===4&&i<=5)return i===5&&!p.job?icon(14,size):atlas('bellart',i===5?p.job+4:i,size)
 if(i<4)return atlas('heroIcons',4*p.k+i,size)
 if(i===4)return atlas('moves',p.k,size)
 if(i===5)return p.job?atlas('moves',4*(1+p.job)+p.k,size):icon(14,size)
 if(i===6)return atlas('moves',6,size)
 return atlas('moves',7,size)
}
export function gearIcon(e,k,size=46){
 if(!e)return ''
 const pic=e.tier===3?(e.slot?slotsIcons[e.slot]:k):(e.slot?e.slot-1:k)*4+(e.tier===4?3:e.tier)
 const sheet=e.tier===3?'loot':e.slot?'armors':'weapons'
 const block=e.relic==null&&(e.slot||k===0)?motif('pack'+e.slot,e.tier,size):''
 const body=block||(!e.slot&&k===4?atlas('bellart',8+e.tier,size):e.relic==null?atlas(sheet,pic,size):jewelIcon(e.relic,size))
 return '<span class="item-pic rank'+e.tier+'" style="--q:'+rankColor(e.tier)+'">'+body+(e.plus?'<b>+'+e.plus+'</b>':'')+(e.pin?'<em>◆</em>':'')+'</span>'
}
export function inscription(e){
 const r=keepsakes[e?.relic]
 if(!r)return ''
 return '<p class="inscription"><b>◆ '+r.title+'</b>　'+r.text+'</p>'
}
export function label(e){
 return e?'<b style="color:'+rankColor(e.tier)+'">'+esc(adjective(e))+'</b>':'<span class="dim">未装备</span>'
}
export const corners='<u class="corner tl"></u><u class="corner tr"></u><u class="corner bl"></u><u class="corner br"></u>'
export const act=(key,label,cls='',more='')=>'<button type="button" class="btn '+cls+'" data-do="'+key+'" '+more+'>'+label+'</button>'
export const tile=(key,label,cls='',more='')=>'<button type="button" class="flat '+cls+'" data-do="'+key+'" '+more+'>'+label+'</button>'
export function frame(title,body,cls='',close=true){
 return '<section class="frame '+cls+'">'+corners+'<header class="titlebar"><i></i><strong>'+title+'</strong><i></i></header>'+(close?tile('close','×','close','aria-label="关闭"'):'')+body+'</section>'
}
export const cash=p=>'<span class="funds">'+atlas('loot',15,21)+p.gold+'<i></i>'+atlas('loot',11,21)+p.ore+'</span>'
export const meter=(ratio,c,v='')=>'<div class="meter"><div style="width:'+clamp(ratio)*100+'%;background:'+c+'"></div><span>'+v+'</span></div>'
export function statistics(e,compare=null){
 if(!e)return ''
 const b=bonus(e),q=bonus(compare),all=Object.keys({...b,...q})
 return all.map(k=>{
  const a=b[k]||0,change=a-(q[k]||0)
  const dx=compare&&change?'<em class="'+(change>0?'up':'down')+'">'+(change>0?'▲':'▼')+Math.abs(change)+'</em>':''
  return '<div class="attr"><span>'+statLabels[k]+'</span><strong>+'+a+(['crit','speed','haste'].includes(k)?'%':'')+'</strong>'+dx+'</div>'
 }).join('')
}
export function skillsTip(p,i,touch=false){
 if(i>=6)return '<strong>'+(i===6?'武器修习':'坚韧体魄')+'</strong><p>'+(i===6?'每级额外提高 4.2% 攻击。':'每级额外提高 6.4% 生命上限。')+'</p>'
 let learned=p.skill[i]
 let costs=i===4?'斗志 60':mpCost[i]+' MP'
 let desc=i===5?(p.job?artFor(p)[1]+' 施放时无敌。':'完成转职后解锁专属秘技。'):skillDescs[p.k][i]
 if(p.k===0&&p.job===1&&globalThis.localLibrary?.blade){
  if(i===1)desc='剑魂专属：化三段斩为高速五段连续突刺斩，末段挑空敌人，可强制中断衔接技能。'
  if(i===3)desc='剑魂招牌技：短暂蓄势后挥出大范围环形剑光斩击周围所有敌人，强力破甲并造成剧烈顿帧。'
 }
 if(p.k===4&&i===0)desc+=' 命中三拍蓄满钟音，接技能可震伤敌人并治疗自己和附近的伙伴。'
 return '<strong>'+keycap(touch?i+1:keys[i])+' '+skillName(p,i)+'</strong>　'+(learned?'Lv.'+learned:'Lv.'+unlock[i]+' 学习')+'<p>'+desc+'</p><div class="cyan">'+costs+'　冷却 '+cdFor(p,i).toFixed(1)+' 秒</div>'+(i&&!touch?'<div class="gesture-tip">指令　<b>'+displayCommand(i)+'</b>　冷却 −8%</div>':'')
}
export const potionTip=(p,i)=>{
 const q=potionInfo(p,i)
 return '<strong>'+consumables[i]+'</strong><p>'+(i===2?'脱战后回到最近使用的驿灯。':(q.hp?'恢复 '+q.hp+' 生命　':'')+(q.mp?'恢复 '+q.mp+' 魔力':'')+(i!==1?' 和食物共享生命恢复冷却。':''))+'</p>'
}
export function equipmentTip(p,e){
 if(!e)return ''
 return label(e)+'<p class="dim">Lv.'+e.lv+'　'+slotNames[e.slot]+'　评分 '+power(e)+'</p>'+statistics(e,p.equip[e.slot]||null)+inscription(e)
}
export function rewardText(q){
 const a=[]
 if(q.xp)a.push('经验 +'+q.xp)
 if(q.to)a.push('至少升至 '+q.to+' 级')
 if(q.gold)a.push('金币 ×'+q.gold)
 if(q.ore)a.push('矿石 ×'+q.ore)
 if(q.gear)a.push('<b style="color:'+rankColor(q.gear[1])+'">'+['普通','精良','稀有','远古','传说'][q.gear[1]]+slotNames[q.gear[0]]+'</b>')
 if(q.pots)a.push('药剂补给')
 return a.join('　')
}
export const nameFor=p=>'Lv.'+p.lv+'　'+jobName(p)

