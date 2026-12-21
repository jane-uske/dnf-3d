// Exercises the actual compiled camera and input classes inside the offline
// file using event targets in memory. The last statement starting rendering
// is replaced in the local copy of the script so no browser window opens.
// Use with a trusted local build from this source tree.
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import vm from 'node:vm'
const path=process.argv[2]||'dist/归风战记.html'
const html=readFileSync(path,'utf8')
const s=html.slice(html.lastIndexOf('<script>')+8,html.lastIndexOf('</script>'))
const ending=/,([$\w]+)=new ([$\w]+);\1\.init\(\)\.then\(\(\)=>\{\}\)\.catch\([\s\S]{1,150}\)\s*;\}\)\(\);\s*$/
assert(ending.test(s),'Expected the renderer startup at the end of the script')
function identify(label){
 const at=s.lastIndexOf(label)
 assert(at>0,label)
 const start=s.lastIndexOf('=class{',at)
 return /([$\w]+)$/.exec(s.slice(start-48,start))[1]
}
const names={Lens:'this.offset=0,this.duel=null',Input:'this.motions=new',MouseLook:'this.lens.mouse='}
const refs=Object.entries(names).map(([key,tag])=>'globalThis.'+key+'='+identify(tag)).join(';')
const source=s.replace(ending,(_,app,client)=>';globalThis.Client='+client+';'+refs+';})();')
const shell=vm.createContext({window:Object.assign(new EventTarget(),{MEDIA:{}}),document:new EventTarget(),console,assert,AbortController,AbortSignal,Event,EventTarget,queueMicrotask,performance,TextDecoder,TextEncoder,URL,atob,btoa,Blob})
try{
 new vm.Script(source,{filename:'client.js'}).runInContext(shell,{timeout:4500})
 const test=readFileSync('window-test.mjs','utf8')
 const exe=test.slice(test.indexOf('const doEvent'),test.indexOf('const paths='))+
  test.slice(test.indexOf('let requests='),test.indexOf('if(process.argv[2])'))
 assert(exe.includes('new MouseLook(')&&exe.includes('new Input('))
 await new vm.Script('(async()=>{'+exe+'})()',{filename:'cases.js'}).runInContext(shell,{timeout:5500})
 console.log('PASS offline client input and camera from actual bundle, in-memory event targets')
}catch(e){
 console.error(e.message,e.stack.split('\n').filter(line=>line.length<180).slice(0,8).join('\n'))
 process.exitCode=1
}
