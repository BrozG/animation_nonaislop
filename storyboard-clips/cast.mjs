// Close-up acting: composites approved atlas cells for Broz and Goat (rig units, origin = waist, Y down).
export function makeCast(atlas){
 const cell=(who,cat,id)=>atlas.get(who,cat,id)
 function put(g,img,x,y,w,{rot=0,flip=1,ax=.5,ay=.5,sx=1,sy=1}={}){
  const h=w*img.height/img.width
  g.save();g.translate(x,y);g.rotate(rot);g.scale(flip*sx,sy);g.drawImage(img,-w*ax,-h*ay,w,h);g.restore();return h
 }
 // face slots as fractions of the head cell: eyes(x,y,w) mouth(x,y,w)
 const BF={1:[.5,.60,.37,.5,.79,.19],3:[.60,.57,.35,.64,.76,.19],2:[.40,.57,.35,.36,.76,.19],15:[.5,.62,.32,.5,.80,.13],
  44:[.5,.60,.36,.5,.79,.2],47:[.50,.58,.30,.53,.77,.15],7:[.5,.68,.33,.5,.84,.15],22:[.5,.45,.36,.5,.68,.22],14:[.5,.66,.33,.5,.83,.17],20:[.5,.62,.30,.5,.80,.13],24:[.42,.6,.3,.44,.78,.12]}
 const GF={1:[.5,.46,.42,.5,.68,.20],2:[.46,.5,.42,.43,.67,.20],3:[.545,.5,.42,.55,.67,.20],11:[.5,.47,.42,.5,.70,.2],13:[.5,.52,.42,.5,.70,.2],
  7:[.47,.60,.42,.47,.78,.2],22:[.5,.46,.40,.48,.60,.2],29:[.48,.46,.42,.46,.62,.2],23:[.5,.62,.42,.5,.76,.2]}
 function face(g,who,h){
  const F=(who==='goat'?GF:BF)[h.id]
  if(!F)throw Error('no face slots for '+who+' head '+h.id)
  const img=cell(who,'HEAD',h.id),W=h.w??(who==='goat'?278:225),H=W*img.height/img.width
  g.save();g.translate(h.x,h.y);g.rotate(h.rot??0);g.scale((h.flip??1)*(h.sx??1),h.sy??1);g.translate(-W/2,-H*(h.ay??.5))
  g.drawImage(img,0,0,W,H)
  if(h.eyes){const e=cell(who,'EYES',h.eyes),w=F[2]*W*(h.ew??1),k=e.height/e.width;g.drawImage(e,F[0]*W-w/2+(h.ex??0),F[1]*H-w*k/2+(h.ey??0),w,w*k)}
  h.under?.(g,F[3]*W,F[4]*H)
  if(h.mouth){const m=cell(who,'MOUTH',h.mouth),w=F[5]*W*(h.mw??1),k=m.height/m.width;g.drawImage(m,F[3]*W-w/2+(h.mx??0),F[4]*H-w*k*(who==='goat'?.35:.5)+(h.my??0),w,w*k*(h.mh??1))}
  h.over?.(g,F[3]*W,F[4]*H)
  g.restore()
 }
 // one painted sleeve segment from the frontal hoodie, plus a cuffed hand at its end
 function forearm(g,{x,y,rot,len=150,hand,hw=78,hrot=0,hflip=1,hx=0,hy=0,flip=1}){
  const s=cell('broz','CHEST',1),w=s.width,h=s.height
  g.save();g.translate(x,y);g.rotate(rot)
  if(len>0){g.save();g.scale(flip,1);g.beginPath();g.roundRect(-36,-14,72,len+12,34);g.clip();g.drawImage(s,0,h*.26,w*.25,h*.63,-36,-14,72,len+18);g.restore()
   g.lineWidth=4;g.strokeStyle='#0c0a10';g.beginPath();g.roundRect(-36,-14,72,len+12,34);g.stroke()}
  if(hand){const i=cell('broz','HANDS',hand);g.translate(hx,len+hy);g.rotate(Math.PI+hrot);put(g,i,0,0,hw,{ay:.86,flip:hflip})}
  g.restore()
 }
 function broz(g,o){
  g.save();g.translate(o.x,o.y);g.rotate(o.rot??0);g.scale((o.s??1)*(o.flip??1)*(o.sx??1),(o.s??1)*(o.sy??1))
  o.back?.(g)
  const c=cell('broz','CHEST',o.chest??1),cw=o.cw??240,ch=cw*c.height/c.width
  g.drawImage(c,-cw/2,-ch,cw,ch)
  const hd={x:0,y:-ch-74,...o.head}
  face(g,'broz',hd)
  // headphones and collar sit in front of the neck
  if(o.collar!==0){const k=o.collar??.10;g.save();g.beginPath();g.rect(-cw/2,-ch+ch*k,cw,ch);g.clip();g.drawImage(c,-cw/2,-ch,cw,ch);g.restore()}
  o.front?.(g)
  g.restore()
 }
 function goat(g,o){
  g.save();g.translate(o.x,o.y);g.rotate(o.rot??0);g.scale((o.s??1)*(o.flip??1)*(o.sx??1),(o.s??1)*(o.sy??1))
  o.back?.(g)
  const c=cell('goat','CHEST',o.chest??1),cw=o.cw??150,ch=cw*c.height/c.width
  if(o.hips)put(g,cell('goat','HIPS',o.hips),0,20,130)
  g.drawImage(c,-cw/2,-ch,cw,ch)
  if(o.arms)put(g,cell('goat','ARMS',o.arms),0,-ch*.42,165)
  o.mid?.(g)
  face(g,'goat',{x:0,y:-ch-62,...o.head})
  o.front?.(g)
  g.restore()
 }
 return {cell,put,face,forearm,broz,goat}
}
