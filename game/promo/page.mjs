import {out,temp} from './common.mjs'
import {baseName} from './publish.mjs'
import sharp from 'sharp'
import fs from 'node:fs'
const bg=fs.readFileSync(temp+'backdrop.webp').toString('base64')
let page=fs.readFileSync('theater.html','utf8')
for(let i=0;i<2;i++){
 const card=await sharp(temp+(i===1?'port':'land')+'-card.jpg').resize(i?960:1740).webp({quality:91}).toBuffer()
 page=page.replaceAll('COVER'+(i+1),'data:image/webp;base64,'+card.toString('base64')).replaceAll('VIDEO'+(i+1),'宣传片/'+baseName(i)).replaceAll('LIGHT'+(i+1),'宣传片/'+baseName(i,true))
}
page=page.replaceAll('BACKDROP','data:image/webp;base64,'+bg)
fs.writeFileSync(out+'先看预告.html',page)
console.log('theater',Buffer.byteLength(page))

