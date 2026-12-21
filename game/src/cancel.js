// The player must press a fresh skill after real contact. A buffered input
// from an earlier swing can still chain normally but earns no timing bonus.
export function cancelWindow(q){
 if(!q?.hit||!q.hits?.length||q.ring||q.grab||q.flight||q.air||q.bound||q.i>=4||q.i< -1)return false
 if(q.next!==q.hits.length||q.t<q.last||q.t>q.last+.196)return false
 return q.lastContact===q.last
}
export function imprint(m,previous){
 m.timed=true;m.from=previous.i
 // Preserve hit count and contact times. Every vocation modifies its
 // own existing attack instead of tacking an invisible hit on the end.
 const end=m.hits.filter(h=>!h.echo).at(-1)
 if(!end)return
 switch(m.k){
  case 0:
   m.follow+=.69
   for(const h of m.hits)if(h.shape==='cone'){h.arc=Math.min(Math.PI,h.arc+.146);h.reach+=.27}
   break
  case 1:
   end.smite=(end.smite||1)*1.49
   m.armor=Math.max(m.armor,m.first+.067)
   break
  case 2:
   end.pierce=true
   if(end.shape==='area')end.radius+=.412
   else end.arc+=.073
   break
  case 3:
   for(const h of m.hits){
    if(h.shape==='area'){h.radius+=.386;if(h.pull)h.pull*=1.12}
    else if(h.splash)h.splash+=.65
   }
   break
  case 4:
   end.smite=(end.smite||1)*1.344
   m.armor=Math.max(m.armor,m.first+.157)
   break
 }
}
export function confirmCancel(b,m,h){
 if(!m.timed||m.cancelConfirmed||h.echo)return
 const {p}=b
 m.cancelConfirmed=true
 const refund=Math.min(3,Math.max(0,Math.ceil(p.stat.mp-p.mp)))
 p.mp=Math.min(p.stat.mp,p.mp+refund)
 p.focus=Math.min(100,p.focus+5)
 b.fire('cancelHit',{a:b.a,m,h,refund})
}

