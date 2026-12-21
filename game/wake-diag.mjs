import {openGame} from './test.mjs'
let {browser,page,shot}=await openGame()
try{
 console.log(await page.evaluate(()=>[Object.keys(window.MEDIA).length,...['ironfront','emberhall','logo','marchatlas'].map(n=>[n,window.MEDIA[n]?.slice(0,60)])]))
 await page.waitForFunction(()=>window.ready||document.querySelector('#progress')?.textContent.includes('异常'),null,{timeout:42000}).catch(()=>{})
 console.log(await page.evaluate(()=>document.querySelector('#progress')?.textContent))
 await shot('wake-diag')
}finally{await browser.close()}
