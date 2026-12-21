import {chromium} from 'playwright-core'
import assert from 'node:assert/strict'
import {pathToFileURL,fileURLToPath} from 'node:url'
import fs from 'node:fs'
const tag=process.argv[2]||'pamphlet'
const executablePath=process.env.CHROME_PATH||'C:/Program Files/Google/Chrome/Application/chrome.exe'
const browser=await chromium.launch({executablePath,headless:true})
let issue=[]
try{
 for(const [width,height] of [[1366,768],[978,760],[753,1010],[390,834],[320,680]]){
  const ctx=await browser.newContext({offline:true,viewport:{width,height},reducedMotion:'reduce'})
  const page=await ctx.newPage()
  page.on('request',q=>{if(/^https?:/.test(q.url()))issue.push(q.url())})
  page.on('pageerror',e=>issue.push(e.message))
  await page.goto(pathToFileURL(fs.existsSync('../outputs/旅人手册.html')?'../outputs/旅人手册.html':'../../outputs/旅人手册.html').href)
  const capture=n=>page.screenshot({path:'../shots/'+tag+'-'+width+'-'+n+'.png'})
  await page.evaluate(async()=>{await Promise.all(Array.from(document.querySelectorAll('img[src]'),el=>{el.loading='eager';return el.decode()}))})
  await capture('top')
  await page.locator('[data-zoom]').first().click()
  assert.ok(await page.locator('dialog[open]').count())
  await page.keyboard.press('Escape')
  for(let i of [2,3,4,7]){
   await page.locator('nav a').nth(i).click({timeout:2600})
   await page.waitForTimeout(102)
   if(i===4){
    const q=page.locator('#p4 details').first()
    await q.locator('summary').first().click()
    assert.ok(await q.getAttribute('open')!==null)
   }
   if(i===2||i===4)await capture('p'+i)
  }
  const result=await page.evaluate(()=>{
   for(let d of document.querySelectorAll('details'))d.open=true
   return [document.body.scrollWidth,...Array.from(document.querySelectorAll('a')).map(a=>a.href).filter(h=>!h.includes('#'))]
  })
  if(result[0]>width)issue.push('overflow '+width+'→'+result[0])
  for(let path of result.slice(1))assert.ok(fs.existsSync(fileURLToPath(path)),path)
  assert.equal(await page.locator('#p3 .class').count(),5)
  assert.equal(await page.locator('#p4 .boss').count(),8)
  console.log(width,height,'checked',result[0],await page.locator('details').count())
  await ctx.close()
 }
 assert.deepEqual(issue,[])
}finally{await browser.close()}
