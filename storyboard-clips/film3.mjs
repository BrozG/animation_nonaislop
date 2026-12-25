// "Clip 01" from Director Easy: 6 beats x 24 frames. Hole rescue, then the bum dance. Board px x1.5 = screen px.
import * as THREE from 'three'
import {loadAtlas,createActor} from '../by-goat-studio/assets/rig/actors.mjs'
import {cleanAtlas} from '../by-goat-studio/assets/rig/clean.mjs'
import {INK,poly} from './set.mjs'
import {road,verge} from './road.mjs'
import {makeBack} from '../by-goat-studio/assets/rig/back.mjs'
export const W=1920,H=1080,N=144
const {sin,cos,PI,min,max,floor,pow,abs}=Math
const clamp=(x,a=0,b=1)=>min(b,max(a,x)),lerp=(a,b,t)=>a+(b-a)*t,out=t=>1-pow(1-clamp(t),2.4),inn=t=>pow(clamp(t),2.2)
const rnd=s=>{const x=sin(s*127.1+11.7)*43758.5453;return x-floor(x)}
const atlas=cleanAtlas(await loadAtlas()),back=makeBack(atlas);export const canvas=()=>atlas.createCanvas(W,H),lands=()=>[]
const S={broz:.89,goat:1.10},SX=1010,HOLE=[486,884,196,50],BX=573,GX=1116,BY=990,GY=842 // BX,GX from the board
function pose(g,who,x,y,p,dir=1,parts={},o={}){
 const a=createActor(THREE,who,{atlas,inPlace:true,parts}).move('sneakCycle',dir).seek(0),b=a.bones,t=b.torso??b.torsoHoodie,s=o.s??S[who]
 b.body.position.set(0,0,0);b.body.rotation.z=o.rot??0;b.body.scale.set(dir*(o.sx??1),o.sy??1,1);b.legs.position.set(0,0,0);t.position.set(0,0,0);t.rotation.z=p.chest??0;const h=b.squareHead??b.headGroup;h.rotation.z=p.head??0
 for(const [i,k] of ['leftLeg','rightLeg'].entries()){const [q,w,e]=p.legs[i];b[k].rotation.z=q;b[k+'Shin'].rotation.z=w;b[k+'Foot'].rotation.z=e}
 b.rightArmMic.rotation.z=p.arms[0];b.leftArm.rotation.z=p.arms[1]
 a.root.position.set(x,y,0);a.root.scale.setScalar(s);a.draw(g);a.root.updateMatrixWorld(true);const v=h.getWorldPosition(new THREE.Vector3());return [v.x,v.y]}
const ST=[[.30,.10,-.40],[-.30,.12,.18]],P={
 stand:{chest:.02,head:0,legs:ST,arms:[.35,-.35]},
 sob:{chest:-.10,head:-.16,legs:ST,arms:[.75,-.75]},
 reach:{chest:.62,head:-.35,legs:[[-.95,1.45,-.5],[.15,.5,-.65]],arms:[-1.0,-.8]},
 heave:{chest:-.28,head:-.10,legs:[[-.75,1.1,-.35],[.2,.35,-.55]],arms:[-1.5,-1.3]},
 lift:{chest:.0,head:.0,legs:[[.38,.25,-.63],[-.62,.45,.17]],arms:[2.85,-2.85]},
 crouch:{chest:.5,head:-.3,legs:[[-1.25,2.0,-.75],[-.95,1.9,-.95]],arms:[1.2,.9]},
 fall:{chest:-.08,head:.16,legs:[[.55,.5,-.2],[-.85,.55,-.1]],arms:[2.7,-2.7]},
 leap:{chest:.12,head:-.1,legs:[[.5,.75,.1],[-.8,1.2,-.2]],arms:[1.6,-1.6]},
 ko:{chest:-.25,head:-.2,legs:[[-1.3,.5,0],[-.8,.4,0]],arms:[2.2,-2.0]},
 limp:{chest:.10,head:.22,legs:[[-.30,.35,.1],[.12,.30,.1]],arms:[-1.35,-1.75]}}
