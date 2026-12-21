import {invitation,join} from './duet.js'
import {classes,skillName} from './book.js'
import {cleanName} from './vault.js'
import {tile,frame,esc,face,act,$,keycap} from './widgets.js'
import {modelCard} from './dressing.js'
const empty='等我打到十八级，一起去转职。'
const talk=[
 '上挑之后，接我的三连斩。你可别急着把他拍下去啊。',
 '这回比谁连击多！不过你要是倒下了，我肯定先扶你。',
 '前排交给你。你背后的敌人，交给我的另一把枪。',
 '听过在雪山上放烟花的声音吗？今夜一起去听。',
 '记好了，听见第三声就往我这边靠。还来得及给你挡一下。'
]
function read(app){
 const c=app.c,p=c.p,d=app.data,guest=c.b.party
 const options=classes.map((u,k)=>invitation(k))
 app.vault.list().forEach((q,i)=>{
  if(q&&i!==app.slot)options.push({...invitation(q.k,false,q),slot:i})
 })
 if(guest)options.unshift({...guest.spec,joined:true})
 d.list=options
 d.locked=!!(c.run||c.battle)
 d.i=guest?0:classes.findIndex((t,i)=>i===[1,0,3,2,2][p.k])
 d.local=!!guest?.local
 d.jobs=options.map(t=>t.job)
}
export function enlist(app){
 const {c,data:d}=app,p=c.p
 if(!d.list)read(app)
 const s=d.list[d.i],k=s.k,cl=classes[k],j=d.jobs[d.i]
 const locked=d.locked,party=c.b.party
 const roster=d.list.map((o,i)=>tile('invite:'+i,
  face(o.k,39)+'<span><b>'+esc(o.name)+'</b><small>'+(o.joined?'正在同行':o.slot!=null?'酒馆　0'+(o.slot+1)+' 号位':classes[o.k].name)+'</small></span><em>▸</em>',
  'invitation'+(i===d.i?' chosen':''),locked?'disabled':'')).join('')
 d.fitting={k,job:p.job?j:0,weave:s.weave,equip:p.equip}
 const mode=(id,name)=>act('mateMode:'+id,name,+d.local===id?'hot':'')
 const job=(id)=>act('mateJob:'+id,cl.jobs[id-1][0],(j===id?'blue ':'')+'mini',locked?'disabled':'')
 const jobPanel=p.job?'<div class="ally-spec">'+job(1)+job(2)+'</div>':'<p class="dim">'+empty+'</p>'
 let desc=d.local?
  '<p>队长用 WASD 移动，X 普攻，Z E Q R T G 放技能。组队期间暂用标准键位。</p>'+
  '<div class="keys2">'+keycap('↑↓←→')+' 移动　'+keycap('J')+' 普攻　'+keycap('/')+' 跳跃<br>'+keycap('右 Shift')+' 闪避　'+keycap('.')+' 治疗　'+keycap(',')+' 投技<br>'+keycap('K L U I O ;')+' 依次施放六招</div>':
  '<p>同伴跟着你走，等你先出手。你挑空时，同伴会跟上来，用「'+skillName(d.fitting,1)+'」接招。</p>'+
  '<p>你随时可以换成双人操作，叫身旁的朋友接过键盘。</p>'
 const name='<input type="text" maxlength="10" id="ally-name" aria-label="同伴名字" value="'+esc(s.name)+'" '+(locked?'readonly':'')+'>'
 const text=locked?(party?'地下城或战斗中可切换控制方式，脱战后回到野外即可换人。':'请在地下城外脱战后邀请同伴。'):'队长负责对话和拾取。等级和装备加成同步，进度只记在队长档案。'
 const refuse=locked&&!party
 let caption='<div class="ally-guest"><div class="ally-name">同伴名　'+name+'</div>'+jobPanel+'</div>'
 const accept=act('enlist',!party?'邀请同行':locked?'确定操作':'确认组队','hot',refuse?'disabled':'')
 const groups=party&&!locked?act('disband','暂别同伴','red'):''
 return frame('同路人　·　组队',
  '<div class="duet-row"><div><div class="duet-tag">冒险家名册</div><div data-scroll="duet" class="ally-list">'+roster+'</div></div>'+
  '<div>'+modelCard(cl.name+'　·　Lv.'+p.lv)+caption+'</div>'+
  '<div class="duet-text"><div class="duet-tag">同行方式</div><div class="ally-mode">'+mode(0,'自动协战')+mode(1,'同屏双人')+'</div>'+
  '<div class="duet-how">'+desc+'</div><p class="duet-quote">“'+talk[k]+'”</p><p class="dim small">连击数共用。靠近倒下的同伴，可让救援速度变为三倍。练功和切磋时同伴会在场外等你。</p></div></div>'+
  '<div class="duet-foot"><p class="small '+(locked?'gold':'dim')+'">'+text+'</p>'+groups+act('close','返回')+accept+'</div>','duet-frame')
}
export function choose(app,op,i){
 const {data:d,c}=app
 if(op==='close')return
 const s=d.list[d.i]
 if(!d.locked)s.name=cleanName($('#ally-name').value)||s.name
 if(op==='invite'&&!d.locked)d.i=i
 else if(op==='mateMode')d.local=!!i
 else if(op==='mateJob'&&!d.locked)d.jobs[d.i]=i
 else if(op==='enlist'||op==='disband'&&!d.locked){
  const leave=op==='disband'
  if(d.locked){
   if(!c.b.party)return
   c.b.party.clearPad();c.b.party.spec.local=d.local
  }else{
   const guest={...invitation(s.k,d.local,s),job:d.jobs[d.i]}
   if(!join(c,leave?null:guest))return
  }
  app.controls();app.close();app.fx.clear();c.save()
  const ally=c.b.party
  if(ally){
   app.fx.aura(ally.a,0x70e3ff,.816)
   app.notify(ally.p.name+' 已同行　·　'+(d.local?'2P 方向键移动，J 攻击，K 上挑':'自动协战')+'　·　F2 调整组队')
  }else app.notify('同伴已返回酒馆。')
  app.audio.ui('learn')
  return
 }else return
 app.redraw()
}
