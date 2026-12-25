import * as THREE from 'three'
import {loadAtlas,createActor} from '../by-goat-studio/assets/rig/actors.mjs'
import {cleanAtlas} from '../by-goat-studio/assets/rig/clean.mjs'
import {makeCast} from './cast.mjs'
import {glyph} from './glyphs.mjs'
import {INK,LET,U,poly,cable,drawSet,drawSign,drawDesk,foreground} from './set.mjs'
export const W=1920,H=1080,FPS=24,N=120
const {sin,cos,PI,min,max,abs,floor,pow}=Math
const clamp=(x,a=0,b=1)=>min(b,max(a,x)),lerp=(a,b,t)=>a+(b-a)*t
const out=t=>1-pow(1-clamp(t),3),inn=t=>pow(clamp(t),2.2)
const back=t=>{t=clamp(t);const c=1.9;return 1+(c+1)*pow(t-1,3)+c*pow(t-1,2)}
const atlas=cleanAtlas(await loadAtlas()),K=makeCast(atlas),{broz,goat,put,cell,forearm,face}=K
export const canvas=()=>atlas.createCanvas(W,H)
const rnd=s=>{const x=sin(s*127.1+11.7)*43758.5453;return x-floor(x)}

// ---- sign physics: the cut cable whips right-to-left through the letters (frames from the snap at 42)
const HITS={O2:48,I:48,D:49,U:49,T2:50,S:51,Y:51,B:52}
const REST={O2:[1590,925,.2],I:[1480,1000,1.4],D:[1165,985,-.25],U:[1010,990,2.98],T2:[1085,895,1.68],S:[1270,1000,.5],Y:[865,1000,-1.2],B:[935,900,.3]}
const names=[];{const seen={};for(const l of LET){seen[l.ch]=(seen[l.ch]??0)+1;names.push(l.ch+(l.ch==='O'||l.ch==='T'?seen[l.ch]:''))}}
function sign(f){return LET.map((l,i)=>{
 const n=names[i],h=HITS[n];if(!h){ // GOAT stays; it rattles when the cable passes, and the T slips at the end
  const j=f>=48&&f<58?sin((f-48)*2.4+i)*.05*pow(.75,f-48):0
  const slip=n==='T1'?clamp((f-111)/2)*.2+(f>=113&&f<117?[.05,-.03,.015,0][floor(f-113)]:0):0
  return {...l,n,rot:j+slip,y:l.y+slip*46,x:l.x+slip*22}}
 if(f<h)return {...l,n}
 const [rx,ry,rr]=REST[n],g=17,vy0=-14-rnd(i)*12,dy=ry-l.y,T=(-vy0+Math.sqrt(vy0*vy0+2*g*dy))/g,t=f-h
 const spin=rr+(rnd(i+9)>.5?1:-1)*PI*2*(n==='S'?0:.5)
 if(t<T)return {...l,n,x:lerp(l.x,lerp(l.x,rx,.86),t/T),y:l.y+vy0*t+g*t*t/2,rot:spin*t/T}
 const v=(vy0+g*T)*.24,T2=2*v/g,b=t-T // one damped rebound, then rest
 const x=lerp(lerp(l.x,rx,.86),rx,out(b/T2))
 if(b<T2)return {...l,n,x,y:ry-(v*b-g*b*b/2),rot:lerp(spin,rr+Math.round((spin-rr)/(2*PI))*2*PI,out(b/T2)),land:h+T}
 return {...l,n,x:rx,y:ry,rot:rr,land:h+T}
})}
export const lands=()=>LET.map((l,i)=>[names[i],HITS[names[i]]]).filter(a=>a[1]).map(([n])=>{for(let f=48;f<90;f+=.25){const s=sign(f).find(l=>l.n===n);if(s.land)return [n,s.land]}})