const hip={broz:(h,gy=BY,s=S.broz)=>gy-h*s,goat:(h,gy=GY,s=S.goat)=>gy-h*s}
const shadow=(g,x,y,w,a=1)=>{g.save();g.globalAlpha=.75*clamp(a);g.beginPath();g.ellipse(x+w*.2,y,w,w*.13,0,0,7);g.fillStyle='#302e3d';g.fill();g.restore()}
function puff(g,x,y,s,k=0,col='#dccfbd'){if(s<=.03)return;g.save();g.translate(x,y);g.scale(s,s);const c=[[-46,-8,34],[-8,-30,36],[30,-6,33],[-26,24,31],[14,24,30]].map(([a,b,r],i)=>[a+4*sin(k*2+i),b+4*cos(k*1.7+i),r+3*sin(k*2.3+i*2)])
 const all=(e,f)=>{g.beginPath();for(const [a,b,r] of c){g.moveTo(a+r+e,b);g.arc(a,b,r+e,0,7)}g.fillStyle=f;g.fill()};all(7,INK);all(0,col);g.save();g.beginPath();for(const [a,b,r] of c){g.moveTo(a+r,b);g.arc(a,b,r,0,7)}g.clip();g.beginPath();g.ellipse(18,42,84,34,-.1,0,7);g.fillStyle='#a8978b';g.fill();g.restore();g.restore()}
function star(g,x,y,r,rot,c='#ffd05a'){const p=[];for(let i=0;i<10;i++){const a=rot+i*PI/5,q=i%2?r*.45:r;p.push([x+cos(a)*q,y+sin(a)*q])}poly(g,p,c,5)}
function burst(g,x,y,r0,r1,n,seed,lw=9,a0=0,a1=2*PI){for(let i=0;i<n;i++){const a=lerp(a0,a1,(i+.5)/n)+(rnd(i+seed)-.5)*.12,k=.85+rnd(i*3+seed)*.4;poly(g,[[x+cos(a)*r0,y+sin(a)*r0],[x+cos(a)*r1*k,y+sin(a)*r1*k]],null,lw,false)}}
// ---- the place: a hill road the water department dug up
function set(g,F,party=0){
 road(g,SX,F)
 if(party){g.save();g.beginPath();g.rect(0,0,W,612);g.clip();g.fillStyle='#f0a43a';g.fillRect(0,0,W,612);for(let i=0;i<18;i++){const a=i/18*2*PI+party*.045;poly(g,[[845,560],[845+cos(a)*1900,560+sin(a)*1900],[845+cos(a+PI/18)*1900,560+sin(a+PI/18)*1900]],i%2?'#ffd765':'#e2614a')}g.restore()
  poly(g,[[0,612],[0,560],[190,496],[420,560],[700,470],[930,548],[1220,480],[1500,566],[1720,500],[1920,540],[1920,612]],'#5a2f55',6);poly(g,[[-10,606],[1930,606],[1930,632],[-10,632]],'#cbb9a6',6)}
 else{g.save();g.globalCompositeOperation='overlay';g.globalAlpha=.62;g.fillStyle='#ff9d3f';g.fillRect(-60,-60,W+120,672);g.globalAlpha=.34;g.fillRect(-60,612,W+120,540);g.restore()}
}
function dirt(g){ // heap, shovel, barricade behind the hole
 poly(g,[[214,744],[196,560],[214,548],[234,742]],'#a87642',5);poly(g,[[180,560],[178,528],[232,520],[236,550]],'#5d6470',5)
 poly(g,[[36,828],[70,772],[128,748],[166,704],[226,716],[262,692],[318,742],[350,770],[396,826],[210,846]],'#8a5c3c',7)
 poly(g,[[226,716],[262,692],[318,742],[350,770],[396,826],[290,838],[262,776]],'#6b4430');for(const [x,y,r] of [[120,800,13],[180,770,10],[236,806,15],[326,808,11],[60,838,10],[404,836,9]])poly(g,[[x-r,y+r*.5],[x-r*.5,y-r*.7],[x+r*.6,y-r*.6],[x+r,y+r*.5]],'#a8896c',4)
 // MEN AT WORK board, far right
 poly(g,[[1560,806],[1586,806],[1626,630],[1604,630]],'#8b8f98',5);poly(g,[[1796,806],[1822,806],[1780,630],[1758,630]],'#8b8f98',5)
 poly(g,[[1530,596],[1852,596],[1852,718],[1530,718]],'#f2c230',7);g.save();g.beginPath();g.rect(1534,696,314,19);g.clip();for(let i=0;i<9;i++)poly(g,[[1530+i*44,716],[1552+i*44,696],[1574+i*44,696],[1552+i*44,716]],INK);g.restore()
 g.fillStyle=INK;g.textAlign='center';g.font='900 47px "Arial Black", Impact, sans-serif';g.fillText('MEN AT',1691,642,290);g.font='900 44px "Arial Black", Impact, sans-serif';g.fillText('WORK',1691,684,290);g.textAlign='left'}
