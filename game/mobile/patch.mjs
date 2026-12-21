// Web-only adaptations. The original offline edition remains buildable as-is.
import {playerArt} from '../client-labels.mjs'
import path from 'node:path'
let localize
playerArt.setup({onLoad:(_,fn)=>localize=fn})
export const browserBuild={
 name:'mobile-and-web',
 setup(b){
  b.onLoad({filter:/[\\/]src[\\/][^\\/]+\.js$/},options=>{
   const page=localize(options)
   if(!page)return
   page.contents=page.contents.replaceAll('\r\n','\n')
   const key=path.basename(options.path,'.js')
   const patch=(a,z)=>{
    if(!page.contents.includes(a))throw Error(key+' patch not found: '+a.slice(0,100))
    page.contents=page.contents.replace(a,()=>z)
   }
   if(key==='media-desk'){
    patch("const file=new File([blob],name,{type:'audio/ogg'})","const file=blob.url?blob:new File([blob],name,{type:'audio/ogg'})")
    patch("if(!a.ctx)return '点击后开启声音'","if(!a.ctx&&!a.nativePlayer)return '点击后开启声音'")
    patch("if(!a.ctx)return\n  if(a.sourceFile!==","if(!a.ctx&&!a.nativePlayer)return\n  if(a.sourceFile!==")
    patch("if(!a.ctx)return this.report('声音不可用","if(!a.ctx&&!a.nativePlayer)return this.report('声音不可用")
    patch("const buf=await a.ctx.decodeAudioData(await item.blob.arrayBuffer())","if(a.nativePlayer){state.node=a.nativePlayer.cue(id);return}\n   const buf=await a.ctx.decodeAudioData(await item.blob.arrayBuffer())")
    patch("title.textContent=this.app.audio.ctx?", "title.textContent=(this.app.audio.ctx||this.app.audio.nativePlayer)?")
    patch('if(!verified)await probeMusic(file)','if(!verified&&!file.url)await probeMusic(file)')
   }
   if(key==='ensemble'){
    patch("const b=atob(file.slice(file.indexOf(',')+1)),bytes=new Uint8Array(b.length)\n   for(let i=0;i<b.length;i++)bytes[i]=b.charCodeAt(i)","const res=await fetch(file);if(!res.ok)throw Error('配乐未加载');const bytes=new Uint8Array(await res.arrayBuffer())")
   }
   if(key==='game'){
    // No need to wait for a large fallback sound bank when playing the main score.
    patch("w.update(a.x,a.z,t,[.69,.859,1,1.148][this.settings.quality])","w.update(a.x,a.z,t,(window.isHandheld?[.59,.734,.925,1.064]:[.69,.859,1,1.148])[this.settings.quality])")
    patch('const tuning=tuneIn()','const tuning=null')
    patch("if(op==='playTheme'){","if(op==='fullsize'){const btn=e?.target;const done=()=>{if(btn)btn.textContent=document.fullscreenElement?'退出全屏':'⛶　全屏'};if(document.fullscreenElement){document.exitFullscreen().then(done).catch(()=>this.notify('无法退出全屏'))}else document.documentElement.requestFullscreen().then(()=>{done();try{screen.orientation?.lock?.('landscape')?.catch(()=>{})}catch{}}).catch(()=>this.notify('可手动旋转手机横屏游玩'));return}\n  if(op==='playTheme'){")
    patch("window.addEventListener('pagehide',", "document.addEventListener('freeze',()=>{this.blur();this.audio.ctx?.suspend?.().catch(()=>{})});document.addEventListener('resume',()=>{if(!document.hidden&&!this.graphicsLost){this.last=performance.now();this.audio.ctx?.resume?.().catch(()=>{})}})\n  window.addEventListener('pagehide',")
    patch('if(this.view.software){','if(window.isHandheld&&!this.view.software&&this.modal&&[\"pause\",\"options\",\"help\",\"map\",\"log\",\"bag\",\"party\",\"mail\",\"inbox\",\"strongbox\"].includes(this.modal)){const state=this.modal+this.W+this.H;if(this.idleFrame===state&&now-this.idleTime<114)return;this.idleFrame=state;this.idleTime=now}else this.idleFrame=null\\n  if(this.view.software){'.replaceAll('\\n','\n'))
    patch("window.ready=true","window.ready=true;window.dispatchEvent(new Event('game-ready'))")
    patch("this.audio.ctx.state==='suspended'","['suspended','interrupted'].includes(this.audio.ctx.state)")
   }
   if(key==='sound'){
    page.contents="import {playMusic,NativePlayer} from '../mobile/webAudio.js'\nimport {tuneIn as prepareNotes} from './ensemble.js'\n"+page.contents
    patch("if(!ctx&&!window.AudioContext)return", "if(!ctx&&!window.AudioContext&&window.webkitAudioContext)window.AudioContext=window.webkitAudioContext\n  if(!ctx&&!window.AudioContext){if(this.nativePlayer)this.nativePlayer.resume();else{this.nativePlayer=new NativePlayer(this);this.play(this.song)}return}")
    patch("console.warn('音频初始化失败',err.message);this.ctx=null","console.warn('切换到基础音频播放',err.message);this.ctx=null;this.nativePlayer??=new NativePlayer(this);this.play(this.song)")
    patch("if(this.ctx){if(this.ctx.state", "if(this.nativePlayer){this.nativePlayer.resume();return}\n  if(this.ctx){if(this.ctx.state")
    patch("this.fx=effects","this.fx=effects;this.nativePlayer?.update()")
    patch("key=this.preview||key", "key=this.preview||key\n  if(this.nativePlayer)return this.nativePlayer.play(key,force)")
    patch("ui(key,chief){","ui(key,chief){\n  if(this.nativePlayer){this.nativePlayer.cue(this.external?.has(key)?key:({loot:'pickup',seal:'lockDoor',unseal:'unlockDoor',gold:'ding'}[key]||'click'));return}")
    patch("line(id,delay=.071){","line(id,delay=.071){\n  if(this.nativePlayer){this.stopClip?.stop();this.stopClip=this.nativePlayer.cue(id,.81);return}")
    patch("endLine(){","endLine(){\n  this.stopClip?.stop();this.stopClip=null")
    patch("on(key,q,b,lens,outside=false){","on(key,q,b,lens,outside=false){\n  if(this.nativePlayer)return this.nativePlayer.event(key,q,b)")
    patch("if(this.ctx.state==='suspended')","if(['suspended','interrupted'].includes(this.ctx.state))")
    patch('this.sourceFile.blob.arrayBuffer().then(bytes=>chan===this.songBus?', 'const fetchTrack=()=>this.sourceFile.blob.arrayBuffer().then(bytes=>chan===this.songBus?')
    patch('this.schedule()\n   })\n   return\n  }\n  this.onTrack?.();this.schedule()', 'prepareNotes();this.schedule()\n   })\n   if(this.sourceFile.blob.url)playMusic(this,c,chan,this.sourceFile.blob.url,fetchTrack);else fetchTrack()\n   return\n  }\n  prepareNotes();this.onTrack?.();this.schedule()')
   }
   if(key==='paint'){
    patch('const L=512,','const L=256,')
    patch('stack.width=1536;stack.height=2048','const middle=front.height;stack.width=front.width;stack.height=middle*2')
    patch('ctx.drawImage(front,0,0,1536,1024);ctx.drawImage(back,0,1024,1536,1024)','ctx.drawImage(front,0,0,stack.width,middle);ctx.drawImage(back,0,middle,stack.width,middle)')
    patch("else if(!paintBoards(ct,IM,i)){ct.fillStyle='white';ct.fillRect(0,0,L,L)}","else {ct.save();ct.scale(L/512,L/512);if(!paintBoards(ct,IM,i)){ct.fillStyle='white';ct.fillRect(0,0,512,512)}ct.restore()}")
    patch('const smoothEdges=__TEST__','const smoothEdges=window.isHandheld?false:__TEST__')
    patch('const shadowSize=software?896:2048','const shadowSize=software?896:window.isHandheld?1024:2048')
    patch('const budgets=software?','const budgets=window.isHandheld?[285000,574000,999000,1570000]:software?')
    patch('tex.anisotropy=4','tex.anisotropy=window.isHandheld?2:4')
    patch('at.anisotropy=4','at.anisotropy=window.isHandheld?2:4')
   }
   if(key==='woods'){
    page.contents="import {compactMesh} from '../mobile/lightMesh.js'\n"+page.contents
    patch("for(const {x,z,p,kind} of this.parts.values()){","for(const [id,{x,z,p,kind}] of this.parts){this.parts.delete(id);")
    patch("const cast=!!this.dep[kind]","compactMesh(m.geometry);const cast=!!this.dep[kind]")
    patch("if(cast)m.castShadow=d<72**2","if(cast)m.castShadow=d<(window.isHandheld?46:72)**2")
   }
   if(key==='entry'){
    patch("tile(seat,info,'slot-face-btn')","'<span class=\"mobile-portrait\">'+face(p?p.k:i,116)+'</span>'+tile(seat,info,'slot-face-btn')")
    patch('<b>←　→</b>　选择角色　　 <b>Enter</b>　确认　　 ◆　　 ',"'+(app.settings.touch?'':'<b>←　→</b>　选择角色　　 <b>Enter</b>　确认　　 ◆　　 ')+'")
    patch('点击图标试招　·　X 普通连击',"'+(app.settings.touch?'轻触图标试招，滑动人物转身':'点击图标试招　·　X 普通连击')+'")
    patch("'酒馆合影　F8'","app.settings.touch?'酒馆合影':'酒馆合影　F8'")
   }
   if(key==='hearth'){
    patch('env.fogRange.value.set(6,31)','env.fogRange.value.set(Math.max(6,d-2),Math.max(31,d+17))')
    patch('pitch=photo?.103:.146','pitch=photo?.103:aspect<.805?.184:.146')
   }
   if(key==='login'){
    patch('<span>方向键　选择频道　　 Enter　登录</span>',"'+(app.settings.touch?(document.fullscreenEnabled?tile('fullsize',document.fullscreenElement?'退出全屏':'⛶　全屏','full-mobile'):''):'<span>方向键　选择频道　　 Enter　登录</span>')+'")
   }
   if(key==='panels'){
    patch("自动保存到当前浏览器。换电脑前，请先导出。","自动保存在当前浏览器。换设备前，请先导出档案。")
    patch("act('photograph','纪念照 F8')","act('photograph',this.app.settings.touch?'纪念照':'纪念照 F8')")
    patch("p.partner?'同行中 F2':'组队 F2'","this.app.settings.touch?(p.partner?'同行中':'组队'):(p.partner?'同行中 F2':'组队 F2')")
    patch("补给在技能栏左侧，点红药补血","点红药补血")
    patch("input.click()", "input.hidden=true;document.body.appendChild(input);const release=()=>setTimeout(()=>input.remove(),0);input.addEventListener('change',release,{once:true});input.addEventListener('cancel',release,{once:true});input.click()")
    patch("input.type='file';input.accept='.json,application/json'", "input.type='file';input.accept='.json,application/json,text/json'")
   }
   if(key==='rig'){
    const start=page.contents.indexOf(' const img=IM[key],c=document.createElement'),end=page.contents.indexOf(' return shapeMasks[key]=(x,y,range)=>',start)
    if(start<0||end<start)throw Error('mask reader')
    patch(page.contents.slice(start,end)," const [w,h,bits]=window.artMasks[key]\n if(key.endsWith('rear')||IM[key+'rear'])IM[key]?.close?.()\n const has=i=>bits[i>>>3]&(1<<(i&7))\n")
    patch("if(mask[line+center+i])","if(has(line+center+i))")
    patch("if(mask[line+center-i])","if(has(line+center-i))")
    patch("const seek=s=>mask[line+s]||mask[line+s-1]||mask[line+s+1]","const seek=s=>has(line+s)||has(line+s-1)||has(line+s+1)")
   }
   if(key==='vault')patch("typeof matchMedia==='function'&&matchMedia('(pointer:coarse)').matches","window.isHandheld")
   return page
  })
 }
}

