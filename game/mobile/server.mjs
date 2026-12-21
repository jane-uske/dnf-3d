import fs from 'node:fs'
import http from 'node:http'
import path from 'node:path'
export async function serve(){
 const dir='../proof/mobile/site/',mime={js:'text/javascript',css:'text/css',webmanifest:'application/manifest+json',html:'text/html',webp:'image/webp',png:'image/png',mp3:'audio/mpeg',txt:'text/plain',bin:'application/octet-stream'}
 const server=http.createServer((req,res)=>{
  const file=new URL(req.url,'http://localhost').pathname.slice(1)||'index.html'
  if(!/^(assets\/)?[A-Za-z0-9_.-]+$/.test(file)||!mime[file.split('.').pop()]||!fs.existsSync(dir+file)){res.writeHead(404);res.end();return}
  const size=fs.statSync(dir+file).size
  const range=req.headers.range?.match(/^bytes=(\d+)-(\d*)$/)
  const start=range?+range[1]:0,end=range&&range[2]?Math.min(size-1,+range[2]):size-1
  if(start>=size||start>end){res.writeHead(416);res.end();return}
  const headers={'Content-Type':mime[path.extname(file).slice(1)],'Content-Length':end-start+1,'Accept-Ranges':'bytes','Cache-Control':file.startsWith('assets/')?'public,max-age=31536000,immutable':'no-cache'}
  if(range)headers['Content-Range']='bytes '+start+'-'+end+'/'+size
  res.writeHead(range?206:200,headers)
  if(req.method==='HEAD'){res.end();return}
  const read=fs.createReadStream(dir+file,{start,end})
  read.pipe(res);res.on('close',()=>read.destroy())
 })
 await new Promise(resolve=>server.listen(0,'127.0.0.1',resolve))
 return {url:'http://127.0.0.1:'+server.address().port+'/',close(){server.closeAllConnections();server.close()}}
}

