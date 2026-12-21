import {temp,out} from './common.mjs'
import {baseName} from './publish.mjs'
import fs from 'node:fs'
import {join} from 'node:path'
const root=join(temp,'pocket','归风战记')
fs.mkdirSync(join(root,'宣传片'),{recursive:true})
fs.copyFileSync('notes.md',out+'宣传片/预告与制作说明.md')
fs.copyFileSync('notes.md',join(root,'宣传片/预告与制作说明.md'))
let page=fs.readFileSync(out+'先看预告.html','utf8')
for(let i=0;i<2;i++){
 const a=baseName(i,true)
 fs.copyFileSync(out+'宣传片/'+a,join(root,'宣传片',a))
 page=page.replaceAll(baseName(i),a)
}
fs.writeFileSync(join(root,'先看预告.html'),page)
let manual=fs.readFileSync(out+'旅人手册.html','utf8')
manual=manual.replaceAll('实机短片-预览.mp4">实机短片','先看预告.html">先导预告').replaceAll('连招小抄-预览.mp4">连招小抄','先看预告.html#roles">职业短片')
fs.writeFileSync(join(root,'旅人手册.html'),manual)
for(let filename of ['归风战记.html','参考与署名.md'])fs.copyFileSync(join(out,filename),join(root,filename))
const note='请先把整个压缩包解压到同一处，再打开“先看预告.html”。\r\n\r\n看完点“进入游戏”就能创建角色。也可以直接打开“归风战记.html”。\r\n两段预告在“宣传片”里，可以用视频播放器单独观看。\r\n\r\n游戏可在电脑浏览器离线游玩，建议使用键盘、鼠标和横屏。首次读取需要一点时间。\r\n存档留在本地。移动游戏、清除浏览器数据或更换设备之前，可先导出存档。\r\n'
fs.writeFileSync(join(root,'打开前读我.txt'),'\ufeff'+note)
const verify=folder=>{
 for(const n of ['旅人手册.html','先看预告.html']){
  const h=fs.readFileSync(join(folder,n),'utf8')
  const refs=Array.from(h.matchAll(/(?:src|href|file:|light:)=?["']([^"']{1,120})["']/g),r=>r[1].split('#')[0]).filter(Boolean)
  for(let f of refs){
   if(!fs.existsSync(join(folder,f)))throw Error('Broken link '+n+' '+f)
  }
  console.log(folder,n,new Set(refs).size,'local targets')
 }
}
verify(out)
verify(root)

