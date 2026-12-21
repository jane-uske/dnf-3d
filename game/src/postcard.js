import {jobName} from './book.js'
import {picture} from './scrapbook.js'
import {frame,act,esc,text,$} from './widgets.js'
import {media,IM} from './paint.js'

const ink='KaiTi,STKaiti,"Kaiti SC",SimSun,serif'
const pen='"Microsoft YaHei","PingFang SC",sans-serif'
const color='#503224',red='#953d28'
const glyphs=96
const tidy=s=>s.trim().replace(/[\x00-\x09\x0b-\x1f\x7f]/g,'').replace(/\n{3,}/g,'\n\n')
const dst=p=>p.job?'出发那天的我':'十八级的我'
const label=p=>p.mail?p.job?'拆开回信':'查看信封':'给自己写信'
const action=(s,t,c='')=>act('mail:'+s,t,c)
export const correspondence=p=>act('window:mail',label(p),p.job&&p.mail?'blue':'')
function fields(){
 return {to:$('#mail-to')?.value||'',body:$('#mail-body')?.value||''}
}
function stage(app){
 const p=app.p,d=app.data
 if(!p.mail||d.edit)return 'write'
 if(p.job)return 'arrived'
 return 'sealed'
}
export function mailPanel(app){
 const d=app.data,p=app.p,q=p.mail,mode=stage(app)
 if(mode==='arrived'&&!d.erase){
  return frame('寄给自己的信','<canvas id="my-letter" width="1728" height="968" aria-label="'+esc(q.to+'。'+q.body)+'"></canvas>'+
   '<div class="delivery"><span class="gold">旧驿邮筒　·　已送达</span>'+action('erase','移去信件')+action('copy','存为 PNG','blue')+act('close','收好','hot')+'</div>','delivery-frame')
 }
 const writing=mode==='write',saved=d.draft||q
 const prompt=p.job?'写给那个刚拿起武器的自己。':'信封会留在这里，等你转职后再拆。'
 const tip='仅随本机角色保存。导出角色档案时会包含信的内容。'
 const shown=saved?.body||'',to=saved?.to||dst(p)
 const paper=writing?'<div class="address"><label for="mail-to">给</label><input type="text" id="mail-to" spellcheck="false" autocomplete="off" maxlength="12" value="'+esc(to)+'"></div>'+
  '<textarea maxlength="'+glyphs+'" id="mail-body" spellcheck="false" aria-label="写信" placeholder="有些话，当年一直没来得及说……">'+esc(shown)+'</textarea>'+
  '<div class="signed"><span id="mail-count">'+shown.length+' / '+glyphs+'</span><b>—— '+esc(p.name)+'</b></div>':
  '<div class="sealed"><div class="mail-horn">✦</div><h2>'+esc(q.to)+'　亲启</h2><i>◆</i><p>榆铃村　·　Lv.'+q.lv+'　'+esc(p.name)+' 寄</p></div>'
 let controls=writing?action('put',p.job?'保存到手记':'封好，等我转职','hot'):action('erase','取回信件')+action('edit','修改')+act('close','继续冒险','hot')
 let note=writing?prompt:'转职后在冒险手记中拆开。'
 if(d.erase){
  note='从当前角色移去这封信？已导出的档案仍保留原文。'
  controls=action('cancel','留下','hot')+action('remove','移去这封信','red')
 }else if(d.confirm){
  note='纸上的字还没保存。'
  controls=action('cancel','继续写','hot')+action('discard','放弃修改','red')
 }else if(writing)controls=act('close','取消')+controls
 return frame('榆铃村　·　旧驿邮筒',
  '<article class="folio letter-paper message"><div class="left-leaf"><div class="tipped">'+picture(24+p.k)+'</div><div>'+esc(p.name)+'<i>◆</i>'+jobName(p)+'</div></div>'+
  '<div class="right-leaf">'+paper+'</div></article>'+
  '<div class="delivery desk"><div><span class="gold" id="mail-hint">'+note+'</span><p class="dim small">'+tip+'</p></div>'+controls+'</div>','folio-frame')
}
export function writingHint(){
 const el=$('#mail-body')
 if(el)text('#mail-count',el.value.length+' / '+glyphs)
}
export function leavingMail(app){
 const d=app.data
 if(d.erase||d.confirm){d.erase=d.confirm=false;app.redraw();return true}
 if(stage(app)!=='write')return false
 const old=app.p.mail,v=fields()
 if((old?.body||'')===v.body&&(old?.to||dst(app.p))===v.to)return false
 d.draft=v;d.confirm=true;app.redraw()
 return true
}
export function letterAction(app,id){
 const p=app.p,d=app.data
 const go=()=>{if(d.returnTo)app.open(d.returnTo,d.backData||{});else app.close()}
 if(id==='copy'){
  const sheet=$('#my-letter')
  if(!sheet||!sheet.dataset.drawn)return
  sheet.toBlob(blob=>{
   if(!blob){app.notify('纪念图保存失败。');return}
   const a=document.createElement('a'),url=URL.createObjectURL(blob)
   a.href=url;a.download='归风战记_寄给自己的信.png'
   document.body.append(a);a.click();a.remove()
   setTimeout(()=>URL.revokeObjectURL(url),30000)
   app.notify('已生成 1728 × 968 纪念图。')
  },'image/png')
  return
 }
 if(id==='discard')return go()
 if(id==='cancel')d.erase=d.confirm=false
 if(id==='edit')d.edit=true
 if(id==='erase')d.erase=true
 if(id==='remove'&&d.erase){
  delete p.mail
  app.c.save();go();app.notify('已从本角色中移去信件。')
  return
 }
 if(id==='put'){
  if(stage(app)!=='write')return
  const s=fields(),to=tidy(s.to)||dst(p),body=tidy(s.body)
  if(!body){text('#mail-hint','先写一句，再封上信封。');$('#mail-body').focus();return}
  if(body.split('\n').length>7){text('#mail-hint','信纸最多写七个自然段，请少换几次行。');return}
  p.mail={to:to.slice(0,12),body:body.slice(0,glyphs),lv:p.lv}
  d.edit=d.confirm=false;d.draft=null
  app.c.save();app.audio.ui('accept')
  app.notify(p.job?'信已收好，随时可以在冒险手记里翻看。':'已封好。转职当日，记得来收信。')
 }
 app.redraw()
}
const put=(g,str,x,y,font,col=color,align='left',w=780)=>{
 g.font=font;g.textAlign=align;g.fillStyle=col
 g.fillText(str,x,y,w)
}
function wrap(g,s,w){
 const lines=[]
 for(let block of s.split('\n')){
  let line=''
  for(let c of block){
   if(line&&g.measureText(line+c).width>w&&!/[，。．！、？：）】]/.test(c)){lines.push(line);line=''}
   line+=c
  }
  lines.push(line)
 }
 return lines
}
const seal=(g,x,y,str)=>{
 g.save()
 g.translate(x,y);g.rotate(-.225);g.strokeStyle='#aa4a38';g.globalAlpha=.85
 for(let r of [79,72]){g.beginPath();g.arc(0,0,r,0,Math.PI*2);g.lineWidth=r===79?4:1.5;g.stroke()}
 for(let n of [-1,1]){g.beginPath();g.moveTo(-63,21*n);g.lineTo(63,21*n);g.stroke()}
 put(g,'榆 铃 村',0,-42,'bold 21px '+ink,red,'center')
 put(g,str,0,0,'bold 29px Georgia',red,'center')
 put(g,'✦',0,46,'bold 27px '+pen,red,'center')
 g.restore()
}
// Render the preview and PNG from the same canvas. Draft text is only ever
// drawn locally, and only when a player explicitly stores the letter.
export async function delivery(app){
 const p=app.p,q=p.mail,el=$('#my-letter')
 if(!q||!el)return
 const img=new Image()
 img.src=p.k===4?media.scrapbook8:media.scrapbook7
 try{await img.decode()}catch{return}
 if(!el.isConnected)return
 const w=el.width,h=el.height,g=el.getContext('2d')
 g.fillStyle='#c6a276';g.fillRect(0,0,w,h)
 g.drawImage(IM.lime,0,0,w,h)
 const wash=g.createRadialGradient(w*.48,h*.36,45,w*.5,h*.52,1047)
 wash.addColorStop(0,'#ffeccdf1');wash.addColorStop(.66,'#f9dfa8de');wash.addColorStop(.933,'#c48b4ab0');wash.addColorStop(1,'#a06232ba')
 g.fillStyle=wash;g.fillRect(0,0,w,h)
 g.textBaseline='middle'
 g.lineWidth=3;g.strokeStyle='#985a37';g.strokeRect(27,27,w-54,h-54)
 g.lineWidth=1.3;g.strokeRect(35,35,w-70,h-70)
 g.save()
 g.translate(447,479);g.rotate(-.033)
 g.shadowColor='#5c2f1a8c';g.shadowBlur=13;g.shadowOffsetY=8
 g.fillStyle='#fff4d7';g.fillRect(-369,-272,738,578)
 g.shadowColor='transparent'
 const x=img.width*.5,y=img.height*.5
 if(p.k===4)g.drawImage(img,0,0,img.width,img.height,-353,-256,706,471)
 else g.drawImage(img,x*(p.k%2)+11,y*Math.floor(p.k/2)+11,x-22,y-22,-353,-256,706,471)
 put(g,jobName(p)+'　·　Lv.18',0,259,'bold 34px '+ink,'#7a492b','center')
 g.restore()
 put(g,'归风战记',83,108,'bold 49px '+ink,'#7b3d25')
 put(g,'旧 邮 路　 /　 私 人 函 件',340,112,'22px '+pen,'#875331')
 put(g,'寄出时　Lv.'+q.lv+'　　　◆　　　送达于　十八级转职',443,869,'26px '+ink,'#7e4a2a','center')
 seal(g,1533,157,'Lv. 18')
 put(g,'给   '+q.to+'：',897,208,'bold 47px '+ink,red,'left',536)
 let size=40,lines=[]
 for(;size>=24;size--){
  g.font='bold '+size+'px '+ink
  lines=wrap(g,q.body,714)
  if(lines.length*size*1.68<=462)break
 }
 const pitch=Math.min(79,462/lines.length)
 g.strokeStyle='#6d40283e';g.lineWidth=1.5
 for(let i=0;i<Math.max(6,lines.length);i++){
  let y=290+i*pitch
  if(i<lines.length)put(g,lines[i],901,y,'bold '+size+'px '+ink,color,'left',728)
  g.beginPath();g.moveTo(899,y+pitch*.4);g.lineTo(1636,y+pitch*.4);g.stroke()
 }
 put(g,'——  '+p.name,1623,844,'bold 40px '+ink,red,'right')
 el.dataset.drawn='1'
}