const holeRim=(g,k=1)=>{const [x,y,a,b]=HOLE;const p=[];for(let i=0;i<26;i++){const t=i/26*2*PI,j=k+(rnd(i)-.5)*.13;p.push([x+cos(t)*a*j,y+sin(t)*b*j])}return p}
function holeBack(g){const [x,y,a,b]=HOLE;poly(g,holeRim(g,1.17),'#7a5038',7);poly(g,holeRim(g,.98),'#17121c',6);g.save();g.beginPath();holeRim(g,.98).forEach(([X,Y],i)=>i?g.lineTo(X,Y):g.moveTo(X,Y));g.clip();poly(g,[[x-a*1.1,y-b*1.2],[x+a*1.1,y-b*1.2],[x+a*1.1,y-b*.35],[x+a*.4,y-b*.12],[x-a*.5,y-b*.2],[x-a*1.1,y-b*.42]],'#5b3a2c',4);g.restore()}
// anything in the hole is hidden below its front edge
function inHole(g,fn){const [x,y,a,b]=HOLE;g.save();g.beginPath();g.moveTo(-200,-600);g.lineTo(2100,-600);g.lineTo(2100,y);g.lineTo(x+a*.97,y);g.ellipse(x,y,a*.97,b*.95,0,0,PI);g.lineTo(-200,y);g.closePath();g.clip();fn();g.restore()}
function cracks(g){for(const p of [[[700,892],[760,880],[790,900],[850,892]],[[560,944],[590,968],[640,972]],[[300,934],[262,952],[230,948]]])poly(g,p,null,5,false)}
// ---- crying
function tears(g,[x,y],n,k=1){for(const q of [-1,1]){const ex=x+q*34-14,ey=y+10
  for(const [lw,c] of [[27,INK],[17,'#4fb7ee'],[6,'#d3f1ff']]){g.lineWidth=lw*k;g.lineCap='round';g.strokeStyle=c;g.beginPath();g.moveTo(ex,ey);g.quadraticCurveTo(ex+q*(92+8*sin(n*1.9)),ey-(96+14*sin(n*2.6+q)),ex+q*(168+10*sin(n*1.3)),ey+118);g.stroke()}
  for(let i=0;i<4;i++){const u=((n*.21+i*.25+(q>0?.1:0))%1),dx=ex+q*(70+150*u),dy=ey-90+u*u*330;g.beginPath();g.arc(dx,dy,(11-u*4)*k,0,7);g.fillStyle='#6cc8f6';g.fill();g.lineWidth=5;g.strokeStyle=INK;g.stroke()}}}
