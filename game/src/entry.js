import {channels} from './login.js'
import {act,face,motif,tile,frame,corners,skillIcon,esc,nameFor} from './widgets.js'
import {classes,newHero,skillName} from './book.js'
import {gates,region} from './valley.js'
import {seconds,style} from './math.js'
const locationName=p=>p.lodge?'榆铃旅馆':p.journey?gates[p.journey.id].name:region(p.x,p.z)
const menuTitle=(label,right='')=>'<div class="view-title"><div>'+label+'</div>'+right+'</div>'
export function slots(app){
 const list=app.vault.list()
 const items=list.map((p,i)=>{
  const seat='slot:'+i,info=p?'<h2>'+esc(p.name)+'</h2><span class="gold">'+nameFor(p)+'</span><small>'+(app.vault.temporary(i)?'本窗口副本':locationName(p))+'　·　'+seconds(p.played)+'</small>':
    '<h2>'+classes[i].name+'</h2><span>未创建　·　可换职业</span>'
  return '<div class="slot-card '+(app.slot===i?'selected ':'')+(p?'':'vacant')+'" data-seat="'+i+'">'+
    tile(seat,'','slot-stage','aria-label="'+(p?'进入 '+esc(p.name):'创建角色 '+(i+1))+'"')+
    '<div class="slot-board">'+corners+'<span class="slot-id">0'+(i+1)+'</span>'+
    tile(seat,info,'slot-face-btn')+
    act(seat,p?'进入游戏':'创建角色',p?'hot':'')+
    '<div class="slot-edit">'+(p?tile('export:'+i,'导出档案')+tile('remove:'+i,app.vault.temporary(i)?'放弃副本':'删除','down'):tile('import:'+i,'导入档案'))+'</div></div></div>'
 }).join('')
 const party='<span class="zone-chip">ch.0'+((app.channel||0)+1)+'　'+channels[app.channel||0].name+'</span>'+act('archive','素材导入')+act('tavernPose','换个姿势')+(list.some(Boolean)?act('groupPhoto','酒馆合影　F8','hot'):'')
 return '<div class="slots-scene">'+menuTitle('选择角色',party+act('title','返回标题'))+'<div class="slot-line" style="--seats:'+list.length+'">'+items+'</div><div class="slot-tip"><b>←　→</b>　选择角色　　 <b>Enter</b>　确认　　 ◆　　 '+(app.vault.warning||'角色保存在当前浏览器，换设备前请先导出档案。')+'</div></div>'
}
const heroArt=['rebel','brawler','hawk','selenite','oath']
const vocation=['SWORDSMAN','PUGILIST','GUNSLINGER','ARCANIST','BELL WARDEN']
const ratings=[[4,3,3,2],[3,4,5,1],[3,2,4,5],[5,1,2,4],[4,5,2,3]]
const grades=['威力','生存','连击','射程']
const handling=['容易','普通','普通','进阶','普通']
function figures(k){
 const traits=ratings[k].map((score,i)=>{
  const marks=Array.from({length:5},(_,v)=>'<i class="'+(v<score?'filled':'')+'"></i>').join('')
  return '<span title="'+grades[i]+' '+score+' / 5" aria-label="'+grades[i]+' '+score+' / 5">'+grades[i]+'<b>'+marks+'</b></span>'
 }).join('')
 return '<div class="career-stats">'+traits+'</div>'
}
export function creator(app){
 const k=app.k,c=classes[k],nm=app.nick??c.nickname
 const classic=!!window.localLibrary?.leaves
 let roster=classes.map((d,i)=>tile('class:'+i,face(i,65)+(i===k?motif('cyanFocus',0,66,'role-glow'):'')+'<div><b>'+d.name+'</b><span>'+d.weapon+'　·　'+['近战','近战','远程','远程','近战'][i]+'</span>'+(classic?'<em class="'+(i===0?'classic-badge':'classic-sub')+'">'+(i===0?'★ 60版高精度':'基础框架')+'</em>':'')+'</div>','class-entry '+(i===k?'on':''),'aria-pressed="'+(i===k)+'"')).join('')
 let p=newHero(k,c.nickname)
 const moves=[0,1,2,3,4].map(j=>tile('try:'+j,skillIcon(p,j,40),'try-attack','data-tip="skill:'+j+'" aria-label="试用'+skillName(p,j)+'"')).join('')
 const jobText=c.jobs.map((j,i)=>tile('try:5:'+(i+1),'<i style="color:'+style(j[4])+'">◆</i> '+j[0]+'<small>试放秘技 ▸</small><p>'+j[1]+'</p>','future','aria-label="试用'+j[3]+'"')).join('')+(classic&&k===0?'<div class="bm-trials">'+tile('try:1:1','试放 · 五段斩','bm-try')+tile('try:3:1','试放 · 拔刀斩','bm-try')+tile('try:5:1','试放 · 极·鬼剑术','bm-try')+'</div>':'')
 const painting='<div class="portrait-cut" aria-hidden="true" style="--cutout:var(--'+heroArt[k]+')"></div>'
 const heading='<div class="calling"><b>'+vocation[k]+'</b><strong aria-label="'+c.name+'">'+(motif('jobLetters',k,196,'job-letters')||c.name)+'</strong></div>'
 return '<div class="creation" data-k="'+k+'">'+painting+heading+menuTitle('创建角色',act('slots','选择角色')+act('title','返回标题'))+
  '<div class="class-grid">'+frame('选择职业','<div class="roster">'+roster+'</div><p class="roster-tip">◀　选择职业　▶</p>','class-book',false)+
  '<div class="mannequin"><div id="try-title"></div><div class="model-note">'+tile('turn:-1','◀')+'<span title="滚轮调整远近">拖动转身</span>'+tile('turn:1','▶')+tile('portrait',app.portrait>.01?'看全身':'看近景','show-pose','title="滚轮调整远近"')+tile('pose','换个姿势','show-pose')+tile('atelier','衣装染色','show-pose')+'</div></div>'+
  frame('职业特性','<div class="class-details"><b class="gold">'+c.trait+'<em>上手　'+handling[k]+'</em></b>'+figures(k)+'<p>'+c.info+'</p><div class="flex role-skills">'+moves+'</div><div class="try-caption">点击图标试招　·　X 普通连击</div><div class="chapter-rule">十八级转职</div>'+jobText+'<hr><div class="lore">'+c.lore+'</div></div>','class-text',false)+'</div>'+
  '<div class="create-box"><label for="nick">角色名字</label><input maxlength="10" id="nick" type="text" value="'+esc(nm)+'" spellcheck="false" autocomplete="off" placeholder="输入角色名">'+act('random','换一个','')+act('begin','直接进村','')+act('arrival','旅馆启程','hot big')+'</div></div>'
}

