// Broz's Director Mode board "Clip 01": 5 beats x 12 ticks. Board px x1.5 = screen px.
import * as THREE from 'three'
import {loadAtlas,createActor} from '../by-goat-studio/assets/rig/actors.mjs'
import {cleanAtlas} from '../by-goat-studio/assets/rig/clean.mjs'
import {INK,poly} from './set.mjs'
import {road,verge} from './road.mjs'
export const W=1920,H=1080,N=120
const {sin,cos,PI,min,max,floor,pow,hypot,atan2}=Math
const clamp=(x,a=0,b=1)=>min(b,max(a,x)),lerp=(a,b,t)=>a+(b-a)*t,out=t=>1-pow(1-clamp(t),2.4),inn=t=>pow(clamp(t),2.2)
const rnd=s=>{const x=sin(s*127.1+11.7)*43758.5453;return x-floor(x)}
const atlas=cleanAtlas(await loadAtlas());export const canvas=()=>atlas.createCanvas(W,H),lands=()=>[]
const S={broz:.89,goat:1.10},GY={broz:911,goat:842}
// the drawn arrows, thinned (board px)
const A2=[[475,218],[535,191],[590,178],[662,176],[712,184],[745,204],[764,229]],B2=[[764,229],[809,195],[872,175],[941,162],[985,168],[1018,209],[1036,260],[1044,316],[1056,372],[1060,452]]
const A3=[[355,368],[380,324],[436,278],[524,239],[622,213],[709,203],[768,209],[804,232],[823,251]],B3=[[935,357],[880,373],[827,392],[798,418],[761,452],[695,469],[597,471],[518,462],[475,425]]
function along(P,u){const d=[0];for(let i=1;i<P.length;i++)d.push(d[i-1]+hypot(P[i][0]-P[i-1][0],P[i][1]-P[i-1][1]));const s=clamp(u)*d.at(-1);let i=1;while(i<P.length-1&&d[i]<s)i++;const k=(s-d[i-1])/(d[i]-d[i-1]);return [lerp(P[i-1][0],P[i][0],k)*1.5,lerp(P[i-1][1],P[i][1],k)*1.5]}
const actor=(who,parts)=>createActor(THREE,who,{atlas,inPlace:true,parts})
function run(g,who,x,tick,dir,parts={},o={}){const a=actor(who,parts).move('panicRun',dir).seek(tick/12);a.root.position.set(x,o.y??GY[who],0);a.root.scale.set(S[who]*(o.sx??1),S[who]*(o.sy??1),1);a.draw(g)}
// free pose: root sits on the hips. legs/arms are [far, near] in the actor's own facing
function pose(g,who,x,y,p,dir=1,parts={},rot=0,sx=1,sy=1){
 const a=actor(who,parts).move('sneakCycle',dir).seek(0),b=a.bones,t=b.torso??b.torsoHoodie
 b.body.position.set(0,0,0);b.body.rotation.z=rot;b.body.scale.set(dir*sx,sy,1);b.legs.position.set(0,0,0);t.position.set(0,0,0);t.rotation.z=p.chest??0;(b.squareHead??b.headGroup).rotation.z=p.head??0
 for(const [i,k] of ['leftLeg','rightLeg'].entries()){const [q,w,e]=p.legs[i];b[k].rotation.z=q;b[k+'Shin'].rotation.z=w;b[k+'Foot'].rotation.z=e}
 b.rightArmMic.rotation.z=p.arms[0];b.leftArm.rotation.z=p.arms[1]
 a.root.position.set(x,y,0);a.root.scale.setScalar(S[who]);a.draw(g)}
const P={
 crouch:{chest:.55,head:-.3,legs:[[-1.25,2.0,-.75],[-.95,1.9,-.95]],arms:[1.2,.9]},
 leap:{chest:.22,head:-.12,legs:[[.75,.55,.3],[-1.45,1.55,.1]],arms:[2.5,-2.3]},
 tuck:{chest:.3,head:-.15,legs:[[-1.0,1.9,.2],[-1.35,1.8,.1]],arms:[1.7,-1.6]},
 stomp:{chest:.12,head:.12,legs:[[-.75,1.35,-.6],[-.95,1.5,-.55]],arms:[1.75,-1.75]},
 fall:{chest:-.08,head:.16,legs:[[.55,.5,-.2],[-.85,.55,-.1]],arms:[2.7,-2.7]},
 stand:{chest:.1,head:-.05,legs:[[.32,.12,-.42],[-.38,.2,.18]],arms:[.5,-.5]},
 slide:{chest:-.05,head:.42,legs:[[-1.02,2.55,-.2],[-1.12,.10,.05]],arms:[2.0,-.6]},
 stagger:{chest:-.25,head:-.2,legs:[[.42,.3,-.6],[-.5,.12,.3]],arms:[1.3,-1.5]},
 flail:{chest:-.35,head:-.3,legs:[[-1.3,.5,0],[-.8,.4,0]],arms:[2.2,-2.0]}}
