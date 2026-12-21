import fs from 'node:fs'
import path from 'node:path'
import {execFileSync} from 'node:child_process'
let table=JSON.parse(fs.readFileSync('audio/manifest.json','utf8'))
for(const repo of ['VCSL','VSCO-2-CE']){
 if(process.argv.length>2&&!process.argv.slice(2).includes(repo))continue
 let root=path.join('../orchestra',repo),paths=table.filter(s=>s.library===repo).map(s=>s.file)
 let hash=table.find(s=>s.library===repo).hash
 let n=0
 for(let file of ['LICENSE',...paths]){
  const f=path.join(root,file)
  if(fs.existsSync(f))continue
  fs.mkdirSync(path.dirname(f),{recursive:true})
  const data=execFileSync('git',['-C',root,'cat-file','blob',hash+':'+file],{maxBuffer:32768000,windowsHide:true})
  if(file!=='LICENSE'&&data.toString('ascii',0,4)!=='RIFF')throw Error(file)
  fs.writeFileSync(f,data)
  n++
 }
 console.log(repo,n,'extracted,',paths.length,'notes')
}
