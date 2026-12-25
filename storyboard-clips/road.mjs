// Sikkim hill road. sx = how far the camera has tracked right (world px). Key light: sun, screen left.
import {poly,INK} from './set.mjs'
const {sin,cos,PI,floor}=Math,rnd=s=>{const x=sin(s*91.7+4.1)*43758.5453;return x-floor(x)}
const tile=(sx,k,w,fn)=>{const o=sx*k,a=floor((o-900)/w),b=floor((o+2900)/w);for(let i=a;i<=b;i++)fn(i*w-o,((i%7)+7)%7)}
export function road(g,sx=0,t=0,z=1){
 const L=n=>n/z
 poly(g,[[-900,-600],[2900,-600],[2900,700],[-900,700]],'#c3ccc9')
 tile(sx,.03,2400,x=>{poly(g,[[x,470],[x+240,300],[x+420,352],[x+700,120],[x+860,210],[x+960,170],[x+1240,350],[x+1500,260],[x+1900,400],[x+2400,470]],'#9fb0b6')
  poly(g,[[x+700,120],[x+860,210],[x+960,170],[x+1080,250],[x+980,236],[x+930,280],[x+850,238],[x+760,300],[x+700,220],[x+610,262],[x+590,206]],'#eceae2')})
 tile(sx,.12,1700,x=>poly(g,[[x,720],[x,390],[x+260,300],[x+560,380],[x+900,270],[x+1250,390],[x+1700,390],[x+1700,720]],'#71888d'))
 tile(sx,.3,1500,(x,i)=>{poly(g,[[x,720],[x,450],[x+330,360],[x+700,440],[x+1040,350],[x+1500,450],[x+1500,720]],'#546d70')
  for(let k=0;k<7;k++){const hx=x+90+k*205+rnd(k+i)*50,hy=500+rnd(k*3)*50-(k%2)*46,w=96+rnd(k)*36;poly(g,[[hx,hy],[hx+w,hy],[hx+w,hy+100],[hx,hy+100]],['#8d8f92','#a39a8e','#7f9190'][k%3],L(4));poly(g,[[hx+w*.66,hy],[hx+w,hy],[hx+w,hy+100],[hx+w*.66,hy+100]],'rgba(30,34,52,.28)');poly(g,[[hx-10,hy],[hx+14,hy-26],[hx+w-14,hy-26],[hx+w+10,hy]],['#7b5358','#56707a','#6c7a62'][(k+i)%3],L(4));for(let q=0;q<3;q++)poly(g,[[hx+12+q*28,hy+22],[hx+28+q*28,hy+22],[hx+28+q*28,hy+44],[hx+12+q*28,hy+44]],'#3d4c58')}})
 tile(sx,.55,900,(x,i)=>{for(let k=0;k<3;k++){const px=x+60+k*290+rnd(k+i*3)*90,h=230+rnd(k+i)*90;poly(g,[[px,640-h],[px+66,640],[px-66,640]],'#33494b',L(5));poly(g,[[px,640-h],[px+66,640],[px+10,640]],'#283b3f')}})
 // lungdar flag poles
 tile(sx,.85,1150,(x,i)=>{for(let k=0;k<3;k++){const px=x+640+k*74,top=196+k*22;poly(g,[[px,top],[px,660]],null,L(9),false);const c=['#8296ab','#dcd6c8','#a86a60'][k],w=j=>9*sin(t*.55+j*1.1+k)
  poly(g,[[px+4,top+14],[px+40+w(0),top+20],[px+36+w(1),top+130],[px+42+w(2),top+240],[px+4,top+246]],c,L(4))}})
 // parapet + road
 poly(g,[[-900,612],[2900,612],[2900,690],[-900,690]],'#8f8d92',L(6));poly(g,[[-900,612],[2900,612],[2900,630],[-900,630]],'#aeaaa8')
 tile(sx,1,260,x=>{poly(g,[[x,632],[x+130,632],[x+118,690],[x-12,690]],'#5b5966');poly(g,[[x,612],[x-12,690]],null,L(4),false)})
 poly(g,[[-900,690],[2900,690],[2900,1700],[-900,1700]],'#4d4b5a');poly(g,[[-900,690],[2900,690],[2900,722],[-900,722]],'#3c3a49',L(5))
 tile(sx,1,2100,x=>poly(g,[[x+200,724],[x+980,724],[x+1500,1700],[x+300,1700]],'#5d5b6a'))
 tile(sx,1,420,x=>poly(g,[[x,948],[x+210,948],[x+196,972],[x-16,972]],'#a9a59f',L(4)))
 tile(sx,1,730,(x,i)=>{poly(g,[[x+90,800],[x+150,796],[x+200,812],[x+140,820]],'#403e4d');poly(g,[[x+470,880],[x+540,872],[x+560,888]],'#403e4d')})
}
export function verge(g,sx){tile(sx,1.7,620,(x,i)=>{for(let k=0;k<6;k++){const a=-PI/2+(k-2.5)*.36+rnd(k+i)*.1,l=130+rnd(k*2+i)*90,bx=x+k*12,ex=bx+cos(a)*l,ey=1100+sin(a)*l,nx=-sin(a)*17,ny=cos(a)*17,mx=(bx+ex)/2,my=(1100+ey)/2;poly(g,[[bx,1100],[mx+nx,my+ny],[ex,ey],[mx-nx,my-ny]],k%2?'#2d4340':'#24373a',6)}})}
