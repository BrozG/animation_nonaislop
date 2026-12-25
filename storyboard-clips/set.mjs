// Bedroom studio. World units = 1080p pixels at zoom 1. Key light: window, screen left.
import {glyph} from './glyphs.mjs'
export const INK='#0c0a10',FLOOR=800
const {sin,cos,PI}=Math
export function poly(g,p,fill,lw=0,close=true){g.beginPath();p.forEach(([a,b],i)=>i?g.lineTo(a,b):g.moveTo(a,b));if(close)g.closePath();if(fill){g.fillStyle=fill;g.fill()}if(lw){g.lineJoin='round';g.lineCap='round';g.lineWidth=lw;g.strokeStyle=INK;g.stroke()}}
const R=(x,y,w,h)=>[[x,y],[x+w,y],[x+w,y+h],[x,y+h]]
export function cable(g,pts,w=11){ // pts: M + cubic triples
 for(const [lw,c] of [[w,INK],[w*.34,'#57566a']]){g.beginPath();g.moveTo(...pts[0]);for(let i=1;i+2<pts.length;i+=3)g.bezierCurveTo(...pts[i],...pts[i+1],...pts[i+2]);g.lineWidth=lw;g.lineCap='round';g.lineJoin='round';g.strokeStyle=c;g.stroke()}
}
export const U=12.6,LET=[] // sign letters: id, rest pose
{let x=640;for(const ch of 'BY GOAT'){if(ch===' '){x+=46;continue}LET.push({ch,x:x+U*5,y:216,u:U});x+=U*10+22}
 x=640+30;for(const ch of 'STUDIO'){const w=ch==='I'?3.8:10;LET.push({ch,x:x+U*w/2,y:430,u:U});x+=U*w+24}}