function puddle(g,x,y,w){if(w<8)return;g.beginPath();g.ellipse(x,y,w,w*.14,0,0,7);g.fillStyle='#4fb7ee';g.fill();g.lineWidth=5;g.strokeStyle=INK;g.stroke();g.beginPath();g.ellipse(x-w*.25,y-w*.03,w*.4,w*.04,0,0,7);g.fillStyle='#c9eeff';g.fill()}
const cleanB={rightHand:10,leftHand:10}
const inPit=(g,up,n,wob=0,held=0)=>inHole(g,()=>pose(g,'broz',HOLE[0]+18+wob,HOLE[1]+34-up,{...P.ko,head:-.2+.09*sin(n*1.1),arms:[2.2+.10*sin(n),held?-1.35:-2.0-.12*sin(n*.9)]},1,{EYES:21,MOUTH:19,...cleanB},{rot:-.86}))
function halo(g,x,y,F){for(let i=0;i<4;i++){const a=F*.2+i*PI/2;star(g,x+cos(a)*118,y+sin(a)*24,sin(a)>0?20:15,a)}}

function b1(g,f){const n=floor(f/2);set(g,f);dirt(g);cracks(g);holeBack(g)
 // sobs come in heaves: in, in, WAAH
 const w=[0,.35,.1,.45,1,.9,1,.85,.3,.55,1,.9][n],px=1100
 puddle(g,px-10,GY+16,40+f*7);shadow(g,px,GY,120)
 const h=pose(g,'goat',px,hip.goat(134-7*w),{...P.sob,chest:-.04-.12*w,head:-.05-.16*w,arms:[.5+.9*w,-.5-.9*w]},-1,{EYES:13,MOUTH:w>.5?11:29},{sy:1+.04*w,sx:1-.03*w});tears(g,[h[0],h[1]],n,.75+.35*w)
 inPit(g,-6+3*sin(n*.9),n);halo(g,392,528,f)
 if(f<14)for(let i=0;i<5;i++)puff(g,300+i*98+(i-2)*f*4,846-(i%2)*24-f*4,(1.0-(i%2)*.2)*(1-f/14),n+i)
 verge(g,SX-32)}

function b2(g,f){const n=floor(f/2);set(g,f+24);dirt(g);cracks(g);puddle(g,1090,GY+16,205-f*2);holeBack(g)
 const GP=637
 if(f<6){const u=f/6,x=lerp(1100,GP,u*u*(3-2*u)),a=createActor(THREE,'goat',{atlas,inPlace:true,parts:{EYES:27,MOUTH:12}}).move('panicRun',-1).seek((n*2+f%2)/12);a.root.position.set(x,GY,0);a.root.scale.setScalar(S.goat);shadow(g,x,GY,120);a.draw(g);inPit(g,0,n);halo(g,392,528,f+24);if(f)puff(g,x+190,GY-10,.8-f*.07,n);verge(g,SX-32);return}
 const pull=f<8?0:f<16?[14,46,40,34,82,76,70,120][f-8]:0,strain=[9,10,13,14].includes(f)||f===15
 if(f<16){shadow(g,GP+20,GY,120);const j=f>=8?((f%2)*2-1)*4:0
  if(strain)burst(g,HOLE[0]+40,HOLE[1]-20,215,290,9,f,9,PI*1.02,PI*1.98)
  const pp=strain?P.heave:P.reach,aim=-(1.0+pull/120*1.0)-pp.chest
  pose(g,'goat',GP+(strain?-14:52)+j,hip.goat(strain?122:112),{...pp,chest:strain?pp.chest:.30,arms:strain?[aim,aim+.12]:[-(1.0+pull/120)-.30,-(1.0+pull/120)-.18]},-1,{EYES:strain?13:7,MOUTH:13},{sx:strain?.95:1.05,sy:strain?1.05:.95})
  inPit(g,pull,n,j,1);halo(g,392,528-pull,f+24)
 }else{const k=f-16,up=k<2?[.45,.85][k]:1,wob=k>3?sin(k*2.1)*7:0,sq=[1.16,1.12,.90,.95,1.02,1,1,1][k],gx=GP+wob*.6
  shadow(g,gx,GY,130)
  const ghip=hip.goat(k<2?140:k<4?112:130)
  if(k<2)burst(g,HOLE[0],HOLE[1]-30,190,360,15,k,11,PI,2*PI)
  pose(g,'goat',gx,ghip,k<1?P.heave:P.lift,-1,{EYES:k<2?13:k<5?26:8,MOUTH:k<2?13:5},{sy:sq,sx:2-sq})
  pose(g,'broz',lerp(HOLE[0]+30,gx+128,up)+wob,lerp(720,ghip-352*sq,out(up)),{...P.limp,head:.22+.05*wob*.1,arms:[-1.35+wob*.02,-1.75+wob*.02]},1,{EYES:21,MOUTH:k<2?19:47,...cleanB},{rot:lerp(-.86,-1.5,up)+wob*.008})
  for(let i=0;i<7;i++){const t=k+1,a=-PI*(.12+i*.127),x=HOLE[0]+cos(a)*t*44,y=HOLE[1]-20+sin(a)*t*62+t*t*7.5;if(y<HOLE[1]+20)poly(g,[[x-12,y+8],[x-6,y-11],[x+10,y-8],[x+12,y+8]],'#8a5c3c',5)}
  if(k<6)for(const q of [-1,1])puff(g,HOLE[0]+q*(90+k*26),HOLE[1]-10-k*5,.85-k*.14,n+q)}
 verge(g,SX-32)}

