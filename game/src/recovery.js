// Keep gameplay and the current save safe while a WebGL driver is unavailable.
// Three restores its internal resources first, then this client unblocks input.
import {$,act,frame} from './widgets.js'
export function installRecovery(app){
 const {renderer}=app.view,canvas=renderer.domElement
 let panel
 const trap=e=>{
  if(!app.graphicsLost)return
  if(e.type==='click'&&e.target.download&&e.target.href?.startsWith('blob:'))return
  if(e.type==='keydown'&&e.target.tagName==='BUTTON'&&['Tab','Enter','Space'].includes(e.code)){
   if(e.code==='Tab'){
    e.preventDefault()
    const buttons=Array.from(panel.querySelectorAll('button'))
    buttons[(buttons.indexOf(e.target)+1)%buttons.length]?.focus()
   }
   e.stopImmediatePropagation()
   return
  }
  if(e.type==='keydown'&&(e.ctrlKey||e.metaKey||e.altKey||e.code==='F5'))return
  if(e.type!=='keydown'&&e.type!=='keyup'&&e.target?.closest?.('#recovery'))return
  if(e.cancelable)e.preventDefault()
  e.stopImmediatePropagation()
 }
 const names=['keydown','keyup','pointerdown','pointerup','click','wheel','contextmenu']
 function block(e){
  e.preventDefault()
  if(app.graphicsLost)return
  const active=app.page==='play'&&app.c
  if(app.playing)app.blur()
  else if(active&&!app.c.run?.finishing)app.c.save()
  app.restoreInput()
  app.graphicsLost=true
  app.audio.ctx?.suspend?.().catch(()=>{})
  const file=active?app.vault.read(app.slot):null
  panel=document.createElement('div')
  panel.id='recovery';panel.role='alertdialog';panel.ariaModal='true'
  let note=file?app.vault.temporary(app.slot)?'进度仅在本窗口，请先导出这份角色档案。':'可导出最近的角色档案，作为额外备份。':''
  panel.innerHTML=frame('画面已暂停','<p>浏览器中断了 3D 渲染。正在等待显卡恢复，请稍候。恢复后可以继续冒险。</p><p>'+note+'</p><div class="actions">'+(file?act('recoverySave','导出档案','hot'):'')+act('recoveryReload','重新打开游戏')+'</div>','short-frame',false)
  document.body.append(panel)
  for(let key of names)window.addEventListener(key,trap,{capture:true,passive:false})
  panel.addEventListener('click',e=>{
   const k=e.target.closest('[data-do]')?.dataset.do
   e.stopPropagation()
   if(k==='recoverySave'&&file)app.vault.export(file)
   if(k==='recoveryReload')location.reload()
  })
  panel.querySelector('button')?.focus()
 }
 function resume(){
  if(!app.graphicsLost)return
  for(let key of names)window.removeEventListener(key,trap,true)
  renderer.shadowMap.needsUpdate=true
  app.restoreInput();app.view.resize(app.settings.quality)
  if(app.album)app.album.stale=true
  panel?.remove();panel=null
  app.last=performance.now()
  app.graphicsLost=false
  if(!document.hidden)app.audio.ctx?.resume?.().catch(()=>{})
  app.notify('画面已恢复')
 }
 canvas.addEventListener('webglcontextlost',block)
 canvas.addEventListener('webglcontextrestored',resume)
 if(renderer.getContext().isContextLost())block({preventDefault(){}})
}
export function startupError(e){
 const t=$('#progress')
 if(!t)return
 const cause=e?.message||'未知原因'
 t.textContent=/webgl|opengl|gl context/i.test(cause)?
  '启动需要 WebGL 2。请在浏览器中开启图形加速，重启浏览器后再试。':'启动中断　'+cause
 const btn=document.createElement('button')
 btn.className='btn hot';btn.textContent='重新加载'
 btn.addEventListener('click',()=>location.reload())
 t.parentElement.append(btn)
}
