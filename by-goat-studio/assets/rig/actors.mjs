export {loadAtlas} from './atlas.mjs'
const {sin,cos,PI,atan2,hypot}=Math
export const walkCycle=(direction=1,swagger=1)=>({type:'walkCycle',direction,swagger})
export const sneakCycle=(direction=1)=>({type:'sneakCycle',direction})
export const panicRun=(direction=1)=>({type:'panicRun',direction})
export const slapstickLaunch=(direction=1)=>({type:'slapstickLaunch',direction})
export const presets={walkCycle,sneakCycle,panicRun,slapstickLaunch}
const layers=new WeakMap()
// Move only pixels in the weighted secondary regions of the existing sprite.
function follow(atlas,img,part,lag){
 const k=Math.round(lag*5),tag=part+k
 if(!k)return img
 if(!layers.has(img))layers.set(img,new Map())
 const cache=layers.get(img);if(cache.has(tag))return cache.get(tag)
 const {width:w,height:h}=img,out=atlas.createCanvas(w,h),ctx=out.getContext('2d')
 const src=img.getContext('2d').getImageData(0,0,w,h).data,d=ctx.createImageData(w,h)
 const zone=(v,c,r)=>Math.max(0,1-Math.abs(v-c)/r)
 for(let j=0;j<h;j++)for(let i=0;i<w;i++){
  const x=i/w,y=j/h,a=Math.abs(x-.5),z=k/5
  let dx=0,dy=0
  if(part==='hair')dy=.032*z*zone(y,.18,.25)
  if(part==='ears')dy=.055*z*zone(y,.53,.34)*zone(a,.44,.19)
  if(part==='bell')dx=.045*z*zone(y,.31,.17)*zone(a,0,.29)
  if(part==='hood'){
   dy=.024*z*zone(y,.155,.16)*zone(a,0,.34)
   dx=.035*z*zone(y,.51,.25)*zone(a,.10,.13)
  }
  const u=Math.round(i-w*dx),v=Math.round(j-h*dy)
  if(u>=0&&v>=0&&u<w&&v<h){const p=(v*w+u)*4,q=(j*w+i)*4;for(let b=0;b<4;b++)d.data[q+b]=src[p+b]}
 }
 ctx.putImageData(d,0,0);cache.set(tag,out);return out
}
export function createActor(THREE,id,{atlas,view='threeQuarter',inPlace=false,outfitTheme={},parts={},waistUp=false,base=id}={}){
 if(!atlas)throw Error('Pass atlas: await loadAtlas()')
 const goat=base==='goat',mini=!goat&&base!=='broz'
 const root=new THREE.Group(),bones={},L=goat?66:132
 function node(name,parent=root){
  const b=new THREE.Group();b.name=name;bones[name]=b;parent.add(b);return b
 }
 const body=node('body'),legs=node('legs',body),chest=node(goat?'torso':'torsoHoodie',body)
 const head=node(goat?'squareHead':'headGroup',chest)
 const pairs=[-1,1].map((sign,i)=>{
  let key=i?'rightLeg':'leftLeg',thigh=node(key,legs),shin=node(key+'Shin',thigh),foot=node(key+'Foot',shin)
  const arm=node(i?'leftArm':'rightArmMic',chest)
  return {sign,thigh,shin,foot,arm}
 })
 for(const name of goat?['ears','bell']:['hairSpikes','neckHeadphones','drawstrings'])node(name,['ears','hairSpikes'].includes(name)?head:chest)
 let cues=[];const api={waistUp,lipSync(events){cues=events.map(e=>{const id=typeof e.mouth==='number'?e.mouth:(goat?{A:7,E:8,O:9,M:10,B:10,P:10}:{A:3,E:4,I:5,O:6,U:7,M:8,B:8,P:8,F:9,V:9,L:10,TH:10,S:11,Z:11,CH:12,SH:12})[e.mouth];if(!id||mini&&typeof e.mouth!=='number'||!(e.end>e.start))throw Error('Use timed registered mouth IDs');return {...e,id}});return api},root,bones,view,inPlace,move,seek,draw,parts:{...parts},outfitTheme,pose(p){Object.assign(api.parts,p);return api}}
 let state,side,active
 function move(action,...args){
  if(typeof action==='string')action=presets[action]?.(...args)
  if(!Object.hasOwn(presets,action?.type))throw Error('Unknown preset')
  state={...action,run:action.type==='panicRun',sneak:action.type==='sneakCycle',launch:action.type==='slapstickLaunch'}
  return api
 }
 function seek(t){
  if(!Number.isFinite(t)||t<0)throw Error('Expected nonnegative seconds')
  const steppedT=Math.floor(t*12)/12,n=Math.round(steppedT*12)
  const {run,sneak,launch}=state,dir=[-1,'left'].includes(state.direction)?-1:1
  side=api.view==='profile';active=run||sneak||launch
  const period=run?6:sneak?16:12,phase=(n%period)/period,sw=Math.min(1.5,Math.max(0,state.swagger??1))
  const stride=L*(run?2.55:sneak?1.45:1.95),contact=launch?n===12||n===13:n%(period/2)<2
  const bounce=i=>i<0?0:launch?(i<12?sin(i*PI/6):i===12?-1:i===13?.65:0):sin(4*PI*i/period-.8)
  const lag=bounce(n-2),swing=sin(2*PI*phase),air=launch?Math.min(1,n/12):0
  const sx=contact?1.06:1,sy=contact?.92:1
  const hip=L*(sneak?1.29:run?1.55:1.78)+Math.abs(swing)*L*.08
  const distance=launch?air*740:n*stride/period,sole=goat?18:22
  body.position.set(api.inPlace?0:dir*distance,-sin(air*PI)*345,0)
  body.scale.set(dir*sx,sy,1)
  body.rotation.z=0
  legs.position.set(0,-hip-sole,0);chest.position.copy(legs.position)
  chest.rotation.z=run?35*PI/180:sneak?.40:launch?0:-.055*sw+.035*sw*swing
  if(launch){
   const angle=air===1?0:Math.min(1,air*6)*PI/2+Math.max(0,air-.33)/.67*1.5*PI
   body.rotation.z=dir*angle;body.position.x-=dir*(hip+sole)*sin(angle);body.position.y+=(hip+sole)*(cos(angle)-1)
  }
  for(const {sign,thigh,shin,foot,arm} of pairs){
   const q=(phase+(sign<0?.5:0))%1
   const lift=launch?0:q>.5?sin((q-.5)*2*PI):0
   const offset=sign*(side?5:goat?22:34)
   const dx=launch?-sign*L*.4:((q<=.5?.25-q:q-.75)*stride+offset)/sx-offset
   const dy=hip-lift*L*(run?1.05:sneak?.95:.48)
   const bend=Math.acos(Math.min(1,hypot(dx,dy)/(2*L)))
   thigh.position.x=offset;thigh.rotation.z=-atan2(dx,dy)-bend
   shin.position.y=L;shin.rotation.z=2*bend;foot.position.y=L
   foot.rotation.z=-thigh.rotation.z-shin.rotation.z+lift*(sneak?.68:run?.85:.24)
   arm.position.set(sign*(goat?48:82),goat?-86:-174,0)
   arm.rotation.z=launch?sign*(1.4+.8*sin(n)):sign*cos(phase*2*PI)*(run?1.1:sneak?.82:.49*sw)+(sneak?-.8:0)
  }
  head.position.set(0,goat?-201:-321,0)
  head.rotation.z=(sneak?-.27:run?-.21:launch?.06:.025*sw*swing)
  for(const name of ['ears','bell','hairSpikes','neckHeadphones','drawstrings'])if(bones[name])bones[name].userData.lag=lag
  root.updateMatrixWorld(true)
  Object.assign(api,{frame:n,contact,steppedT,lag,bounce:bounce(n),distance,shake:launch&&n>=12&&n<=14?[10,-5,2][n-12]:0})
  return api
 }
 function draw(g){
  const p={...api.parts},lag=api.lag;const cue=cues.find(e=>e.start<=api.steppedT&&api.steppedT<e.end);if(cue)p.MOUTH=cue.id
  const miniIds={HEAD:1,EYES:2,MOUTH:4,CHEST:6,HIPS:7,HANDS:8,LEGS:10,FEET:11,ARMS:12}
  const used=api.used=[]
  function part(cat,num,specific=cat){
   const choice=p[specific]??(specific==="sleeve"?1:p[cat])??(mini?miniIds[cat]:num)
   const owner=choice.actor??base,idx=choice.id??choice
   used.push([owner,cat,idx]);return atlas.get(owner,cat,idx,api.outfitTheme)
  }
  function at(b,fn){g.save();g.translate(b.position.x,b.position.y);g.rotate(b.rotation.z);g.scale(b.scale.x,b.scale.y);try{fn()}finally{g.restore()}}
  function put(img,x,y,w,h=w*img.height/img.width){g.drawImage(img,x-w/2,y-h/2,w,h)}
  function leg({thigh,shin,foot,sign}){
   const key=sign<0?'left':'right'
   const img=part('LEGS',side?3:1,key+'Leg'),W=img.width,H=img.height
   const shoe=part('FEET',goat?(side?23:21):(side?35:33),key+'Foot')
   at(thigh,()=>{
    if(p[key+'Whole']||p.wholeLegs){put(img,0,L,L*2*W/H,2*L);return}
    const width=goat?65:65
    g.drawImage(img,0,0,W,H*.45,-width/2,-10,width,L+20)
    at(shin,()=>{
     g.drawImage(img,0,H*.36,W,H*(goat?.46:.41),-width/2,-8,width,L+16)
     at(foot,()=>put(shoe,goat?3:14,0,goat?52:88,goat?36:44))
    })
   })
  }
  function arm({arm,sign}){
   at(arm,()=>{
    const key=sign<0?'right':'left'
    if(goat||mini){
     put(part('ARMS',4,key+'Arm'),0,50,60,135)
     if(mini||p.HANDS||p[key+'Hand'])put(part('HANDS',30,key+'Hand'),0,105,65)
    }else{
     // Isolate the outer sleeve of the frontal hoodie at its shoulder.
     const shirt=part('CHEST',1,'sleeve'),w=shirt.width,h=shirt.height
     g.save();g.scale(-sign,1);g.beginPath();g.roundRect(-34,-12,69,171,32);g.clip();g.drawImage(shirt,0,h*.26,w*.25,h*.63,-34,-12,69,171);g.restore()
     const hand=part('HANDS',active?11:sign<0?1:16,key+'Hand')
     g.save();g.translate(0,159);if(active||sign>0&&p.leftHand)g.rotate(PI)
     if(!active&&sign<0&&!p.rightHand&&!p.HANDS)put(hand,-5,-49,61)
     else put(hand,0,12,69)
     g.restore()
    }
   })
  }
  at(root,()=>{
   g.save();g.translate(body.position.x,body.position.y);g.scale(Math.sign(body.scale.x),1)
   const n=api.frame
   if(state.run){
    g.strokeStyle='#201c2f';g.lineWidth=4
    for(let i=0;i<5;i++){const y=-2*L-25-i*28;g.beginPath();g.moveTo(-210-i*8,y);g.lineTo(-110+17*sin(n+i),y);g.stroke()}
    g.fillStyle='#00d4ce'
    for(let i=0;i<3;i++){g.save();g.translate(-75-i*33,-2*L-(goat?215:320)+23*cos(n+i));g.beginPath();g.moveTo(0,0);g.quadraticCurveTo(-32,-23,-27,-4);g.quadraticCurveTo(-25,10,0,0);g.fill();g.stroke();g.restore()}
   }
   if(state.launch&&n>=12&&n<18){
    g.fillStyle='#decfb8';g.globalAlpha*=(18-n)/6
    for(let k of [-1,1])for(let i=1;i<5;i++){g.beginPath();g.ellipse(k*(35+i*22+(n-12)*15),-9-i*4-(n-12)*6,26-(n-12)*4,16-(n-12)*2,0,0,PI*2);g.fill()}
   }
   g.restore()
  })
  at(root,()=>at(body,()=>{
   if(!api.waistUp)at(legs,()=>{
    pairs.forEach(leg)
    put(part('HIPS',goat?(side?20:18):(side?35:33)),0,goat?-23:-4,goat?121:168,goat?92:115)
   })
   at(chest,()=>{
    const free=active||mini||p.HANDS||p.ARMS||p.leftHand||p.rightHand||p.leftArm||p.rightArm
    if(goat&&free&&(active||![1,2,3].includes(p.ARMS)))arm(pairs[1])
    const shirt=part('CHEST',side?5:1)
    put(follow(atlas,shirt,goat?'bell':'hood',lag),0,goat?-69:-106,goat?140:213,goat?158:241)
    if(goat&&(!free||(!active&&[1,2,3].includes(p.ARMS))))put(part('ARMS',side?3:1),0,-66,155)
    else {if(!goat)arm(pairs[1]);arm(pairs[0])}
    at(head,()=>{
     const face=part('HEAD',side?5:3)
     put(follow(atlas,face,goat?'ears':'hair',lag),0,0,goat?(side?197:278):225,goat?207:222)
     if(p.hideFace)return
     const eye=part('EYES',side?(goat?30:50):state.sneak?(goat?8:11):state.run?(goat?6:8):1)
     const mouth=part('MOUTH',side?(goat?26:37):1)
     const x=side?(goat?54:63):goat?13:22
     put(eye,x,goat?6:12,side?(goat?53:37):goat?110:78)
     let mw=goat?56:43
     if(goat&&[2,3,27].includes(p.MOUTH))g.drawImage(mouth,x-23,32,86,86*mouth.height/mouth.width)
     else put(mouth,x+(side?5:4),goat?43:51,side?mw*.63:mw)
    })
   })
  }))
  return api
 }
 return move(walkCycle()).seek(0)
}