function b3(g,f){const n=floor(f/2);set(g,f+48);dirt(g);cracks(g);puddle(g,1090,GY+16,155-f*3);holeBack(g)
 // goat: hops back to his mark, wipes a tear, then the idea lands on both of them
 if(f<3){shadow(g,637,GY,130);pose(g,'goat',637,hip.goat(f<1?118:136),P.lift,-1,{EYES:8,MOUTH:5})}
 else if(f<11){const u=(f-3)/8,x=lerp(637,GX,u),y=abs(sin(u*2*PI))*88;shadow(g,x,GY,110,1-y/200);pose(g,'goat',x,hip.goat(134)-y,P.leap,1,{EYES:12,MOUTH:8},{rot:.06})}
 else{const k=f-11,sq=k<1?.88:k<2?1.05:1,idea=f>=17;shadow(g,GX,GY,120);const h=pose(g,'goat',GX,hip.goat(134*sq),{...P.stand,head:idea?.05:-.03,arms:idea?[.35,-.35]:[.35,k<4?-2.45+.2*(k%2):-.35]},-1,idea?{EYES:f<19?12:2,MOUTH:5}:{EYES:k<4?12:26,MOUTH:14},{sy:sq,sx:2-sq});if(f>=19&&f<23)star(g,h[0]-66,h[1]-26,[14,26,20,9][f-19],f*.3,'#fff')}
 // Broz: tossed, lands in front of the hole, pats himself down
 if(f<5){const u=(f+1)/6,x=lerp(745,BX,u),y=lerp(322,hip.broz(286),u*u);shadow(g,BX,BY,150,u);pose(g,'broz',x,y,P.fall,1,{EYES:7,MOUTH:18,...cleanB},{rot:lerp(-1.4,0,out(u*1.1))})}
 else{const k=f-5,sq=k<2?[.80,.88][k]:k<4?1.05:1,idea=f>=17,c=k<2;shadow(g,BX,BY,150)
  const h=pose(g,'broz',BX,hip.broz(c?170:286*sq),c?P.crouch:{...P.stand,head:idea?.05:0,arms:idea?[.35,-.35]:k<10?[.55-.25*(n%2),-.55+.25*(n%2)]:[.35,-.35]},1,c?{EYES:17,MOUTH:21,...cleanB}:idea?{EYES:f<19?41:47,MOUTH:34,rightHand:11,leftHand:11}:{EYES:k<6?5:3,MOUTH:k<6?18:1,rightHand:k<10?50:11,leftHand:k<10?50:11},{sy:c?sq:1,sx:c?2-sq:1})
  if(f>=19&&f<23)star(g,h[0]+74,h[1]-18,[14,26,20,9][f-19],f*.3,'#fff')
  if(k<5)for(const q of [-1,1])puff(g,BX+q*(130+k*30),BY-14-k*5,.9-k*.17,n+q);else if(k<11)for(const q of [-1,1])puff(g,BX+q*150,BY-230+((k+(q>0?2:0))%4)*26,.30,n+q)}
 verge(g,SX-32)}