const hipG={broz:h=>911-h*S.broz,goat:h=>842-h*S.goat}
function shadow(g,x,y,w,a=1){g.save();g.globalAlpha=.75*clamp(a);g.beginPath();g.ellipse(x+w*.2,y,w,w*.13,0,0,7);g.fillStyle='#302e3d';g.fill();g.restore()}
// the puff he sketched: a lumpy cloud with two trailing lines
function puff(g,x,y,s,k=0,lines=0,col='#d8d3cc'){if(s<=.03)return;g.save();g.translate(x,y);g.scale(s,s);const c=[[-46,-8,34],[-8,-30,36],[30,-6,33],[-26,24,31],[14,24,30]].map(([a,b,r],i)=>[a+4*sin(k*2+i),b+4*cos(k*1.7+i),r+3*sin(k*2.3+i*2)])
 const all=(e,f)=>{g.beginPath();for(const [a,b,r] of c){g.moveTo(a+r+e,b);g.arc(a,b,r+e,0,7)}g.fillStyle=f;g.fill()};all(7,INK);all(0,col);g.save();g.beginPath();for(const [a,b,r] of c){g.moveTo(a+r,b);g.arc(a,b,r,0,7)}g.clip();g.beginPath();g.ellipse(18,42,84,34,-.1,0,7);g.fillStyle='#aaa3a6';g.fill();g.restore()
 g.lineWidth=7;g.lineCap='round';g.strokeStyle=INK;if(lines)for(const q of [0,1]){g.beginPath();g.moveTo(76,-16+q*36);g.quadraticCurveTo(118,-30+q*30,160,-32+q*26);g.stroke()}
 g.restore()}
function lines(g,P0,u,n=3){for(let i=0;i<n;i++){const a=along(P0,u-.10-i*.02),b=along(P0,u-.30-rnd(i)*.1),o=(i-1)*46;poly(g,[[a[0]-8,a[1]+o],[b[0]-8,b[1]+o+4]],null,6,false)}}
function star(g,x,y,r,rot,c='#ffd05a'){const p=[];for(let i=0;i<10;i++){const a=rot+i*PI/5,q=i%2?r*.45:r;p.push([x+cos(a)*q,y+sin(a)*q])}poly(g,p,c,5)}
const V=46 // tracking speed
const trackAt=F=>F<24?F*V:24*V+V*4*out((F-24)/7)

function b1(g,F){const n=floor(F/2),sx=trackAt(F)
 road(g,sx,F)
 const j=[0,-5,3,-2,4,-3][n%6]
 shadow(g,1150,842,130);run(g,'goat',1140+j,n+1,1);for(let i=0;i<2;i++){const q=((n+i*3)%6)/6;puff(g,935-q*170*i-q*36,758-q*26,(i?.9:1)*(i?1-q*.75:1),n,!i)}
 shadow(g,560,911,150);run(g,'broz',535-j,n+1,1);for(let i=0;i<2;i++){const q=((n+1+i*3)%6)/6;puff(g,295-q*180*i-q*36,772-q*26,(i?.95:1.05)*(i?1-q*.75:1),n+2,!i)}
 verge(g,sx)}

