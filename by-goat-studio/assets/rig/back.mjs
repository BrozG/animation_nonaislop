// Back-view rig for Broz and Goat, built from the sheets' own back cells. Origin = ground point between the feet.
const {sin,cos,PI,atan2,hypot,acos,min,max}=Math
export function makeBack(atlas){
 const cell=(w,c,i)=>atlas.get(w,c,i)
 const D={broz:{L:132,sock:36,chest:[20,213,241,-106],hips:[46,176,142,6],head:[35,225,222,-316],legW:67,shoe:[43,58,70],arm:[82,-170],eye:[22,12,78],mouth:[26,51,43],face:3},
  goat:{L:66,sock:27,chest:[15,146,164,-66],hips:[30,134,128,4],head:[25,278,240,-196],legW:56,shoe:[21,52,36],arm:[50,-92],eye:[13,6,110],mouth:[18,43,56],face:3}}
 // o: x,y,s | hx,hy hip offset, hr hip turn | crouch 0..1 | big hip scale | lean 0..1 | sx,sy | spread | arms [l,r] | head tilt | look -1|0|1, eyes, mouth
 return function back(g,who,o){
  const d=D[who],L=d.L,sole=who==='goat'?18:26,hipH=(2*L)*(1-(o.crouch??0)*.42)*.97,hx=o.hx??0,hy=-hipH-sole+(o.hy??0),lean=o.lean??0,big=o.big??1,hr=o.hr??0
  g.save();g.translate(o.x,o.y);g.scale(o.s*(o.sx??1),o.s*(o.sy??1))
  const T=1-.30*lean,tx=hx*(1-.75*lean)
  // torso, head and arms sit behind the hips when he bends away from us
  g.save();g.translate(tx,hy+lean*8);g.rotate(o.chest??0)
  const drawHead=()=>{const [id,w,h,y]=d.head;g.save();g.translate((o.look??0)*(who==='goat'?22:18),y*T+lean*(who==='goat'?16:34));g.rotate(o.head??0)
   if(o.look){g.scale(o.look,1);const H=who==='goat'?207:222;g.drawImage(cell(who,'HEAD',d.face),-w/2,-H/2,w,H)
    const e=cell(who,'EYES',o.eyes),[ex,ey,ew]=d.eye,eh=ew*e.height/e.width;g.drawImage(e,ex-ew/2,ey-eh/2,ew,eh);const m=cell(who,'MOUTH',o.mouth),[mx,my,mw]=d.mouth,mh=mw*m.height/m.width;g.drawImage(m,mx-mw/2,my-mh/2,mw,mh)}
   else g.drawImage(cell(who,'HEAD',id),-w/2,-h/2,w,h)
   g.restore()}
  const arm=q=>{const [ax,ay]=d.arm,a=(o.arms??[.12,-.12])[q>0?1:0];g.save();g.translate(q*ax,ay*T);g.rotate(a)
   if(who==='goat'){const i=cell('goat','ARMS',4);g.scale(-q,1);g.drawImage(i,-33,-14,66,135)}
   else{const s=cell('broz','CHEST',1),w=s.width,h=s.height;g.save();g.scale(-q,1);g.beginPath();g.roundRect(-34,-12,69,171,32);g.clip();g.drawImage(s,0,h*.26,w*.25,h*.63,-34,-12,69,171);g.restore()
    const m=cell('broz','HANDS',o.hand??50);g.translate(0,159);g.rotate(PI);g.scale(q,1);g.drawImage(m,-36,-62,72,72*m.height/m.width)}
   g.restore()}
  if(who==='broz')drawHead()
  arm(-1);arm(1)
  {const [id,w,h,y]=d.chest;g.drawImage(cell(who,'CHEST',id),-w/2,(y-h/2)*T,w,h*T)}
  if(who==='goat')drawHead()
  g.restore()
  const drawHips=()=>{const [id,w,h,y]=d.hips;g.save();g.translate(hx,hy);g.rotate(hr);g.scale(big*(o.hsx??1),big*(o.hsy??1));g.drawImage(cell(who,'HIPS',id),-w/2,y-h/2,w,h);g.restore()}
  const goat=who==='goat';if(goat)drawHips() // his thighs end in cut discs, so the legs go on top
  // legs: planted feet, knees out
  for(const q of [-1,1]){const L=goat?d.L*.72:d.L;
   const c=cos(hr),n=sin(hr),px=q*(goat?30*big*(o.hsx??1):d.sock*(1+(big-1)*.5)),py=goat?40*big*(o.hsy??1):18,X=hx+px*c-py*n,Y=hy+px*n+py*c,fx=q*(o.spread??d.sock+14)+(o.fx??0),fy=-sole-(q<0?o.liftL??0:o.liftR??0)
   const dx=fx-X,dy=fy-Y,r=min(hypot(dx,dy),2*L*.999),b=acos(r/(2*L)),a=atan2(dy,dx)-PI/2,A=a-q*b,img=cell(who,'LEGS',18),W=img.width,H=img.height,w=d.legW*(goat?1+(big-1)*.8:1)
   g.save();g.translate(X,Y);g.rotate(A);g.drawImage(img,0,0,W,H*.45,-w/2,-10,w,L+20)
   g.translate(0,L);g.rotate(2*q*b);g.drawImage(img,0,H*.36,W,H*(who==='goat'?.46:.42),-w/2,-8,w,L+16);g.restore()
   const [si,sw,sh]=d.shoe;g.save();g.translate(fx,fy);g.scale(who==='goat'?-q:q,1);g.drawImage(cell(who,'FEET',si),-sw/2,sole-sh,sw,sh);g.restore()}
  if(!goat)drawHips()
  g.restore();return {hipX:o.x+hx*o.s,hipY:o.y+hy*o.s}
 }}
