import {openGame} from './test.mjs'
let {browser,page,errors,shot}=await openGame({width:+process.env.W||720,height:+process.env.H||468})
try{
 await page.waitForFunction(()=>window.ready,null,{timeout:17000})
 for(let [name,js] of JSON.parse(process.argv[2])){
  await page.evaluate(js)
  await shot(name)
 }
}finally{await browser.close()}
if(errors.length)process.exitCode=1