function b2(g,F){const f=F-24,sx=trackAt(F),d=floor(f/2)*2,n=floor(F/2);road(g,sx,F)
 // goat: runs on, gets stood on at 10, reels back along the short arrow
 const hit=f>=10,hold=f>=10&&f<13
 const goat=()=>{const x=!hit?1140+f*1.2:hold?1146:lerp(1141,931,out((f-13)/9)),sq=hold?[.60,.56,.68][f-10]:f<15?1.08:1
  shadow(g,x,842,130)
  if(!hit)run(g,'goat',x,n+1,1,f>6?{EYES:27}:{})
  else pose(g,'goat',x,hipG.goat(hold?92*sq:134),hold?P.crouch:P.stagger,1,hold?{EYES:13,MOUTH:13}:{EYES:f<18?13:15,MOUTH:f<18?12:16},hold?0:-.12+.10*sin(d*.9),2-sq>1.2?1.24:2-sq,sq)
  if(f>=16)for(let i=0;i<3;i++){const a=F*.42+i*2.1;star(g,x-10+cos(a)*120,392+sin(a)*26,19,a)}
  if(f>=13&&f<21)for(let i=0;i<2;i++)puff(g,1190-i*70-(f-13)*6,812,.62*(1-(f-13)/8),n+i)}
 const broz=()=>{
  if(f<2){shadow(g,600,911,150);pose(g,'broz',590+f*20,hipG.broz(150),P.crouch,1,{EYES:47,MOUTH:14});return}
  if(f<10){const u=(f-2)/8,[x,y]=along(A2,lerp(.02,1,pow(u,.92)));const lift=f===2?90:f===3?30:0;shadow(g,x,890,130,.75);lines(g,A2,u,u>.25?3:0);pose(g,'broz',x-20,y+112+lift,f<7?P.leap:P.tuck,1,{EYES:f<7?47:6,MOUTH:f<7?13:34},.08);return}
  if(f<13){const k=f-10,[x,y]=along(A2,1);pose(g,'broz',x-24,y+[128,150,130][k],P.stomp,1,{EYES:25,MOUTH:34,rightHand:10,leftHand:10},0,[1.10,1.06,.97][k],[.90,.95,1.04][k]);
   if(k<2)for(let i=0;i<8;i++){const a=PI+i/7*PI;poly(g,[[x+cos(a)*190,y+250+sin(a)*90],[x+cos(a)*(250+k*50),y+250+sin(a)*(130+k*30)]],null,9,false)}return}
  if(f<21){const u=(f-13)/8,[x,y]=along(B2,pow(u,1.12));shadow(g,x,890,130,.75);lines(g,B2,u,u>.2?3:0);pose(g,'broz',x-10,lerp(y+112,y+30,clamp((u-.55)/.45)),f<16?P.leap:P.fall,1,{EYES:f<17?16:7,MOUTH:f<17?13:18,rightHand:10,leftHand:10},f<16?.1:-.06);return}
  const k=f-21;shadow(g,1590,911,160);pose(g,'broz',1580,hipG.broz([118,128,150][k]),P.crouch,1,{EYES:17,MOUTH:21,rightHand:9,leftHand:9},0,[1.12,1.06,1][k],[.88,.95,1][k]);for(const q of [-1,1])puff(g,1590+q*(130+k*36),885-k*6,.8-k*.12,n+q)}
 goat();broz();verge(g,sx)}

function b3(g,F){const f=F-48,sx=trackAt(99),n=floor(F/2);road(g,sx,F)
 // 0-4 both wind up at the arrow tails; 4-19 cross over; 19-24 land and turn
 const u=clamp((f-4)/15),e=u<.5?2*u*u*.9+u*.1:1-pow(1-u,1.7)*1.45*.9-(1-u)*.0
 const ue=clamp(lerp(u,u*u*(3-2*u),.6))
 const brozF=()=>{
  if(f<4){const x=lerp(1580,1410,inn(f/4));shadow(g,x,911,150);pose(g,'broz',x,hipG.broz(170),P.crouch,-1,{EYES:9,MOUTH:21},-.05);return}
  if(f<19){const [x]=along(B3,ue),hy=lerp(790,858,clamp((f-4)/3));shadow(g,x,911,210);lines(g,B3,ue,ue>.15?3:0);pose(g,'broz',x,hy+(floor(f/2)%2)*3,P.slide,-1,{EYES:f<12?7:34,MOUTH:f<12?18:24,rightHand:10,leftHand:10},.42);for(let i=0;i<3;i++)puff(g,x+190+i*92,884-i*8,.74-i*.18,n+i);return}
  const k=f-19;shadow(g,680,911,150);pose(g,'broz',lerp(700,560,out(k/5)),hipG.broz(k<2?150:196),k<2?P.crouch:P.stand,k<2?-1:1,{EYES:9,MOUTH:21,rightHand:11,leftHand:11},0);if(k<4)puff(g,820+k*22,884,.6-k*.14,n)}
 const goatF=()=>{
  if(f<4){const x=lerp(931,545,out((f+1)/4));shadow(g,x,842,130);pose(g,'goat',x,hipG.goat(f<2?134:96),f<2?P.stagger:P.crouch,1,{EYES:f<2?15:7,MOUTH:13},f<2?-.2:0);if(f<3)for(let i=0;i<3;i++)poly(g,[[x+150,560+i*70],[x+330-i*30,560+i*70]],null,6,false);return}
  if(f<19){const [x,y]=along(A3,ue);shadow(g,x,842,110,.7);lines(g,A3,ue,ue>.15?3:0);pose(g,'goat',x,y+96,f<9?P.leap:f<15?P.tuck:P.fall,1,{EYES:f<9?7:f<15?4:6,MOUTH:f<9?11:f<15?14:12},lerp(-.35,.25,ue));return}
  const k=f-19,fall=clamp(k/2),y=lerp(376+96,hipG.goat(k<3?92:134),fall*fall);shadow(g,1300,842,130);pose(g,'goat',lerp(1240,1390,out(k/5)),y,k<1?P.fall:k<3?P.crouch:P.stagger,k<3?1:-1,{EYES:7,MOUTH:13},0,k===2?1.12:1,k===2?.88:1);if(k>=2&&k<5)for(const q of [-1,1])puff(g,1330+q*(110+k*20),820,.8-k*.13,n+q)}
 goatF();brozF();verge(g,sx)}

