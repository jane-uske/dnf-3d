import {openGame} from './test.mjs'
import assert from 'node:assert/strict'
import fs from 'node:fs'
const {browser,page:p,shot,errors}=await openGame({width:1280,height:720,seed:1648})
const ready=async()=>{await p.waitForFunction(()=>window.ready,null,{timeout:80000});await p.evaluate(()=>app.desk.ready);await p.waitForTimeout(475)}
const wav=name=>{
 let n=22050,b=Buffer.alloc(44+n*2);b.write('RIFF');b.writeUInt32LE(n*2+36,4);b.write('WAVEfmt ',8);b.writeUInt32LE(16,16);b.writeUInt16LE(1,20);b.writeUInt16LE(1,22)
 b.writeUInt32LE(n,24);b.writeUInt32LE(n*2,28);b.writeUInt16LE(2,32);b.writeUInt16LE(16,34);b.write('data',36);b.writeUInt32LE(n*2,40)
 for(let i=0;i<n;i++)b.writeInt16LE(Math.trunc(Math.sin(i*.065)*7000),44+i*2)
 return {name:name+'.wav',mimeType:'audio/wav',buffer:b}
}
const click=key=>p.locator('[data-do="'+key+'"]').first().click({timeout:36000})
async function files(key,data){
 const picker=p.waitForEvent('filechooser',{timeout:8000})
 await click(key)
 await(await picker).setFiles(data)
 await p.waitForFunction(()=>!app.desk.pending,null,{timeout:10000})
 console.log(await p.evaluate(()=>[app.desk.notice,[...app.desk.files.keys()]]))
}
try{
 await ready()
 await click('archive')
 await shot('wake-desk2')
 const box=await p.locator('.sound-ledger').boundingBox()
 assert.ok(box.y>0&&box.y+box.height<=720)
 await files('looseMusic',[wav('intro'),wav('mirkwood'),wav('mirkwood_boss'),wav('charactERselectStage'),wav('cut'),{name:'broken.ogg',mimeType:'audio/ogg',buffer:Buffer.from('0')}])
 assert.equal(await p.evaluate(()=>app.desk.files.size),5)
 await p.waitForFunction(()=>app.audio.streaming&&app.audio.player?.loop&&app.audio.samples.cut.duration>.99)
 await click('listen:lord0')
 await p.waitForFunction(()=>app.audio.current==='lord0'&&app.audio.player)
 await click('listen:lord0')
 await click('mediaTab:2')
 await files('assign:hero0',{name:'portrait.webp',mimeType:'image/webp',buffer:fs.readFileSync('art/portraits.webp')})
 await files('assign:npc0',{name:'bad.webp',mimeType:'image/webp',buffer:Buffer.alloc(65)})
 assert.equal(await p.evaluate(()=>app.desk.files.size),6)
 await click('shelfExit')
 await p.reload()
 await ready()
 assert.equal(await p.evaluate(()=>app.desk.files.size),6)
 await click('archive')
 await click('eraseMedia:title')
 await click('mediaTab:1')
 await click('eraseMedia:cut')
 await click('shelfExit')
 await click('login')
 await p.waitForFunction(()=>app.audio.current==='choose'&&app.audio.player)
 await click('slot:0')
 await p.waitForSelector('.class-entry')
 console.log(await p.evaluate(()=>[app.audio.song,app.audio.player.loop,app.audio.samples.cut.duration,getComputedStyle(document.querySelector('.class-entry .avatar')).backgroundSize]))
 assert.equal(await p.evaluate(()=>getComputedStyle(document.querySelector('.class-entry .avatar')).backgroundSize),'cover')
 assert.deepEqual(errors,[])
 console.log('MEDIA PASS')
}finally{await browser.close()}