function cam(g,cx,cy,z,fn,rot=0){g.save();g.translate(W/2,H/2);g.rotate(rot);g.scale(z,z);g.translate(-cx,-cy);fn(z);g.restore()}
function shadow(g,x,y,w,a=1){g.save();g.globalAlpha=a;g.beginPath();g.ellipse(x+w*.22,y,w,w*.13,0,0,7);g.fillStyle='#332c3b';g.fill();g.restore()}
function stand(actor,x,y,s,dir=1){ // idle stance from the shared rig: legs planted, weight even
 actor.move('walkCycle',dir,0).seek(0);const b=actor.bones,g=actor.bones.squareHead,L=g?66:132,sole=g?18:22
 for(const k of ['leftLeg','rightLeg']){const s=k==='leftLeg'?1:-1;b[k].rotation.z=.10*s;b[k+'Shin'].rotation.z=-.04*s;b[k+'Foot'].rotation.z=-.06*s}
 b.body.scale.set(dir,1,1);const hip=2*L-4;b.legs.position.y=-hip-sole;(b.torso??b.torsoHoodie).position.y=-hip-sole;(b.torso??b.torsoHoodie).rotation.z=0
 actor.root.position.set(x,y,0);actor.root.scale.setScalar(s);return actor}
const goatRig=(parts={})=>createActor(THREE,'goat',{atlas,inPlace:true,parts})
const brozRig=(parts={})=>createActor(THREE,'broz',{atlas,inPlace:true,parts})
const MICARM={x:-116,y:-56,rot:PI+.30,len:92,hand:1,hw:84,hrot:-.12}
// mic socket in Broz units (base of the handset) for MICARM
const socket=[-112,-136]
function frays(g,x,y,a,s=1){g.save();g.translate(x,y);g.rotate(a);g.scale(s,s);for(const [r,c] of [[-.5,'#c98a4a'],[0,'#d9a766'],[.45,'#c98a4a']]){g.beginPath();g.moveTo(0,0);g.quadraticCurveTo(14,r*14,26*cos(r),30*sin(r));g.lineWidth=7;g.strokeStyle=INK;g.stroke();g.lineWidth=3;g.strokeStyle=c;g.stroke()}g.restore()}
function spark(g,x,y,r,n,seed,c='#ffd66b'){for(let i=0;i<n;i++){const a=i/n*2*PI+rnd(seed+i)*.5,l=r*(.55+rnd(seed+i*3)*.6),w=.20;poly(g,[[x+cos(a-w)*r*.3,y+sin(a-w)*r*.3],[x+cos(a)*l,y+sin(a)*l],[x+cos(a+w)*r*.3,y+sin(a+w)*r*.3]],c,4)}}

