// All user media stays in this browser. No handles to the original directory are retained.
import {act,tile,esc,corners} from './widgets.js'
import {classes} from './book.js'
import {gates,npcs} from './valley.js'
import {media} from './paint.js'
import {songs,alternate} from './scores.js'

const tracks=[
 ['title','登录','intro'],['choose','选择角色','characterselectstage character_stage character_select'],['inn','榆铃旅馆','gate_old gate seria_gate seria_gate_old gran_seria'],
 ['village','榆铃村','forest_town elven_guard_old elven_guard elvengard_old elvengard'],['shop','商店','sera_shop'],['forest','林道','forest01_old forest01_new forest01 forest02_old forest02'],['practice','演武场','tutorial'],['mooring','夜港','westcoast'],['firstroad','出村的路','elven_guard_old elven_guard elvengard_old elvengard'],
 ['city','风炉城','hendonmyre_old hendonmyre hendonmyre_new hendon_cityhall'],['night','夜行','forest02_old forest02'],['haven','潮灯港','westcoast_old westcoast'],['keep','铸钟遗址','skycastle'],['dungeon','其余地下城','forest02 forest01_new'],['boss','其余领主战','skycastle_boss'],
 ...['mirkwood mirkwood_old forest01_old forest01','forest02_old forest02 forest01_new','grakkarak_new grakkarak','hall_of_doll','draconian_tower','skycastle','',''].flatMap((v,i)=>[
  ['path'+i,gates[i].name,v],['lord'+i,gates[i].name+' · 领主',i===0?'mirkwood_boss forest01_boss':i===1?'forest02_boss mirkwood_boss':i===2?'grakkarak_new_boss grakkarak_boss':v?v+'_boss':'']
 ])
]
const noises=[
 ['roar','领主登场'],['growl','怪物低吼'],['blade','挥剑'],['cut','斩击命中'],['shear','强制衔接'],['thump','重击'],['clang','金属碰撞'],['fist','拳脚命中'],['gun','开火'],['rune','咏唱'],['mallet','战锤'],['grunt','发力'],['step','脚步'],['swish','闪避'],['thunder','落雷'],['click','点击'],['ding','金币'],['level','升级'],['victory','通关'],['gate','进入地下城']
].map(([v,l])=>[v,l,v])
const album=window.localLibrary
for(const cue of album?.effects||[])if(!noises.some(([k])=>k===cue.key))noises.push([cue.key,cue.title,cue.key])
const cut=['rebel','brawler','hawk','selenite','oath']
const graphics=[['ironfront','登录背景'],['bellhost','洛笺 · 对话立绘'],['ferrite','铁卢 · 对话立绘'],['marchatlas','地下城地图'],...classes.flatMap(({name},i)=>[['hero'+i,name+' · 头像'],[cut[i],name+' · 立绘']]),
 ...[...new Map(npcs.map(n=>[n.look,n.name]))].map(([i,s])=>['npc'+i,s+' · 对话像']),...gates.map((g,i)=>['chief'+i,g.name+' · 领主'])]
const groups=[tracks,noises,graphics]
const index=new Map(groups.flatMap((g,i)=>g.map(([id,label])=>[id,{label,kind:i}])))
const images='.png,.jpg,.jpeg,.webp',sound='.ogg,.oga,.mp3,.wav,.m4a,.opus,.flac'
const root=()=>document.documentElement.style
// A metadata probe avoids retaining a decoded stereo buffer for each BGM.
async function probeMusic(blob){
 const element=document.createElement('audio'),url=URL.createObjectURL(blob)
 try{
  const duration=await new Promise((resolve,reject)=>{
   const timeout=setTimeout(()=>fail(),9000)
   const fail=()=>{clearTimeout(timeout);reject(Error('无法播放此音频'))}
   element.onerror=fail
   element.onloadeddata=()=>{clearTimeout(timeout);resolve(element.duration)}
   element.preload='auto';element.src=url
  })
  if(!Number.isFinite(duration)||duration<=0||duration>420)throw Error('文件时长不合适')
 }finally{
  element.onloadeddata=element.onerror=null; element.removeAttribute('src');element.load()
  URL.revokeObjectURL(url)
 }
}
const openLibrary=()=>new Promise(resolve=>{
 let settled=false
 const done=x=>{if(!settled){settled=true;resolve(x)}else x?.close()}
 try{
  const req=indexedDB.open('windward.studio',1)
  req.onupgradeneeded=()=>req.result.createObjectStore('items',{keyPath:'id'})
  req.onblocked=req.onerror=()=>done(null)
  req.onsuccess=()=>done(req.result)
  setTimeout(()=>done(null),3000)
 }catch{done(null)}
})
const dbAction=(db,method,object)=>new Promise((resolve,reject)=>{
 if(!db){reject(new Error('临时'));return}
 const tx=db.transaction('items',method==='getAll'?'readonly':'readwrite')
 const req=tx.objectStore('items')[method](object)
 tx.oncomplete=()=>resolve(req.result)
 tx.onabort=tx.onerror=()=>reject(new Error('浏览器未保存文件'))
})
const stem=file=>file.name.split('.').slice(0,-1).join('.').toLowerCase()
function kindOf(file){
 const suffix='.'+file.name.toLowerCase().split('.').pop()
 if(images.split(',').includes(suffix))return 2
 if(sound.split(',').includes(suffix))return 0
 return -1
}