const CAM=[489,122,1118]
function b4(g,F){const f=F-72,sx=trackAt(99),n=floor(F/2),k=1920/CAM[2]
 const imp=f>=15&&f<18,sh=imp?[26,-20,13][f-15]:f>=18&&f<21?[-8,5,-2][f-18]:0
 if(imp){g.fillStyle='#3d1730';g.fillRect(0,0,W,H);for(let i=0;i<30;i++){const a=i/30*2*PI+rnd(i+f*17)*.12,w=.02+rnd(i+f)*.035;poly(g,[[940+cos(a)*330,590+sin(a)*260],[940+cos(a-w)*2200,590+sin(a-w)*2200],[940+cos(a+w)*2200,590+sin(a+w)*2200]],['#8a4450','#6b2a42','#5c2540'][f-15])}}
 g.save();g.translate(sh,sh*.6);g.scale(k,k);g.translate(-CAM[0],-CAM[1]);if(!imp)road(g,sx,F,k)
 if(f<15){const c=f<6?0:inn((f-6)/9),bx=lerp(425,672,c)-(f>=3&&f<6?14:0),gx=lerp(1425,1206,c)+(f>=3&&f<6?14:0)
  if(f>=6)for(let i=0;i<4;i++)for(const q of [0,1]){const y=430+i*66;poly(g,q?[[gx+150,y],[gx+330+i*20,y]]:[[bx-60,y],[bx-250-i*20,y]],null,5,false)}
  run(g,'goat',gx,n,-1,{EYES:f<6?8:7,MOUTH:f<6?13:11});run(g,'broz',bx,n,1,{EYES:9,MOUTH:f<6?21:20})
 }else if(imp){const s=[.86,.90,.96][f-15]
  const r=[300,350,330][f-15],p=[];for(let i=0;i<22;i++){const a=i/22*2*PI,q=i%2?r*.5:r*(.8+rnd(i+f)*.5);p.push([948+cos(a)*q,450+sin(a)*q])}poly(g,p,f===15?'#fff6dc':'#f4c65f',6)
  run(g,'goat',1158+(f-15)*9,3,-1,{EYES:13,MOUTH:13},{sx:s,sy:2-s});run(g,'broz',716-(f-15)*9,3,1,{EYES:17,MOUTH:21},{sx:s,sy:2-s})
 }else{const t=f-17,x=t*92,y=-t*46+t*t*8
  pose(g,'goat',1190+x,600+y,P.flail,-1,{EYES:16,MOUTH:16},t*.42);pose(g,'broz',690-x,610+y,P.flail,1,{EYES:21,MOUTH:19,rightHand:10,leftHand:10},-t*.42)
  for(let i=0;i<7;i++){const a=i/7*2*PI+.3;star(g,948+cos(a)*t*62,440+sin(a)*t*46,26-t*2,a+t*.5)}
  for(let i=0;i<5;i++)puff(g,820+i*66,560+(i%2)*46-t*4,min(1,t*.4)*(1.1-t*.06),n+i)}
 g.restore()}

function b5(g,F){const f=F-96,sx=trackAt(99),n=floor(F/2)
 // he left this one empty: just the road, dust thinning, and two far-off landings over the wall
 g.save();road(g,sx,F);g.restore()
 for(const [x,t0] of [[330,9],[1640,13]]){const t=f-t0;if(t<0||t>8)continue;g.save();g.beginPath();g.rect(0,0,W,609);g.clip();for(let i=0;i<3;i++)puff(g,x+(i-1)*(50+t*7),600-out(t/6)*70+(i%2)*26,1.0*(t<3?(t+1)/4:1-(t-3)/5.5),n+i);g.restore()}
 for(let i=0;i<5;i++){const s=.85*(1-(f+i*.5)/9);if(s>0)puff(g,700+i*130+(i-2)*f*9,842-(i%2)*30-f*3,s,n+i)}
 verge(g,sx)}
export function render(g,F){g.setTransform(1,0,0,1,0,0);g.globalAlpha=1;g.fillStyle='#000';g.fillRect(0,0,W,H);g.save();[b1,b2,b3,b4,b5][floor(F/24)](g,F);g.restore()}