// hop-spin from front to back in place
function turn(g,who,x,y,k,dir,parts,o={}){const s=S[who],st=who==='broz'?286:134
 if(k<3){const sq=[.94,.84,.80][max(0,k)];shadow(g,x,y,130);pose(g,who,x,y-st*s*(k<1?.96:.66),k<1?P.stand:P.crouch,dir,parts,{sx:2-sq,sy:sq});return}
 if(k<9){const u=(k-3)/6,h=sin((u*.86+.12)*PI)*150,w=[.8,.34,.22,.5,.85,1][k-3];shadow(g,x,y,130,1-h/260)
  if(k<5)pose(g,who,x,y-st*s-h,P.leap,k===4?-dir:dir,parts,{sx:w});else back(g,who,{x,y:y-h,s,sx:w,crouch:.25,arms:[1.0,-1.0]})
  for(const q of [0,1,2]){const r=(who==='broz'?150:140)+q*8,yy=y-h-(who==='broz'?300:180)+q*74;g.beginPath();g.ellipse(x,yy,r,24,0,k*1.1+q,k*1.1+q+2.2);g.lineWidth=7;g.lineCap='round';g.strokeStyle=INK;g.stroke()}return}
 const j=k-9,sq=[.84,.93,1.04,1][min(j,3)],tw=o.twitch??0;shadow(g,x,y,130);back(g,who,{x,y,s,sy:sq,sx:2-sq,crouch:j<2?.4:.06,arms:[.12,-.12],hr:tw,hx:tw*50})
 if(j<4)for(const q of [-1,1])puff(g,x+q*(115+j*26),y-10-j*4,.72-j*.16,j+q)}
function b4(g,f){set(g,f+72);dirt(g);cracks(g);puddle(g,1090,GY+16,83-f*4);holeBack(g)
 const tw=f>=16&&f<22?[.11,.11,-.11,-.11,.11,.11][f-16]:0
 turn(g,'goat',GX,GY,f-4,-1,{EYES:2,MOUTH:5},{twitch:-tw});turn(g,'broz',BX,BY,f,1,{EYES:47,MOUTH:34,rightHand:11,leftHand:11},{twitch:tw})
 verge(g,SX-32)}

// they back up at the lens until it's all bum. scale is real approach: feet drop out of frame
const near=(who,u)=>who==='broz'?{x:lerp(BX,560,u),s:lerp(S.broz,1.92,u),y:lerp(BY,1190,u)}:{x:lerp(GX,1368,u),s:lerp(S.goat,2.2,u),y:lerp(GY,1100,u)}
function b5(g,f){const n=floor(f/2),sh=f===8||f===16?14:f===9||f===17?-9:0;g.save();g.translate(sh*.4,sh);set(g,f+96);dirt(g);cracks(g);holeBack(g)
 const u=f<2?0:f<9?[.10,.22,.42,.64,.86,1.05,1.09][f-2]:f<11?1.03:1
 const go=(who,t,q)=>{const v=near(who,u),pop=f-t,jig=pop<0?0:sin(pop*1.75)*pow(.80,pop),step=f>=2&&f<8,look=f>=19;shadow(g,v.x,v.y,130*v.s)
  if(pop>=0&&pop<4){const c=[v.x,v.y-(who==='broz'?215:150)*v.s];burst(g,c[0],c[1],300,[470,540,590,620][pop],18,pop+t,14)}
  back(g,who,{...v,crouch:pop<0?.18+.25*(f<2)+(who==='broz'?.42*clamp(u-.3):0):.40,lean:pop<0?.15:1,big:pop<0?1:1.42+.16*jig,hsx:1+.10*jig,hsy:1-.10*jig,hy:pop<0?0:-8*jig,hx:step?q*18*(f%4<2?1:-1):pop>=0?jig*10:0,hr:step?q*.09*(f%4<2?1:-1):jig*.05,arms:pop<0?[.3,-.3]:[.62,-.62],spread:who==='broz'?66:50,liftL:step&&f%4<2?22:0,liftR:step&&f%4>=2?22:0,look:look?q:0,head:look?q*-.06:0,eyes:who==='broz'?(f>21?12:47):2,mouth:who==='broz'?34:5})
  }
 go('goat',16,-1);go('broz',8,1);g.restore();if(f<8)verge(g,SX-32)}

