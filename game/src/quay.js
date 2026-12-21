import {min,max,abs,segment,mix,smooth} from './math.js'
// Tidal market on the west side of the valley. The upper arcade overlooks
// a separate walkable quay, with a long shallow slope between the two.
export const jettyZ=[16,26,36]
export function inPort(x,z){
 return x<=-113.7&&x>=-168&&z>12.6&&z<39.52
}
export function portWay(x,z){
 if(x>-76||z<8||z>45)return 99
 return min(segment(x,z,-82,18,-107,26),segment(x,z,-107,26,-155,26),
  segment(x,z,-145.87,10,-145.87,42))
}
export function district(x,z,r=0){
 if(x<=-157&&z>29&&z<61.8)return true
 if(x>-76||z<7.2||z>46)return false
 return x< -110+r&&z>11.13-r&&z<41.1+r||portWay(x,z)<3.4+r
}
export const tideZone=(x,z)=>smooth(-108,-117,x)*smooth(10,16,z)*smooth(43,37,z)
export function shoreRise(x,z,land){
 const t=tideZone(x,z)
 if(t<=0)return land
 const rise=1.17+3.116*smooth(-145,-134,x)-.603*smooth(-148.5,-152.8,x)
 const bank=mix(rise,-1.71,smooth(-154,-156.8,x))
 return mix(land,bank,t)
}
export function pier(x,z){
 if(x>=-153.02||x< -166.904||z<14||z>38)return false
 return abs(z-26)<1.949||x>=-163.02&&(abs(z-36)<1.48||abs(z-16)<1.48)
}
export function portFloor(x,z){
 return pier(x,z)?.57:null
}
export function portStone(x,z){
 if(x>-76||z<7||z>46)return 0
 return max(tideZone(x,z)*smooth(-155,-153.8,x),smooth(3.66,1.75,portWay(x,z))*smooth(-77,-117,x)*smooth(-156.5,-151,x))
}
