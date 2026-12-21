import {relics,notes} from './places.js'
import {examineAction} from './inspect.js'
import {finds} from './finds.js'
import {eligible,swordNote} from './notch.js'
import {region} from './valley.js'
import {frame,tile,act,atlas,keycap,esc} from './widgets.js'
import {media} from './paint.js'

const group=note=>note?notes:relics
const found=(p,n)=>n?p.post:p.visited
const leaf=o=>o.i+(o.type==='note'?12:0)
export const origin=i=>['scrapbook'+(1+Math.floor(i/4)),i%2,Math.floor(i%4/2)]
export function picture(index,cls=''){
 const [name,x,y]=origin(index)
 if(!media[name])return ''
 if(index===28)return '<div class="vignette '+cls+'" style="background-image:var(--scrapbook8);background-size:cover;background-position:center"></div>'
 return '<div class="vignette '+cls+'" style="--sheet:var(--'+name+');--x:'+x*100+'%;--y:'+y*100+'%"></div>'
}
export function openPage(d,p,touch=false){
 const o=d.o,n=o.type==='note',num=String(o.i+1).padStart(2,'0'),art=leaf(o)
 const c=found(p,n).length
 const prev=act('fold:-1','◀　上一页','',c<2?'disabled':'')
 const next=act('fold:1','下一页　▶','',c<2?'disabled':'')
 const button=act('read',d.review?'收好':n?'收藏信件':'记下线索','hot big')
 const seal=atlas('loot',14,45)
 const promise=!n&&o.i===9&&eligible(p)
 const inspect=(promise?act('carve',p.notched?'重温刻痕':'接过刻刀','mini trace-cut'):'')+(!n&&finds[o.i]?act('examine',(touch?'':keycap('T')+' ')+'拿近细看','mini lift-find'):'')
 return frame(d.review?'沿途画册':n?'散落的旧信':'调查　'+o.name,
 '<article class="folio letter-paper"><div class="left-leaf"><div class="tipped">'+picture(art)+'</div><div>'+region(o.x,o.z)+'<i>◆</i>'+(n?'旧邮路':'旅途见闻')+'　'+num+'</div></div>'+
 '<div class="right-leaf"><div class="dispatch">'+seal+'<span>'+(n?'收件人　·　旅人':'沿途手记')+'</span></div>'+
 '<h2>'+esc(o.title||o.name)+'</h2><p>'+esc(p.notched&&promise?swordNote(p):o.body)+'</p>'+
 '<div class="signature">'+(o.sign?'—— '+esc(o.sign):inspect)+'</div></div></article>'+
 '<div class="mid actions">'+(d.review?prev:'')+button+(d.review?next:'')+'</div>'+
 (d.review?'<span class="fold-hint">'+keycap('←')+' '+keycap('→')+' 翻页</span>':''),'folio-frame')
}
export function fold(d,p,dir){
 const n=d.o.type==='note',list=found(p,n)
 for(let j=1;j<=12;j++){
  const k=(d.o.i+j*dir+12)%12
  if(list.includes(k)){d.o=group(n)[k];return}
 }
}
export function albumPage(d,p){
 const n=d.kind===1,have=found(p,n),pieces=group(n)
 let cells=pieces.map(o=>{
  let title=have.includes(o.i)?o.title||o.name:region(o.x,o.z)
  const link=have.includes(o.i)?'sketch':'clue'
  return tile(link+':'+o.i,(link==='sketch'?picture(leaf(o)):'<div class="unseen">'+atlas('loot',n?14:15,34)+'</div>')+
    '<div><b>'+String(o.i+1).padStart(2,'0')+'</b>'+esc(title)+'</div>','stamp '+(link==='sketch'?'retrieved':'absent'))
 }).join('')
 return '<div class="index-head">'+act('leaf:0','手记　'+p.visited.length+' / 12',!n?'blue mini':'mini')+
  act('leaf:1','旧信　'+p.post.length+' / 12',n?'blue mini':'mini')+
  '<span class="dim small">点亮后翻阅原画　·　未发现的地方可标记</span></div><div class="spreads">'+cells+'</div>'
}
export function leafAction(app,op,i){
 const d=app.data,c=app.c,p=c.p
 if(op==='examine'||op==='lookAt'||op==='studySize')return examineAction(app,op,i)
 if(op==='fold'){fold(d,p,i);d.detail=0;if(!finds[d.o?.i])d.inspect=false;app.audio.ui('page');app.redraw();return true}
 if(op==='leaf'){d.kind=i;app.redraw();return true}
 if(op==='sketch'||op==='clue'){
  const n=d.kind===1,o=group(n)[i]
  if(!o)return true
  if(found(p,n).includes(i)){
   app.open('read',{o,returnTo:'log',backData:d,review:true})
  }else if(c.run)app.notify('先离开地下城，再标记旅途中的地点。')
  else{
   c.auto=o;app.close();app.notify('已标记「'+region(o.x,o.z)+'」的'+(n?'旧信。':'手记线索。'))
  }
  return true
 }
 return false
}