function note(g,x,y,s,r,c){g.save();g.translate(x,y);g.rotate(r);g.scale(s,s);for(const [e,col] of [[6,INK],[0,c]]){g.fillStyle=g.strokeStyle=col;g.beginPath();g.ellipse(-14,26,15+e,11+e,-.3,0,7);g.fill();g.beginPath();g.ellipse(34,18,15+e,11+e,-.3,0,7);g.fill();g.lineWidth=7+e*2;g.lineCap='butt';g.beginPath();g.moveTo(-2,24);g.lineTo(-2,-34);g.lineTo(46,-44);g.lineTo(46,16);g.stroke();g.lineWidth=15+e*2;g.beginPath();g.moveTo(-5,-32);g.lineTo(49,-43);g.stroke()}g.restore()}
function b6(g,f){const d=floor(f/2)*2,end=f>=21,p=end?21:d,u=1-out((f+1)/4)
 set(g,f+120,p+1);cracks(g);holeBack(g)
 // the wiggle: two bum swings each way every 8 frames, whole body shuffling across underneath it
 const ph=p/8*2*PI,sw=end?1:sin(ph+.5),sh=end?.6:sin(ph/2),bob=abs(cos(ph+.5))
 const go=(who,q)=>{const near0=near(who,u),s=lerp(who==='broz'?1.22:1.51,near0.s,u),x=lerp(who==='broz'?BX-20:GX+215,near0.x,u)+sh*62,y=lerp(who==='broz'?1046:1010,near0.y,u)
  shadow(g,x,y,125*s)
  back(g,who,{x,y,s,crouch:.46+.10*bob,lean:.62,big:1.24,hx:sw*(who==='broz'?50:36),hr:sw*.27,hy:-8*bob,chest:-sw*.15,head:sw*.10+(end?-.05:0),arms:end?(q>0?[1.9,-.45]:[.45,-1.9]):[.62+sw*.42,-.62+sw*.42],spread:who==='broz'?82:58,fx:-sh*8,liftL:!end&&sh>.5?0:!end&&sw>.7?16:0,liftR:!end&&sw<-.7?16:0,look:f>=10?q:0,eyes:who==='broz'?(end?12:41):(end?9:12),mouth:who==='broz'?(end?27:13):(end?15:8)})
  if(!end&&abs(sw)>.6){const hx=x+sw*50*s,hy=y-(who==='broz'?178:96)*s,k=sw>0?1:-1;for(let i=0;i<3;i++){g.beginPath();g.arc(hx,hy,(who==='broz'?142:112)*s+i*20,k>0?-.42+i*.07:PI-.42+i*.07,k>0?.42-i*.07:PI+.42-i*.07);g.lineWidth=8;g.lineCap='round';g.strokeStyle=INK;g.stroke()}}}
 go('goat',-1);go('broz',1)
 for(let i=0;i<6;i++){const t=((p*.045+i*.17)%1),x=[120,310,850,905,1500,1770][i]+sin(p*.4+i)*18;note(g,x,560-t*430,.95+(i%2)*.3,sin(p*.5+i)*.25,['#58d6cf','#fff3da','#f7f0e2'][i%3])}
}
export function render(g,F){g.setTransform(1,0,0,1,0,0);g.globalAlpha=1;g.fillStyle='#000';g.fillRect(0,0,W,H);g.save();[b1,b2,b3,b4,b5,b6][floor(F/24)](g,F%24);g.restore()}
