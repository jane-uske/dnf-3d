import {tile,esc} from './widgets.js'

export const channels=[
 {name:'榆铃村',area:'艾草坡',icon:'日',condition:'晴朗',hour:8,rain:0},
 {name:'幽林边境',area:'林道',icon:'雨',condition:'细雨',hour:13,rain:.64},
 {name:'风炉城',area:'旧城',icon:'夕',condition:'黄昏',hour:17,rain:0},
 {name:'月影渡口',area:'渡口',icon:'月',condition:'月夜',hour:21.5,rain:0}
]
export function login(app){
 const files=app.vault.list(),n=files.filter(Boolean).length
 const s=files[app.slot]
 const dust=Array.from({length:27},(_,i)=>'<i style="left:'+((i*73+11)%99)+'%;top:'+((i*53+13)%104)+'%;animation-delay:-'+i*1.72+'s;animation-duration:'+(5+i%8)+'s"></i>').join('')
 return '<div class="title-scene eastern"><div class="afterglow"></div><div class="storm-slayer" aria-hidden="true"></div><div class="hotash">'+dust+'</div><div class="gateway">'+
 '<div class="crest" aria-label="归风战记"></div><div class="chapter-name"><i></i>'+ (window.localLibrary?.leaves?'第 一 章　格 兰 之 森':'第 一 章　幽 林 来 信')+'<i></i></div>'+
 '<div class="serverplate"><div class="inlay"></div><h1>频道选择</h1><div class="channelgrid">'+
 channels.map((v,i)=>tile('climate:'+i,'<span class="seasonpic"></span><b><small>ch.'+String(i+1).padStart(2,'0')+'</small>'+v.name+'</b><em>'+v.condition+'</em>','climate ch'+i,'aria-pressed="'+(app.channel===i)+'"')).join('')+
 '</div><div class="server-detail"><i></i><span id="climate-hint">'+channelHint(app.channel)+'</span></div>'+
 '<div class="underlogin">'+tile('login','<span>登　录</span>','logon')+'</div></div>'+
 '<div class="afterlogin">'+(s?tile('start','继续　Lv.'+s.lv+' '+esc(s.name))+'<i></i>':'')+tile('archive','素材导入')+'<i></i>'+tile('import','导入存档')+'<i></i>'+tile('options','系统设置')+'</div></div>'+
 '<div class="login-foot">'+(app.desk.records.length?tile('playTheme',app.audio.ctx?'♫　'+esc(app.desk.listening):'▶　播放登录曲','title-music','id="title-music"'):'<span>本地单机　·　角色 '+n+' / '+files.length+'</span>')+tile('connectMedia','<i>♫</i><span id="tape-count">'+app.desk.badge+'</span>','attach-folder')+'<span>方向键　选择频道　　 Enter　登录</span></div></div>'
}
const channelHint=i=>{
 const ch=channels[i]
 const mins=Math.floor(ch.hour*60)
 return '新角色出发　'+String(Math.floor(mins/60)).padStart(2,'0')+':'+String(mins%60).padStart(2,'0')+'　'+ch.condition+'　　　旧角色沿用存档'
}
export function setChannel(app,i){
 if(!channels[i])return
 app.channel=i
 for(const [j,el] of Array.from(app.ui.querySelectorAll('.climate')).entries())el.setAttribute('aria-pressed',String(i===j))
 const h=document.getElementById('climate-hint')
 if(h)h.textContent=channelHint(i)
 app.audio.ui('chooseChannel')
}
export function born(app,p){
 const ch=channels[app.channel||0]
 p.clock=ch.hour
 p.firstShower=ch.rain
 p.chapter=2;p.innStyle=2
}
