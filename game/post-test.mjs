import fs from 'node:fs'
import {openGame} from './test.mjs'
import sharp from 'sharp'
import assert from 'node:assert/strict'
const tag=process.argv[2]||'postcard'
const {page,browser,errors,shot}=await openGame({width:1366,height:768})
const wait=n=>page.waitForTimeout(n),key=page.keyboard
const ready=()=>page.waitForFunction(()=>window.ready&&!!window.app)
const btn=action=>page.locator('[data-do="'+action+'"]').first()
const click=async (q,n=150)=>{await btn(q).click({timeout:3200});await wait(n)}
const press=async (k,n=154)=>{await key.press(k);await wait(n)}
const photo=async(k,n=191)=>{await wait(n);await shot(tag+'-'+k)}
const file=(k,i)=>JSON.parse(fs.readFileSync('../testing/class'+k+'-1/save-'+i+'.json'))
const memory='村口的邮车又来了。我还是选了剑士，还是喜欢那把缺了口的铁剑。\n那年下线时说好明天见。今天，我替你把他练到了十八级。'
try{
 await ready()
 await click('start',436);await click('begin',460)
 await page.evaluate(()=>{app.b.warp(-3.87,121.21,Math.PI);app.lens.snap(.36,4.827,.198)})
 await photo('box',700)
 await press('f')
 assert.equal(await page.evaluate(()=>app.modal),'mail')
 await page.locator('#mail-body').fill(memory)
 await photo('write')
 await press('Escape')
 assert(await btn('mail:cancel').isVisible())
 await click('mail:cancel')
 assert.equal(await page.locator('#mail-body').inputValue(),memory)
 await click('mail:put')
 await photo('sealed')
 assert.equal(await page.evaluate(()=>app.vault.read(0).mail.body),memory)
 assert.equal(await page.locator('#my-letter').count(),0)
 await page.reload();await ready();await click('start',533)
 await press('p')
 await click('window:mail')
 assert.equal(await page.evaluate(()=>app.p.mail.lv),1)
 await click('mail:edit')
 assert.equal(await page.locator('#mail-body').inputValue(),memory)
 await click('mail:put')
 await press('Escape')
 assert.equal(await page.evaluate(()=>app.modal),'log')
 console.log('PASS physical postbox, name/body, input cancel, seal at Lv1, reload and edit')
 for(let k=0;k<5;k++){
  await page.evaluate((p)=>{p.mail={...app.p.mail};app.begin(p);app.open('job')},file(k,43))
  await click('career:'+((k%2)+1));await click('promote');await click('promote')
  await photo('promote'+k)
  await click('window:mail')
  await page.waitForSelector('#my-letter[data-drawn]',{timeout:4500})
  await photo('reveal'+k)
  let download=page.waitForEvent('download',{timeout:5500})
  await click('mail:copy')
  let path='../shots/'+tag+'-msg'+k+'.png'
  await (await download).saveAs(path)
  const meta=await sharp(path).metadata()
  assert.equal(meta.width,1728);assert.equal(meta.height,968)
  assert.equal(await page.evaluate(()=>app.vault.read(0).mail.body),memory)
  await click('close')
  assert.equal(await page.evaluate(()=>app.modal),'promoted')
  await click('done')
 }
 console.log('PASS five actual promotion choices using progress fixtures and printout dimensions')
 await press('p');await click('window:mail');await click('mail:erase');await click('mail:remove')
 assert.equal(await page.evaluate(()=>app.vault.read(0).mail),undefined)
 await click('window:mail')
 await page.locator('#mail-body').fill('未'.repeat(93)+'<b>')
 await page.locator('#mail-to').fill('交给我 <test>')
 await click('mail:put')
 await page.waitForSelector('#my-letter[data-drawn]',{timeout:5000})
 await photo('full');assert.equal(await page.evaluate(()=>app.vault.read(0).mail.body.length),96)
 await click('close');await click('tab:4')
 await photo('partial')
 const sizes=await page.evaluate(async()=>{
  app.p.post=Array.from({length:12},(_,i)=>i)
  app.p.visited=app.p.post.slice()
  const rows=[]
  for(let kind of [0,1]){
   app.click('leaf:'+kind)
   for(let i=0;i<12;i++){
    app.click('sketch:'+i)
    const el=document.querySelector('.right-leaf')
    const o=app.data.o
    const source=getComputedStyle(document.querySelector('.vignette'),'::before').backgroundImage
    const img=new Image()
    img.src=source.slice(5,-2)
    await img.decode()
    rows.push([o.type,i,el.offsetHeight,el.scrollHeight,img.naturalWidth,img.naturalHeight])
    app.click('close')
   }
  }
  return rows
 })
 assert.equal(sizes.length,24);assert(sizes.every(([,,a,b,w,h])=>a===b&&w===1536&&h===1024))
 await photo('album')
 await click('sketch:11');await photo('mist')
 await press('ArrowRight');assert.equal(await page.evaluate(()=>app.data.o.i),0)
 await press('ArrowLeft');assert.equal(await page.evaluate(()=>app.data.o.i),11)
 await click('read')
 assert.equal(await page.evaluate(()=>app.modal),'log')
 assert.deepEqual(errors,[])
 console.log('PASS removal, letter boundary, 24 illustrations without clipping, page turn and return')
}catch(e){await photo('error');throw e}finally{await browser.close()}