export function drawSet(g,z=1,jack=true){
 const L=n=>n/z
 poly(g,R(-900,-600,3900,1500),'#435b66')
 // hard window light across the wall
 poly(g,[[430,40],[1180,-200],[1980,FLOOR],[1090,FLOOR]],'#516c77')
 poly(g,[[1250,-222],[1420,-280],[2330,FLOOR],[2090,FLOOR]],'#516c77')
 // acoustic foam strip
 for(let i=0;i<9;i++){const x=1700+(i%3)*92,y=560-((i/3|0)*92);poly(g,R(x,y,86,86),'#3a4a57',L(4));poly(g,[[x,y+86],[x+43,y+36],[x+86,y+86]],'#2f3d49',L(3));poly(g,[[x+43,y+36],[x+43,y]],null,L(3),false)}
 // window: dusk over the ridge
 poly(g,R(70,96,360,440),'#26242f',L(6))
 poly(g,R(94,120,312,392),'#c9ab98')
 poly(g,[[94,300],[160,238],[205,280],[268,190],[330,270],[406,225],[406,512],[94,512]],'#a08d99')
 poly(g,[[268,190],[330,270],[300,262],[282,280],[262,246],[240,262],[238,232]],'#e2d3c8')
 poly(g,[[94,400],[190,340],[290,395],[406,330],[406,512],[94,512]],'#6e6980')
 for(const [x,y] of [[140,430],[180,455],[250,440],[330,420],[360,460],[300,470]])poly(g,R(x,y,12,10),'#d9b483')
 poly(g,[[250,120],[250,512]],null,L(12),false);poly(g,[[94,316],[406,316]],null,L(12),false);poly(g,R(94,120,312,392),null,L(5))
 poly(g,[[40,70],[128,70],[116,250],[82,380],[96,580],[30,580]],'#6a4a58',L(6));poly(g,[[60,70],[88,70],[76,260],[52,580],[40,580]],'#52394a')
 poly(g,[[96,70],[90,250],[66,380],[74,580]],null,L(3),false)
 poly(g,R(10,56,470,16),'#26242f',L(4))
 // prayer flags, sun-faded
 const fl=['#7f93a8','#d6d0c4','#a8685f','#7d9682','#c3a873'];let P=t=>[470+t*1500,30+74*sin(PI*t)]
 g.beginPath();for(let i=0;i<=30;i++)g.lineTo(...P(i/30));g.lineWidth=L(3);g.strokeStyle=INK;g.stroke()
 for(let i=0;i<17;i++){const [x,y]=P((i+.6)/18);poly(g,[[x,y],[x+52,y+3],[x+49,y+42+(i%3)*3],[x+4,y+44]],fl[i%5],L(3))}
 // shelf
 poly(g,R(1640,610,330,18),'#5d4c58',L(5))
 // wall jack behind the sign's last O
 if(jack){poly(g,R(1562,486,54,62),'#8b8791',L(5));poly(g,R(1596,488,18,58),'#6b6776');poly(g,R(1578,506,22,24),'#26242f',L(3))}
 // skirting + floor
 poly(g,R(-900,FLOOR-26,3900,26),'#2f3f4a',L(4))
 poly(g,R(-900,FLOOR,3900,900),'#4b4253')
 poly(g,[[560,FLOOR],[1150,FLOOR],[1560,1300],[760,1300]],'#5f5466')
 for(const y of [838,892,965,1060])poly(g,[[-900,y],[3000,y]],null,L(3),false)
 for(const [x,y0,y1] of [[300,800,838],[900,838,892],[1500,838,892],[620,892,965],[1250,892,965],[1800,892,965],[380,965,1060],[1080,965,1060]])poly(g,[[x,y0],[x+(x-960)*.06,y1]],null,L(3),false)
}
export function drawSign(g,state,z=1){for(const l of state)if(!l.gone)glyph(g,l.ch,{x:l.x,y:l.y,u:l.u,rot:l.rot??0,ink:5/z,face:'#e65d43',side:'#84373a'})}
export function drawDesk(g,z=1){
 const L=n=>n/z
 poly(g,[[90,800],[820,800],[800,1300],[110,1300]],'#514350',L(6))
 poly(g,[[560,830],[816,830],[800,1300],[575,1300]],'#40343f',L(3))
 poly(g,R(60,776,790,36),'#7a6470',L(6));poly(g,R(60,798,790,14),'#5d4b57')
 // laptop back, seen from the front
 poly(g,[[118,626],[330,626],[346,778],[104,778]],'#39384a',L(6));poly(g,[[118,626],[180,626],[150,778],[104,778]],'#4b4a60')
 poly(g,[[205,700],[225,684],[245,700],[225,720]],'#8b8ba3',L(3))
 // mug
 poly(g,[[700,716],[764,716],[758,778],[706,778]],'#a8b0ae',L(5));poly(g,[[738,716],[764,716],[758,778],[736,778]],'#7c8587');poly(g,[[764,728],[784,730],[780,760],[760,762]],null,L(6))
}
export function foreground(g,kind,dx=0){ // screen space, dark but readable
 g.save();g.translate(dx,0)
 if(kind==='amp'||kind==='both'){poly(g,[[1610,1100],[1600,850],[1960,826],[1980,1100]],'#262433',7);poly(g,[[1636,1100],[1630,884],[1960,862],[1960,1100]],'#343247',4)
  g.beginPath();g.ellipse(1800,1010,112,104,0,0,7);g.fillStyle='#262433';g.fill();g.lineWidth=5;g.strokeStyle=INK;g.stroke();g.beginPath();g.ellipse(1800,1010,48,44,0,0,7);g.fillStyle='#45435c';g.fill();g.stroke()}
 if(kind==='plant'||kind==='both'){for(const [a,l] of [[-1.25,330],[-.95,420],[-.6,400],[-1.6,380],[-.3,320]]){const bx=10,by=1110,ex=bx+cos(a)*l,ey=by+sin(a)*l,nx=-sin(a)*44,ny=cos(a)*44,mx=bx+cos(a)*l*.5,my=by+sin(a)*l*.5
   poly(g,[[bx,by],[mx+nx,my+ny],[ex,ey]],'#24373a',0);poly(g,[[bx,by],[mx-nx,my-ny],[ex,ey]],'#31494a',0);poly(g,[[bx,by],[mx+nx,my+ny],[ex,ey],[mx-nx,my-ny]],null,6)}}
 g.restore()
}
