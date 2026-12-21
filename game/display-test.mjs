import {openGame} from './test.mjs'
import assert from 'node:assert/strict'
const stem=process.argv[2]||'display'
const {page,browser,errors,shot}=await openGame({width:900,height:604,url:process.env.BUILD||'../play.html',mobile:true})
const wait=v=>page.waitForTimeout(v)
const issues=[]
const w=[[393,852],[414,812],[480,806],[520,842],[620,888],[768,1024],[800,1000],[810,1000],[800,900],[822,822],[987,833],[1000,801],[1024,768],[720,405],[852,393],[920,416],[1130,450],[1538,564],[1800,500]]
const ctx=n=>stem+'-'+String(n).padStart(2,'0')
const audit=async n=>{
 const [width,height]=w[n]
 await page.setViewportSize({width,height})
 await page.waitForFunction(([w,h])=>innerWidth===w&&innerHeight===h&&Math.abs(app.W*app.scale-w)<.2&&Math.abs(app.H*app.scale-h)<.2,[width,height],{timeout:3205})
 await wait(140)
 const info=await page.evaluate(()=>{
  const at=e=>typeof e==='string'?document.querySelector(e):e
  const visible=e=>{let b=at(e)?.getBoundingClientRect();return b&&b.width&&b.height?b:null}
  let conflicts=[]
  function check(a,b){
   let A=visible(a),B=visible(b)
   if(A&&B&&A.bottom>B.top+1&&B.bottom>A.top+1&&A.right>B.left+1&&B.right>A.left+1)conflicts.push([a,b])
  }
  check('.mast','.enter')
  check('.last-place','.subtitle')
  for(let a of document.querySelectorAll('.class-entry'))check(a,'.model-note')
  check('.class-book','.model-note')
  check('.class-text','.model-note')
  check('.class-book','.class-text')
  check('.class-grid','.create-box')
  check('#training','#chat')
  check('.t3','.tracker')
  check('#radar','#menu-icons')
  check('.tracker','#menu-icons')
  for(let i=0;i<5;i++)check('.t'+i,'#actionbar')
  check('.pad','#actionbar')
  check('#menu-icons','#actionbar')
  check('.tracker','#radar')
  for(let e of document.querySelectorAll('.view-title .btn,.class-entry,.create-box>*,.class-book,.class-text,.model-note,.start-box .flat,.try-attack,.future,.touching .pad,.touching .tap,.touching .key-slot,.touching #menu-icons button')){
   let b=visible(e)
   if(b&&(b.left<-.25||b.top<-.25||b.right>innerWidth+.25||b.bottom>innerHeight+.25))conflicts.push('edge '+e.className)
  }
  return conflicts
 })
 if(info.length)issues.push({width,height,scene:await page.evaluate(()=>app.page),info})
 if([0,2,5,7,9,12,14,18].includes(n)){
  await shot(ctx(n)+'-'+await page.evaluate(()=>app.page))
 }
}
try{
 await page.waitForFunction(()=>window.ready)
 for(let mode of ['title','create','play']){
  if(mode!=='title')await page.evaluate(m=>app.click(m==='create'?'start':'begin'),mode)
  if(mode==='create'&&process.env.CALLING)await page.evaluate(k=>app.click('class:'+k),+process.env.CALLING)
  await wait(511)
  for(let n=0;n<w.length;n++)await audit(n)
 }
 console.log(w.length*3,'screens / overlaps',JSON.stringify(issues))
 assert.equal(errors.length,0)
 if(!process.env.AUDIT)assert.equal(issues.length,0)
}finally{await browser.close()}