export class MediaDesk{
 constructor(app){
  this.app=app;this.files=new Map();this.urls=new Map()
  this.tab=0;this.dialog=null;this.inventory=[];this.extra=[]
  app.audio.onUnreadable=(id,file)=>{
   if(this.files.get(id)!==file)return
   this.report('未能解码 '+file.name+'，正在使用内置音乐。可选其它文件替换。')
   for(const row of this.inventory)if(row.name===file.name)row.issue='解码失败'
   if(this.dialog)this.paint()
  }
  this.notice='本机文件只保存在当前浏览器。切换电脑时，请重新选择文件。'
  this.images=new Map();this.factory=new Map();this.records=[]
  if(album)this.install(album,window.packed)
  this.builtin=false
  try{this.builtin=localStorage.getItem('guifeng.wake.02:builtinAudio')==='1'}catch{/* session only */}
  this.app.audio.external=this.builtin?new Map():this.files
  this.app.audio.onTrack=()=>this.describe()

 }
 install(lib,packed){
  const byName=new Map()
  for(const {id,name} of lib.songs){
   const blob=packed[id]
   if(!blob)continue
   const file=new File([blob],name,{type:'audio/ogg'})
   this.records.push(file)
   byName.set(stem(file),file)
   this.inventory.push({name})
  }
  for(const f of lib.skipped)this.inventory.push({name:f.name,issue:'文件不完整 · '+f.bytes+' 字节'})
  for(const [id,,aliases] of tracks){
   const file=[id,...aliases.split(' ')].map(a=>byName.get(a.toLowerCase())).find(Boolean)
   if(file)this.factory.set(id,{id,name:file.name,blob:file,source:'music'})
  }
  for(const info of lib.effects){
   if(packed[info.id])this.factory.set(info.key,{...info,id:info.key,blob:packed[info.id],source:'effect'})
  }
  for(const [key,f] of this.factory)this.files.set(key,f)
  this.extra=this.records
  this.stock=this.inventory.slice()
  this.notice='已载入 '+this.records.length+' 首原曲、'+lib.effects.length+' 条音效与对白。可试听或换曲，「还原」恢复本版配乐。'
  for(const key of [...lib.pictures.map(o=>o.key),'granAtlas',...Object.keys(lib.pages||{})])if(media[key])root().setProperty('--'+key,'url("'+media[key]+'")')
  document.documentElement.classList.add('album-ready')
 }
 get badge(){
  if(this.records.length)return this.builtin?'正在用内置配乐 · 切换':'曲库　'+this.records.length+' 首原曲'
  return this.files.size?(this.builtin?'已存 '+this.files.size+' 项 · 内置音频':'已接入 '+this.files.size+' 项'):'选择素材目录'
 }
 init(){
  for(const key of ['ironfront','marchatlas','emberhall','windletter','oathwood','ferrite','bellhost','riftcards'])if(media[key])root().setProperty('--'+key,'url("'+media[key]+'")')
  if(album){
   for(let i=0;i<5;i++)this.styleRole(i)
  }
  if(album)this.setGuest()
  else if(media.bellhost){
   root().setProperty('--npc0','var(--bellhost)')
   root().setProperty('--npc0pos','47% 2%')
   root().setProperty('--npc0size','159% auto')
  }
  this.ready=this.load()
 }
 setGuest(){
  if(this.files.has('npc0')||!media.hostSheet)return
  root().setProperty('--npc0','var(--guestFace0,var(--bellhost))')
  root().setProperty('--npc0pos','50% 27%')
  root().setProperty('--npc0size','178% auto')
 }
 styleRole(i){
  const key='profession'+i
  if(!media[key])return
  const face=['57% 25%','55% 10%','16% 8%','37% 16%','40% 17%'][i]
  const scale=['350%','331%','376%','298%','340%'][i]
  if(!this.files.has('hero'+i)){
   root().setProperty('--hero'+i,'var(--'+key+')')
   root().setProperty('--hero'+i+'pos',face)
   root().setProperty('--hero'+i+'size',scale+' auto')
  }
  if(!this.files.has(cut[i]))root().setProperty('--'+cut[i],'var(--'+key+')')
 }
 async load(){
  this.db=await openLibrary()
  if(this.db){
   try{
    const rows=await dbAction(this.db,'getAll')
    for(const f of rows)if(index.has(f.id)&&f.blob instanceof Blob)this.attach(f)
    if(rows.length)this.refreshSound()
    this.db.onversionchange=()=>{this.db.close();this.db=null}
   }catch{this.db=null}
  }
  if(!this.db)this.notice='当前浏览器无法保存自选替换。关闭后恢复原先配乐。'
  this.updateCount()
  if(this.dialog)this.paint()
 }
 attach(f){
  const {id}=f
  if(this.urls.has(id)){URL.revokeObjectURL(this.urls.get(id));this.urls.delete(id)}
  if(f.blob){f.kind=index.get(id)?.kind;this.files.set(id,f)}
  else if(this.factory.has(id))this.files.set(id,this.factory.get(id))
  else this.files.delete(id)
  if(id==='bellhost')document.documentElement.classList.toggle('custom-guest',!!f.blob)
  if(index.get(id)?.kind===2){
   this.images.delete(id)
   let url=media[id]
   if(f.blob){url=URL.createObjectURL(f.blob);this.urls.set(id,url)}
   if(f.blob&&id.startsWith('chief')){
    const pic=new Image();pic.src=url
    pic.decode().then(()=>{if(this.urls.get(id)===url)this.images.set(id,pic)}).catch(()=>{})
   }
   if(url)root().setProperty('--'+id,'url("'+url+'")')
   else root().removeProperty('--'+id)
   for(const [suffix,value] of [['pos','50% 35%'],['size','cover']]){
    if(url)root().setProperty('--'+id+suffix,value)
    else root().removeProperty('--'+id+suffix)
   }
  }
 }
 refreshSound(){
  const a=this.app.audio
  if(!a.ctx)return
  if(a.sourceFile!==a.external.get(a.preview||a.song))a.play(a.song,true)
  a.refreshSamples()
 }
 chooseAudio(builtin){
  this.stop();this.app.audio.endLine()
  this.builtin=builtin
  this.app.audio.external=builtin?new Map():this.files
  try{localStorage.setItem('guifeng.wake.02:builtinAudio',builtin?'1':'0')}catch{/* session only */}
  this.refreshSound();this.updateCount()
 }
 get listening(){
  const a=this.app.audio,id=a.current||a.song
  if(!a.ctx)return '点击后开启声音'
  const f=a.streaming?a.sourceFile:null
  const name=f?.name||songs[alternate[id]||id]?.name||'配乐'
  const live=f?.source==='music'?'原曲':'本地'
  return (!a.music||!a.master?'静音':f?a.player?live:'载入':'内置')+'　'+name
 }
 describe(){
  for(const el of document.querySelectorAll('[data-playing]'))el.textContent=this.listening
  const title=document.getElementById('title-music')
  if(title)title.textContent=this.app.audio.ctx?'♫　'+this.listening:'▶　播放登录曲'
 }
 scene(key){
  const app=this.app,c=app.c
  if(app.modal==='concert'||app.modal==='ending')return key
  if(this.builtin)return c.lodge?'inn':c.run?.id===0&&key==='dungeon'?'grove':key
  if(['shop','forge','stall'].includes(app.modal)&&this.files.has('shop'))return 'shop'
  if(c.lodge)return 'inn'
  if(c.match?.practice&&this.files.has('practice'))return 'practice'
  if(key==='forest'&&!c.run&&!c.match&&c.a.z>93&&this.files.has('firstroad'))return 'firstroad'
  if(!c.run)return key
  const forest=c.run.gran
  const id=forest==null?c.run.id:forest===5||forest===6?2:forest>=2&&key!=='boss'?1:0,target=(key==='boss'?'lord':'path')+id
  if(this.files.has(target))return target
  if(key==='dungeon'&&id===0&&!this.files.has('dungeon'))return 'grove'
  return key
 }
 updateCount(){
  const sign=document.querySelector('#tape-count')
  if(sign)sign.textContent=this.badge
  this.describe()
 }
 open(choose=false){
  if(this.dialog)return
  this.app.audio.endLine()
  this.dialog=document.createElement('section')
  this.dialog.className='sound-booth';this.dialog.setAttribute('role','dialog');this.dialog.setAttribute('aria-modal','true')
  this.dialog.setAttribute('aria-label','素材导入')
  this.app.box.append(this.dialog)
  this.app.ui.inert=true
  this.app.audio.ui('open')
  if(this.files.size)choose=false
  if(choose)this.tab=0
  this.paint()
  if(choose)this.click('readMusic')
 }
 close(){
  if(!this.dialog)return
  this.stop()
  this.dialog.remove();this.dialog=null;this.app.ui.inert=false;this.extra=this.records;this.tab=0;this.updateCount()
 }
 stop(){
  if(!this.testing)return
  const {node,id}=this.testing
  if(node)try{node.stop()}catch{/* already silent */}
  this.testing=null
  this.app.audio.preview=null
  this.app.audio.play(this.app.audio.song,true)
  const b=this.dialog?.querySelector('[data-do="listen:'+id+'"]')
  if(b)b.textContent='试听'
 }
 async audition(id){
  const same=this.testing?.id===id
  this.stop()
  if(same)return
  const a=this.app.audio
  a.start()
  if(!a.ctx)return this.report('声音不可用，请检查浏览器的声音设置。')
  const state=this.testing={id}
  const button=this.dialog.querySelector('[data-do="listen:'+id+'"]')
  if(button)button.textContent='停止'
  const effect=index.get(id).kind===1
  const item=this.files.get(id)
  if(!effect){
   a.preview=id;a.play(a.song,true)
   this.report('正在试听　'+(item?.name||songs[alternate[id]||id]?.name||'内置配乐')+'　·　关闭面板后返回原来的配乐。')
   return
  }
  if(!item){
   a.ui(id)
   this.testing=null
   if(button)button.textContent='试听'
   return
  }
  try{
   const buf=await a.ctx.decodeAudioData(await item.blob.arrayBuffer())
   if(state!==this.testing)return
   const node=state.node=a.ctx.createBufferSource()
   node.buffer=buf;node.connect(a.sound)
   node.onended=()=>{if(this.testing===state){this.testing=null;if(button)button.textContent='试听'}}
   node.start()
  }catch{this.stop();this.report('此浏览器无法播放该文件。')}
 }
 report(msg){
  this.notice=msg
  const el=this.dialog?.querySelector('.desk-status')
  if(el)el.textContent=msg
 }
 paint(){
  if(!this.dialog)return
  const isImage=this.tab===2,prev=this.dialog.querySelector('.record-list')?.scrollTop||0
  const report=this.tab===3,gallery=this.tab===4&&album
  const list=gallery?this.albumView():report?this.summary():groups[this.tab].map(([id,name])=>{
   const f=this.files.get(id),user=f?.name
   const d=user||(this.tab===0?songs[alternate[id]||id]?.name:null)||'内置'
   const extra=this.extra?.length&&this.tab===0?'<select class="other-track" aria-label="'+esc(name)+'曲库" data-track="'+id+'"><option value="">换曲</option>'+this.extra.map((file,i)=>'<option value="'+i+'">'+esc(file.name)+'</option>').join('')+'</select>':''
   const thumb=isImage&&this.urls.has(id)?'<i class="desk-thumb" style="background-image:var(--'+id+')"></i>':''
   return '<div class="record-item '+(f?'recorded':'')+'"><b>'+name+'</b><span title="'+esc(d)+'">'+esc(d)+'</span>'+thumb+extra+
   (!isImage?tile('listen:'+id,this.testing?.id===id?'停止':'试听','tiny-link'):'')+act('assign:'+id,user?'替换':'选择')+
    tile('eraseMedia:'+id,'还原','tiny-link',f&&this.factory.get(id)!==f?'':'disabled')+'</div>'
  }).join('')
  const intro=gallery?'选一张画，再点「试听」听对应场景的音乐。人物动作和场景均取自你提供的图包。':album&&!isImage?(report?'查看当前曲目、音效出处和跳过的文件。':this.tab===0?'音乐随场景切换。试听时临时盖过当前配乐，完成后回到游戏。':'战斗、界面与对白按场景触发。可用不超过 12 秒的音频单独替换。'):report?'按文件名核对当前用途。只识别独立音频，资源包、回放和字体不会导入。':this.tab===0?'选素材总目录或 Music 文件夹即可。保留已选曲目，仅读取独立音频。':isImage?'头像建议用正方形，立绘请用透明底全身像。支持 PNG、JPG、WebP。':'选单个音效配给动作。支持 OGG、WAV、MP3 等，时长不超过 12 秒。'
  const audioButton=!isImage&&[...this.files.keys()].some(k=>index.get(k).kind!==2)?tile('switchAudio',this.builtin?(album?'启用原曲和音效':'启用导入音频'):'切回内置音频','change-audio'):''
  this.dialog.innerHTML='<article class="sound-ledger'+(gallery?' has-folio':'')+'">'+corners+'<header><strong>'+(album?'本地曲库':'素材导入')+'</strong><span data-playing>'+esc(this.listening)+'</span>'+tile('shelfExit','×','quit-ledger','aria-label="关闭"')+'</header>'+
   '<nav>'+['背景音乐','动作音效','人物与场景','导入清单',...(album?['原画册']:[])].map((name,j)=>act('mediaTab:'+j,name,this.tab===j?'hot':'' )).join('')+'</nav>'+
   '<p>'+intro+'</p><div class="record-list">'+list+'</div><aside class="desk-status" aria-live="polite">'+esc(this.notice)+'</aside>'+
   '<footer>'+(gallery?'<span class="art-count">'+album.pictures.length+' 张单图　'+Object.values(album.pages||{}).reduce((n,q)=>n+q.count,0)+' 个图集切片</span>':!isImage?act('readMusic','选择素材目录','hot')+act('looseMusic','多选音频'):'<span>替换仅影响屏幕上的图像，三维模型保留。</span>')+
   audioButton+'<small>'+(gallery?'':this.files.size+' 项在用')+'</small>'+act('shelfExit','完成')+'</footer>'+
   '<input id="desk-picker" hidden type="file"></article>'
  this.dialog.querySelector('.record-list').scrollTop=prev
  for(const select of this.dialog.querySelectorAll('[data-track]'))select.onchange=e=>{
   e.stopPropagation()
   if(e.target.value!=='')this.receive([this.extra[+e.target.value]],e.target.dataset.track)
  }
 }
 albumView(){
  const order=['hostSheet','roomSource','hostVisitor','hostStand','tauBadge','groveDepth','groveTrunks','entryVillage','crestForest','entryForest','edgeline','campSource']
  const rank=({key})=>order.includes(key)?order.indexOf(key):key.startsWith('profession')?12:key.startsWith('letter')?14:13
  const pages=album.pictures.slice().sort((a,b)=>rank(a)-rank(b))
  const info=pages.find(o=>o.key===this.artKey)||pages[0]
  const {key,title,pack,entry,frame}=info
  const topic=key.startsWith('profession')?'choose':key.startsWith('letter')?'lord0':key.startsWith('host')?'inn':({
   tauBadge:'lord0',roomSource:'inn',edgeline:'village',campSource:'choose',entryForest:'forest',entryVillage:'city',crestForest:'title'
  })[key]||'path0'
  const image=o=>o.key==='hostSheet'&&media.guestFace0?'guestFace0':o.key
  const stamps=pages.map(o=>'<button data-do="artPick:'+o.key+'" class="art-pick'+(o===info?' selected':'')+'" aria-pressed="'+(o===info)+'"><i style="background-image:var(--'+image(o)+')"></i><span>'+esc(o.title)+'</span></button>').join('')
  const place=key.startsWith('host')?'roomSource':key==='tauBadge'||key.startsWith('forest')?'groveTrunks':key.startsWith('profession')?'entryForest':''
  const source=key==='hostSheet'?'分层立绘':info.w+' × '+info.h
  return '<section class="art-book"><div class="art-index">'+stamps+'</div><div class="art-page">'+
   '<div class="art-preview art-'+key+'" style="--picture:var(--'+image(info)+');--scenery:'+(place?'var(--'+place+')':'none')+'"><i></i></div>'+
   '<div class="art-details"><strong>'+esc(title)+'</strong><span>'+esc(source)+'</span>'+tile('listen:'+topic,this.testing?.id===topic?'停止':'试听','btn hot')+'</div>'+
   '<small>'+esc(pack)+'　·　'+entry+' / '+frame+'</small></div></section>'
 }
 summary(){
  const used=new Map()
  for(const [key,f] of this.files){
   if(index.get(key).kind===2)continue
   if(!used.has(f.name))used.set(f.name,[])
   used.get(f.name).push(index.get(key).label)
  }
  const entries=[...this.inventory]
  for(const record of this.stock||[])if(!entries.some(t=>t.name===record.name))entries.push(record)
  for(const name of used.keys())if(!entries.some(r=>r.name===name))entries.push({name})
  if(!entries.length)return '<div class="import-empty">点下方「选择素材目录」，选择素材总目录或 Music 文件夹。<br>导入后可在这里查看对应场景与跳过的文件。</div>'
  return entries.map(({name,issue})=>{
   const labels=used.get(name)
   const state=issue?'bad':labels?'used':'spare'
   const context=issue||labels?.join('、')||(this.extra.some(f=>f.name===name)?'未匹配，可在背景音乐中换曲':'未匹配，重新选择文件即可指定')
   return '<div class="import-row '+state+'"><b>'+esc(name)+'</b><span>'+esc(context)+'</span></div>'
  }).join('')
 }
 click(op,s){
  if(op==='shelfExit')return this.close()
  if(this.pending)return
  if(op==='switchAudio'){
   this.chooseAudio(!this.builtin)
   this.report(this.builtin?'已切回内置配乐和音效。导入内容保留，可随时启用。':'已启用导入音频。未替换的位置使用内置配乐和音效。')
   this.paint();return
  }
  if(op==='artPick'&&this.tab===4){
   const top=this.dialog.querySelector('.art-index')?.scrollTop||0
   this.stop();this.artKey=s;this.paint()
   this.dialog.querySelector('.art-index').scrollTop=top
   const button=this.dialog.querySelector('.art-pick.selected')
   button?.focus({preventScroll:true})
   this.report('已翻到「'+button?.textContent+'」。点击试听，关闭画册后回到游戏音乐。')
   return
  }
  if(op==='listen'){
   if(this.builtin&&this.files.has(s)){this.report('当前使用内置音频。点击下方「启用导入音频」后可试听这份文件。');return}
   this.audition(s);return
  }
  if(op==='mediaTab'){
   this.stop();this.tab=Number(s);this.paint();this.dialog.querySelector('.record-list').scrollTop=0
  }
  if(op==='eraseMedia'&&index.has(s)){this.remove(s);return}
  if(['assign','readMusic','looseMusic'].includes(op)){
   const picker=this.dialog.querySelector('#desk-picker')
   picker.value=''
   picker.multiple=op!=='assign'
   picker.toggleAttribute('webkitdirectory',op==='readMusic')
   picker.accept=op==='assign'&&index.get(s)?.kind===2?images:sound
   picker.onchange=e=>{e.stopPropagation();this.receive([...picker.files],s)}
   picker.click()
  }
 }
 async remove(id){
  this.stop();this.pending=true
  await this.ready
  try{
   if(this.db)await dbAction(this.db,'delete',id)
   this.attach({id})
   if(album)for(let i=0;i<5;i++)this.styleRole(i)
   if(album&&id==='npc0')this.setGuest()
   else if(id==='npc0'&&media.bellhost){
    root().setProperty('--npc0','var(--bellhost)')
    root().setProperty('--npc0pos','47% 2%')
    root().setProperty('--npc0size','159% auto')
   }
   this.refreshSound()
   this.report('已还原　'+index.get(id).label)
  }catch{this.report('还原失败，请重试。')}
  this.pending=false;this.paint()
 }
 async check(file,id,verified=false){
  const kind=index.get(id)?.kind
  if(kindOf(file)!==(kind===2?2:0))throw Error('格式不支持')
  if(file.size<32)throw Error('文件不完整')
  if(file.size>([24,3,12][kind])*1048576)throw Error('文件过大')
  if(kind===2){
   const pic=await createImageBitmap(file).catch(()=>{throw Error('图片损坏或格式无法识别')})
   const ok=pic.width*pic.height<=16777216&&pic.width>16&&pic.height>16;pic.close()
   if(!ok)throw Error('图像尺寸不合适')
  }else{
   const audio=this.app.audio
   audio.start()
   if(!audio.ctx)throw Error('浏览器声音不可用')
   if(kind===0){if(!verified)await probeMusic(file)}
   else {
   const buffer=await audio.ctx.decodeAudioData(await file.arrayBuffer()).catch(()=>{throw Error('音频损坏或格式无法识别')})
   if(buffer.duration>12)throw Error('音效不能超过 12 秒')
   }
  }
  // Copy only the selected data, never a possibly transient filesystem handle.
  return {id,name:file.name,blob:new Blob([await file.arrayBuffer()],{type:file.type})}
 }
 async receive(files,id){
  if(this.pending||!files.length)return
  this.stop();this.pending=true
  await this.ready
  if(!id){
   const all=files.filter(f=>kindOf(f)===0).sort((a,b)=>a.name.localeCompare(b.name))
   const usable=[],byName=new Map()
   const incomplete=all.filter(f=>f.size<32).length
   this.inventory=[]
   for(const file of all){
    const row={name:file.name}
    this.inventory.push(row)
    if(file.size<32){row.issue='文件不完整 · '+file.size+' 字节';continue}
    if(file.size>24*1048576){row.issue='文件超过 24 MB';continue}
    if(usable.length>=96){row.issue='超过单次曲库容量，可单独选取';continue}
    usable.push([file,row])
   }
   let at=0
   const check=async()=>{
    while(at<usable.length){
     const [file,row]=usable[at++]
     this.report('正在核对　'+at+' / '+usable.length+'　'+file.name)
     try{await probeMusic(file)}catch(e){row.issue=e.message}
    }
   }
   await Promise.all([check(),check(),check()])
   this.extra=[]
   for(const [f,row] of usable){
    if(row.issue)continue
    if(byName.has(stem(f))){row.issue='同名文件，可单独选取';continue}
    this.extra.push(f);byName.set(stem(f),f)
   }
   const plan=[]
   for(const [key,,aliases] of [...tracks,...noises]){
    if(this.files.has(key)&&this.factory.get(key)!==this.files.get(key))continue
    const candidate=[key,...aliases.split(' ').filter(Boolean)].map(v=>byName.get(v.toLowerCase())).find(Boolean)
    if(candidate)plan.push([candidate,key])
   }
   if(!all.length)this.report('没找到独立音频，请选含有 OGG、MP3 或 WAV 的目录。')
   else {
    await this.batch(plan,incomplete)
    const bad=this.inventory.filter(r=>r.issue).length-incomplete
    this.report(this.notice+(bad?'　·　另跳过 '+bad+' 个文件':'')+(this.extra.length?'　·　可从 '+this.extra.length+' 个文件换曲。':'')+' 详见导入清单。')
   }
  }else await this.batch([[files[0],id]],0,true)
  if(!this.dialog)this.extra=this.records
  else if(this.extra!==this.records)for(const file of this.records)if(!this.extra.some(q=>q.name===file.name))this.extra.push(file)
  this.pending=false;this.updateCount();this.paint()
 }
 async batch(plan,tiny,single=false){
  let count=0,failed=0,temporary=false,issue=''
  for(const [f,key] of plan){
   this.report('检查中　'+(count+failed+1)+' / '+plan.length+'　'+f.name)
   try{
    const row=await this.check(f,key,!single)
    try{await dbAction(this.db,'put',row)}catch{temporary=true}
    this.attach(row);count++
   }catch(e){issue=e.message;failed++}
  }
  if(count)this.refreshSound()
  const msg=single?(failed?'导入失败　'+issue:'已换用　'+plan[0][0].name):
   (plan.length?'已匹配 '+count+' 项':'未找到可自动匹配的空位，可点「选择」逐项指定')+(tiny?'　·　跳过 '+tiny+' 个不完整文件':'')+(failed?'　·　另有 '+failed+' 项无法读取':'')
  this.report(msg+(this.builtin?'　当前使用内置音频。':'')+(temporary?'　·　有文件只在本次游戏生效。':''))
 }
}