// ---- shots
function s1(g,f,d){ // greeting; goat sneaks in along the cable
 const z=1.12+.03*out(f/18)
 cam(g,850,540,z,z=>{
  drawSet(g,z);drawSign(g,sign(0),z)
  const talk=[1,3,4,3,8,4,1,3,14][d/2],nod=[0,.03,.05,.02,-.02,.03,0,.03,.05][d/2]
  const wave=[-.5,-.2,.15,.35,.1,-.2,.1,.3,.1][d/2],up=back(d/6)
  const P=[410,846],s=1.36
  broz(g,{x:P[0],y:P[1],s,flip:-1,rot:nod*.3,head:{id:1,eyes:d===10?14:1,mouth:talk,rot:-nod},
   back:g=>forearm(g,{x:104,y:lerp(-20,-84,up),rot:PI-.42-wave*.5,len:96,hand:15,hw:92}),front:g=>forearm(g,MICARM)})
  const m=[P[0]-socket[0]*s,P[1]+socket[1]*s]
  drawDesk(g,z)
  cable(g,[m,[m[0]+20,760],[640,740],[740,772],[840,806],[800,960],[980,950],[1180,940],[1300,1000],[1470,900],[1590,820],[1600,650],[1588,520]],10/z*1.1)
  const a=goatRig({EYES:8,MOUTH:14}).move('sneakCycle',-1).seek(d/24*2)
  const x=1640-d*8;shadow(g,x,985,110);a.root.position.set(x,985,0);a.root.scale.setScalar(1.25);a.draw(g)
 });foreground(g,'plant',-60)
}
function bg(g,cx,cy,z){cam(g,cx,cy,z,z=>{drawSet(g,z,false)})}
function s2(g,f,d){ // spots the cable, perks, grabs
 bg(g,1380+f*.6,640,2.0);const k=d/2 // 0..6
 const e=[3,3,27,27,2,2,2][k],id=[2,2,11,11,2,2,2][k],m=[1,1,24,24,5,5,5][k]
 const pop=k===2?1.06:k===3?.98:1,grab=clamp((f-9)/3),pull=back(grab)
 const gx=1060+(k>=5?30:0),gy=1130-(k===2?34:0)
 const cy=lerp(905,820,pull),cx=lerp(700,770,pull)
 goat(g,{x:gx,y:gy,s:2.8,chest:k>=5?2:1,arms:k<4?1:0,sy:pop,sx:2-pop,rot:[0,-.02,0,0,-.05,.05,.07][k],
  head:{id,eyes:e,mouth:m,rot:[0,-.06,0,.02,-.09,.03,.05][k],x:[0,-8,0,0,-14,6,10][k]}})
 cable(g,[[-40,700],[200,lerp(980,790,pull)],[450,lerp(1010,835,pull)],[cx,cy],[lerp(980,900,pull),lerp(830,820,pull)],[1500,lerp(1040,860,pull)],[1980,640]],34)
 if(k>=4){const r=back((f-8)/3);put(g,cell('goat','ARMS',11),lerp(1010,905,r),lerp(1040,900,r),350,{flip:-1,rot:.12});put(g,cell('goat','ARMS',11),lerp(1290,1185,r),lerp(1050,940,r),350,{flip:-1,rot:.30})}
 foreground(g,'plant',-150)
}
function s3(g,f,d){ // jaw insert; snap on 42
 const snap=f>=10,k=f-10
 if(snap){g.fillStyle='#4a1a33';g.fillRect(0,0,W,H);for(let i=0;i<26;i++){const a=i/26*2*PI+rnd(i+k*31)*.16,w=.03+rnd(i)*.035;poly(g,[[960+cos(a)*430,600+sin(a)*330],[960+cos(a-w)*1500,600+sin(a-w)*1500],[960+cos(a+w)*1500,600+sin(a+w)*1500]],k?'#6b2a42':'#7d3450')}}
 else bg(g,1450,560,3.4)
 const tight=clamp((f-4)/6),sh=snap?0:(f%2?1:-1)*tight*7,bite=f>=4
 const s=5.6,hx=960+(snap?(k?-20:30):sh*.4),hy=430+(snap?-30:bite?8+tight*10:0)
 face(g,'goat',{id:1,eyes:snap?6:bite?2:1,mouth:0,x:hx/1,y:hy,w:278*s,sx:snap?1.05:1,sy:snap?.95:1,rot:snap?(k?.05:-.05):sh*.0012})
 const mx=hx,my=hy+180,mw=480
 const jaw=cell('goat','MOUTH',bite&&!snap?13:snap?12:8),jh=mw*jaw.height/jaw.width*(snap?.52:bite?.95:1.02)
 const draw=()=>{const w=snap?mw*.62:mw;g.drawImage(jaw,mx-w/2,my-120,w,jh)}
 draw()
 const cy=my-120+jh*(snap?.6:bite?.70:.74)
 if(!snap){const y=cy+sh,sag=lerp(120,0,clamp(f/5))
  cable(g,[[-60,cy+40+sag],[300,cy+30+sag],[640,y],[960,y],[1280,y],[1600,cy-60+sag],[1990,cy-150+sag]],lerp(96,74,tight))
  // upper teeth close over the cable
  g.save();g.beginPath();g.rect(mx-mw*.44,my-120,mw*.88,jh*(bite?.70:.66)+tight*10);g.clip();draw();g.restore()
 }else{
  const r=k?1:.55;cable(g,[[-60,cy+20],[120,cy-60*r],[300-160*r,cy-200*r],[620-280*r,cy-150*r]],74);frays(g,620-280*r,cy-150*r,.3,3.2)
  cable(g,[[1990,cy-190],[1800,cy-60*r],[1600+80*r,cy+170*r],[1300+240*r,cy+90*r]],74);frays(g,1300+240*r,cy+90*r,PI+.3,3.2)
  for(const [x,y,q] of [[620-280*r,cy-150*r,1],[1300+240*r,cy+90*r,2]])spark(g,x+(q===1?40:-40),y,k?250:190,9,q*7+k*5,k?'#e8b95a':'#fff3cf')
 }
}
const GX=1330
function whip(f){ // free end of the sign-side cable after the cut (f = global frame)
 const A=[1588,520],t=f-44
 const path=[[1400,700],[1700,560],[1690,300],[1480,190],[1250,300],[900,240],[760,330],[1000,560],[1390,700],[1560,820],[1640,810],[1590,824],[1566,824],[1586,822],[1580,822]]
 const i=min(path.length-1,t*1.05),a=path[floor(i)],b=path[min(path.length-1,floor(i)+1)],u=i-floor(i),E=[lerp(a[0],b[0],u),lerp(a[1],b[1],u)]
 const dx=E[0]-A[0],dy=E[1]-A[1],bend=t<9?.45:.12
 return [A,[A[0]+dx*.2+dy*bend,A[1]+dy*.2-dx*bend+(t<9?0:70)],[A[0]+dx*.7+dy*bend,A[1]+dy*.7-dx*bend],E]
}
function s4(g,f,d){ // wide: recoil, the sign comes down
 const F=44+f,sh=F>=56&&F<62?[9,-7,5,-3,2,0][F-56]:0
 cam(g,960,540+sh,1+.0,z=>{
  drawSet(g,z);const S=sign(F),down=S.filter(l=>HITS[l.n]&&F>=HITS[l.n])
  drawSign(g,S.filter(l=>!down.includes(l)),z)
  const k=floor(d/2),shock=F>=52
  broz(g,{x:410,y:836,s:1.22,flip:-1,chest:shock?15:1,sy:F===52||F===53?1.05:1,head:{id:shock?15:1,eyes:shock?7:F<48?33:5,mouth:shock?18:F<48?2:18,rot:shock?0:-.06},
   front:g=>forearm(g,shock?{...MICARM,rot:PI+.16,x:-124,y:-22,len:74}:MICARM)})
  drawDesk(g,z)
  const c=whip(F)
  // Broz-side end drops off the desk
  const q=out(f/7);cable(g,[F>=52?[552,712]:[545,680],[575,750],[690,740],[760,772],[850,800],[lerp(980,850,q),lerp(700,900,q)],[lerp(1080,868,q),lerp(660,986,q)]],10)
  const behind=down.filter(l=>['T2','B'].includes(l.n)),front=down.filter(l=>!behind.includes(l))
  for(const l of behind)if(l.land)shadow(g,l.x,l.y+70,70,.8);drawSign(g,behind,z)
  const a=stand(goatRig({EYES:F<50?4:F<58?5:1,MOUTH:2,HEAD:3}),GX,982,1.22);shadow(g,GX,982,120)
  const hop=F>=56&&F<58?-10:0;a.root.position.y+=hop;a.draw(g)
  cable(g,c,10);frays(g,...c[3],Math.atan2(c[3][1]-c[2][1],c[3][0]-c[2][0]),.8)
  for(const l of front)if(l.land)shadow(g,l.x,l.y+72,76,.8);drawSign(g,front,z)
  for(const l of down)if(l.land&&F-l.land<6&&F>=l.land){const t=(F-l.land)/6;for(const q of [-1,1])for(let i=0;i<2;i++){g.beginPath();g.ellipse(l.x+q*(70+i*34+t*50),l.y+66-i*10-t*16,(26-i*6)*(1-t),(17-i*4)*(1-t),0,0,7);g.fillStyle='#a3929c';g.fill();g.lineWidth=4;g.strokeStyle=INK;g.stroke()}}
 });foreground(g,'amp',90)
}
function s5(g,f,d){ // chews the S, dead calm
 bg(g,1340,620,2.0);const k=d/2,ch=[0,1,0,1,0,1][k]
 goat(g,{x:960,y:1165,s:3.05,arms:1,head:{id:1,eyes:k<3?1:k===3?14*0+11:12,mouth:13,mh:ch?.8:1.02,mw:1.15,rot:[0,.03,0,-.03,0,.03][k],y:-213+ch*4,sy:ch?.98:1,
  over:(g,x,y)=>{const u=5.4;glyph(g,'S',{face:'#e65d43',side:'#84373a',x:x+10,y:y+48+(ch?-4:3),u,rot:.22+(ch?.12:-.05),ink:2.6,depth:1.2})
   // front teeth over the letter
   const m=cell('goat','MOUTH',13),w=64,h=w*m.height/m.width*(ch?.8:1.02);g.save();g.beginPath();g.rect(x-w/2,y-h*.35,w,h*.60);g.clip();g.drawImage(m,x-w/2,y-h*.35,w,h);g.restore()}}})
 for(let i=0;i<7;i++){const t0=floor(i/2)*4+2,t=f-t0;if(t<0||t>8)continue;const q=rnd(i)>.5?1:-1,x=1000+q*(20+t*(9+rnd(i+4)*14)),y=800-t*(16*rnd(i+2)+6)+t*t*6;g.save();g.translate(x,y);g.rotate(t*.5+i);poly(g,[[-13,-9],[11,-12],[15,8],[-7,13]],'#e65d43',5);g.restore()}
 g.save();g.translate(-20,150);glyph(g,'O',{x:300,y:960,u:27,rot:.5,ink:9,face:'#8c4c4c',side:'#4e2a38'});g.restore()
 foreground(g,'amp',60)
}
function s6(g,f,d){ // double take
 bg(g,560,520,1.9);const k=d/2 // 0..4
 const slack=(g)=>{const j=[0,3,-10,6,-2][k];cable(g,[[-128,-92],[-136,-50],[-176,-60],[-180+j,-118],[-184+j,-160],[-216+j,-150],[-214+j,-104]],9);frays(g,-214+j,-104,1.6,.6);forearm(g,{...MICARM,x:-122,y:-16,rot:PI+.22,len:66})}
 const base={x:930,y:1230,s:2.35,flip:-1}
 if(k<2)broz(g,{...base,head:{id:1,eyes:k?14:10,mouth:32,rot:k?-.05:0,y:-324+k*5},front:slack})
 else if(k===2)broz(g,{...base,sx:1.08,sy:.95,chest:9,head:{id:47,flip:1,eyes:43,mouth:45,rot:.05},front:slack})
 else broz(g,{...base,chest:15,sy:k===3?1.07:1,sx:k===3?.95:1,head:{id:15,w:255,eyes:k===3?48:7,mouth:19,mw:k===3?1.5:1.35,ew:1.12},front:slack})
 foreground(g,'plant',-40)
}
function s7(g,f,d){ // ABEY!
 const z=lerp(1.35,1,out(f/4)),amp=f>=2&&f<8?[22,-17,12,-8,5,-2][f-2]:0
 g.fillStyle='#3d1730';g.fillRect(0,0,W,H)
 const T=floor(f/2);for(let i=0;i<44;i++){const a=i/44*2*PI+(rnd(i+T*13)-.5)*.10,w=.012+rnd(i+T*5)*.03,r=560+rnd(i*3+T)*190;poly(g,[[1130+cos(a)*r,560+sin(a)*r*.8],[1130+cos(a-w)*2300,560+sin(a-w)*2300],[1130+cos(a+w)*2300,560+sin(a+w)*2300]],i%3?'#5c2540':'#7a3a4c')}
 g.save();g.translate(960+amp,540-amp*.6);g.scale(z,z);g.translate(-960,-540)
 const jaw=[1.1,1.55,1.6,1.5,1.6,1.45,1.55][T]
 broz(g,{x:1375,y:1260,s:2.5,flip:-1,chest:7,rot:.05,head:{id:44,w:240,eyes:9,mouth:f<2?21:20,mw:jaw,x:6,y:-330+(T%2)*3,rot:-.05,ew:1.1}})
 const r=back((f-1)/4);if(f>=1){const h=lerp(300,560,r);put(g,cell('broz','HANDS',3),lerp(1150,905,r),lerp(1150,860,r),h,{rot:-.16+(T%2)*.015})}
 g.restore()
 'ABEY!'.split('').forEach((c,i)=>{const t=(f-2-i*.6)/4;if(t<=0)return;const e=back(t),u=lerp(44,24,min(1.06,e));glyph(g,c,{x:190+[0,262,524,786,985][i]*.98+amp*.7,y:235+[14,-8,10,-12,4][i]+amp*.4,u:u*(i===4?1.08:1),rot:[-.10,.05,-.04,.07,.13][i],face:'#fbe9c8',side:'#c25a48',depth:1.6,ink:11})})
}
function s8(g,f,d){ // bolt, chase, empty room
 const F=100+f,sh=f<9?sin(f*2.1)*4*(1-f/9):0
 cam(g,960,540+sh,1,z=>{
  drawSet(g,z);const S=sign(F).filter(l=>l.n!=='S'),up=S.filter(l=>!HITS[l.n])
  drawSign(g,up,z);cable(g,whip(80),10);frays(g,1580,822,1.6,.8)
  drawDesk(g,z);cable(g,[[690,772],[730,760],[790,770],[840,796],[866,820],[850,900],[868,986]],10);frays(g,868,986,1.5,.8)
  const down=S.filter(l=>HITS[l.n]);for(const l of down)shadow(g,l.x,l.y+72,76,.8);drawSign(g,down,z)
  const n=floor(f/2)
  const bx=f<4?620-f*8:588+(f-4)*(f-4)*21+(f-4)*30,gx=f<2?GX-f*14:GX-28+(f-2)*(f-2)*17+(f-2)*20
  if(bx<2300){const a=brozRig({EYES:9,MOUTH:20,rightHand:25,leftHand:25}).move('panicRun',1).seek(n/12);shadow(g,bx,1000,150);a.root.position.set(bx,1000,0);a.root.scale.setScalar(.98);a.draw(g)}
  if(gx<2300){const a=goatRig({EYES:6,MOUTH:13}).move('panicRun',1).seek(n/12);shadow(g,gx,985,120);a.root.position.set(gx,985,0);a.root.scale.setScalar(1.22);a.draw(g)
   a.root.updateMatrixWorld(true);const m=a.bones.squareHead.localToWorld(new THREE.Vector3(26,66,0));glyph(g,'S',{face:'#e65d43',side:'#84373a',x:m.x,y:m.y,u:6,rot:.7+(n%2)*.14,ink:4})}
  for(const [x0,t0] of [[GX-60,2],[GX+140,5],[600,4],[860,7],[1300,9],[1650,10]]){const t=(f-t0)/7;if(t<0||t>=1)continue;for(let i=0;i<3;i++){const r=(34-i*7)*(t<.25?t*4:1-(t-.25)/.75);g.beginPath();g.ellipse(x0-i*44-t*60,985-i*12-t*24,r*1.2,r*.85,0,0,7);g.fillStyle='#a3929c';g.fill();g.lineWidth=5;g.strokeStyle=INK;g.stroke()}}
 });foreground(g,'amp',90)
}
export const SHOTS=[[0,18,s1],[18,32,s2],[32,44,s3],[44,64,s4],[64,76,s5],[76,86,s6],[86,100,s7],[100,120,s8]]
export function render(g,F){const [a,,fn]=SHOTS.find(s=>F>=s[0]&&F<s[1]),f=F-a;g.setTransform(1,0,0,1,0,0);g.globalAlpha=1;g.fillStyle='#000';g.fillRect(0,0,W,H);g.save();fn(g,f,floor(f/2)*2);g.restore()}
