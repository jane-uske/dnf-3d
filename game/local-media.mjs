// Exercise all of the optional album, including a genuine spare track in an
// isolated profile. No placeholder files are generated or copied into it.
import assert from 'node:assert/strict'
import fs from 'node:fs'
import path from 'node:path'
import {proof} from './pack-index.mjs'
import {openGame} from './test.mjs'
const {page:p,browser,errors}=await openGame({width:1184,height:712})
const q=k=>p.locator('[data-do="'+k+'"]').first()
const click=async k=>q(k).click({timeout:11000})
const ready=async()=>{
 await p.waitForFunction(()=>window.ready,null,{timeout:120000})
 await p.evaluate(()=>app.desk.ready)
}
const song=async file=>p.waitForFunction(f=>app.audio.player?.buffer&&app.audio.sourceFile?.name===f&&app.audio.streaming,file,{timeout:15000})
const album=JSON.parse(fs.readFileSync(path.join(proof,'selected.json')))
try{
 await ready()
 await click('playTheme');await song('intro.ogg')
 await p.waitForFunction(()=>localLibrary.effects.every(f=>app.audio.samples[f.key]&&app.audio.samples[f.key]!==app.audio.defaults[f.key]),null,{timeout:18000})
 const check=await p.evaluate(async()=>{
  const {desk,audio}=app
  let max=0
  for(const f of localLibrary.effects){
   const sound=audio.samples[f.key]
   if(!(sound.duration>0&&Math.abs(f.duration-sound.duration)<.12))throw Error('Mismatched cue '+f.key)
   if(!sound.getChannelData(0).some(v=>Math.abs(v)>.0009))throw Error('Empty cue '+f.key)
   max=Math.max(max,sound.duration)
  }
  const pictures={}
  for(const pic of localLibrary.pictures){
   const im=new Image();im.src=window.MEDIA[pic.key];await im.decode()
   if(im.naturalWidth!==pic.w||im.naturalHeight!==pic.h)throw Error('Dimensions '+pic.key)
   pictures[pic.key]=[im.naturalWidth,im.naturalHeight]
  }
  if(![0,1,2].every(i=>window.MEDIA['guestFace'+i]))throw Error('Missing portrait pose')
  const tracks={}
  for(const [key,row] of desk.factory)if(row.source==='music')tracks[key]=row.name
  return {total:desk.records.length,sampled:localLibrary.effects.length,max,pictures,tracks,skip:localLibrary.skipped.map(v=>v.name)}
 })
 assert.equal(check.total,album.songs.length);assert.equal(check.skip.length,8)
 assert.equal(check.sampled,album.effects.length)
 assert.equal(Object.keys(check.pictures).length,album.pictures.length)
 assert.equal(Object.keys(check.tracks).length,26)
 assert.equal(new Set(Object.values(check.tracks)).size,22)
 console.log('Decoded',check.sampled,'distinct sounds and',Object.keys(check.pictures).length,'art frames. BGM assignments',check.tracks)
 await click('connectMedia')
 await click('mediaTab:4')
 for(const item of album.pictures){
  await click('artPick:'+item.key)
  assert(await p.locator('.art-preview.art-'+item.key).count())
  const r=await p.locator('.art-preview').boundingBox()
  assert(r.width>124&&r.height>115)
 }
 await click('mediaTab:1')
 for(const key of ['guestHello','guestIntro','guestBye','guestAgain','guestHelp','guestLater','smithWelcome','smithTempered','smithShop','bossIntro','roar','bossPhase','bossAxe','bossDown','victory']){
  await click('listen:'+key)
  await p.waitForFunction(k=>app.desk.testing?.id===k&&app.desk.testing.node,key,{timeout:5000})
  await p.waitForTimeout(149)
 }
 await click('mediaTab:0');await click('switchAudio')
 await p.waitForFunction(()=>app.desk.builtin&&!app.audio.sourceFile&& !app.audio.streaming)
 await click('switchAudio');await song('intro.ogg')
 const t=p.locator('.other-track[data-track="title"]')
 await t.selectOption({label:'seria_gate.ogg'})
 await song('seria_gate.ogg')
 await p.waitForFunction(()=>!app.desk.pending)
 await click('shelfExit')
 await p.reload()
 await ready();await click('playTheme');await song('seria_gate.ogg')
 await click('connectMedia');await click('eraseMedia:title');await song('intro.ogg')
 await p.waitForFunction(()=>!app.desk.pending)
 await click('shelfExit')
 assert.deepEqual(errors,[])
 fs.writeFileSync(path.join(proof,'media-verify.json'),JSON.stringify(check,null,2))
 console.log('PASS gallery, 15 preview controls, switch, change song, reload and restore defaults')
}catch(e){
 await p.screenshot({path:path.join(proof,'media-error.png')}).catch(()=>{})
 throw e
}finally{await browser.close()}
