import fs from 'node:fs'
import {out as root,temp} from './common.mjs'
import {baseName} from './publish.mjs'
import {parseHTML} from 'linkedom'
import assert from 'node:assert/strict'
import vm from 'node:vm'
const lite=process.argv.includes('pocket'),out=lite?temp+'pocket/归风战记/':root
const page=fs.readFileSync(out+'先看预告.html','utf8')
for (let p of ['归风战记.html','旅人手册.html',...[0,1].flatMap(k=>(lite?[true]:[false,true]).map(light=>'宣传片/'+baseName(k,light)))]){
 assert.ok(page.includes(p)&&fs.statSync(out+p).size>1024,p)
}
assert.ok(!/pointerlock|requestFullscreen|setPointerCapture|navigator\.|fetch\(|https?:|autoplay/i.test(page))
for(const hash of ['','#roles']){
 const {window,document}=parseHTML(page),get=s=>document.querySelector(s)
 const tests=[...document.querySelectorAll('header button')]
 const player=get('video'),watch=get('.still')
 let num=0,paused=true,failed=false
 Object.defineProperties(player,{
   play:{value:async()=>{if(failed)throw new Error('simulated read failure');paused=false;num++;player.dispatchEvent(new window.Event('play'))}},
   load:{value:()=>{paused=true}},
   pause:{value:()=>{paused=true}},
   src:{get:()=>player.getAttribute('src'),set:v=>player.setAttribute('src',v)}
 })
 const code=get('script').textContent
 vm.runInNewContext(code,{document,location:{hash}})
 assert.ok(!watch.hidden&&paused&&num===0)
 assert.equal(get('.enter').getAttribute('href'),'归风战记.html')
 assert.match(player.src,hash?/竖版/:/横版/)
 for(let n of [0,1,0,1]){
  tests[n].click()
  assert.equal(tests[n].getAttribute('aria-pressed'),'true')
  assert.equal(get('.cinema').classList.contains('portrait'),Boolean(n))
  assert.equal(player.src,'宣传片/'+baseName(n,lite))
  assert.equal(get('.direct').getAttribute('href'),'宣传片/'+baseName(n,true))
  assert.ok(watch.style.backgroundImage.includes('data:image/webp;base64'))
  assert.ok(!watch.hidden&&paused)
  watch.click();await Promise.resolve();assert.ok(watch.hidden&&!paused)
  player.dispatchEvent(new window.Event('ended'))
  assert.equal(get('#action').textContent,'再看一遍')
  assert.ok(!watch.hidden)
  watch.click();await Promise.resolve()
  assert.ok(watch.hidden)
  player.pause()
 }
 failed=true
 player.dispatchEvent(new window.Event('ended'));watch.click()
 await new Promise(resolve=>setImmediate(resolve))
 assert.ok(!get('.alert').hidden&&!watch.hidden)
 assert.equal(get('.alert a').getAttribute('href'),player.src)
 console.log('PASS',hash||'wide','links / manual start / switch / completion / replay / fallback')
}

