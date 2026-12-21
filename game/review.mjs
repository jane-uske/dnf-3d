// Print overview for visual QA only.
import fs from 'node:fs'
import sharp from 'sharp'
let root=process.argv[2],re=new RegExp(process.argv[3]||'\\.(?:png|jpg)$'),limit=Number(process.argv[4]||24),start=Number(process.argv[5]||0),cols=Number(process.argv[6]||4)
let files=fs.readdirSync(root).filter(f=>re.test(f)).slice(start,start+limit)
let out=[],w=Number(process.env.RW)||396,h=Math.round(w*(Number(process.env.RATIO)||9/16))
for(let [i,f] of files.entries()){
 let left=(i%cols)*w,top=Math.floor(i/cols)*(h+21)
 out.push({input:await sharp(root+'/'+f).resize(w,h,{fit:'contain'}).toBuffer(),left,top})
 out.push({input:Buffer.from('<svg width="'+w+'" height="21"><text x="3" y="16" font-family="Arial" font-size="15" fill="#aaaaaa">'+f+'</text></svg>'),left,top:top+h})
}
await sharp({create:{width:cols*w,height:Math.ceil(files.length/cols)*(h+21),channels:3,background:'#050510'}}).composite(out).jpeg({quality:85}).toFile('../overview.jpg')
