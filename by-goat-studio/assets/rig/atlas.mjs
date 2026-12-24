// One loader for browser Canvas2D and Node. Resolve relative to the skill, not cwd.
const base=new URL('../../',import.meta.url)
export async function loadAtlas({root=base,includeDraft=false}={}){
 const web=typeof document!=='undefined'
 const {createCanvas,loadImage}=web?{
  createCanvas:(width,height)=>Object.assign(document.createElement('canvas'),{width,height}),
  loadImage:async url=>{let i=new Image();i.src=url;await i.decode();return i}
 }:await import('@napi-rs/canvas')
 async function read(path){
  const url=new URL(path,root)
  if(web)return (await fetch(url)).json()
  return JSON.parse(await (await import('node:fs/promises')).readFile(url,'utf8'))
 }
 const catalog=await read('assets/rigs/catalog.json'),map=new Map(),memo=new Map()
 for(const s of catalog){
  if(s.pending&&!includeDraft)continue
  const url=new URL(s.pending?'drafts/'+s.path.split('/').pop():s.path,root)
  const img=await loadImage(web?url.href:(await import('node:url')).fileURLToPath(url))
  s.labels.forEach((label,i)=>{
   const key=[s.actor,s.categories[i],s.start+i].join('/')
   if(map.has(key))throw Error('Duplicate '+key)
   map.set(key,{img,s,i,label})
  })
 }
 function get(who,category,id,theme={}){
  category=({BUM:'HIPS',HOOVES:'FEET'})[category]||category
  const key=[who,category,id].join('/'),tag=key+JSON.stringify(theme)
  if(memo.has(tag))return memo.get(tag)
  const row=map.get(key)
  if(!row)throw Error('Missing or unapproved '+key+' — follow SKILL.md registration protocol')
  const {s,img,i}=row,w=img.width/s.cols,h=img.height/s.rows
  const c=createCanvas(Math.floor(w),Math.floor(h*s.cut)),g=c.getContext('2d')
  g.drawImage(img,-Math.round(i%s.cols*w),-Math.round(Math.floor(i/s.cols)*h))
  const d=g.getImageData(0,0,c.width,c.height),a=d.data,W=c.width,H=c.height
  // Clear only white connected to the outside, retaining enclosed whites of eyes and teeth.
  const queue=new Int32Array(W*H),seen=new Uint8Array(W*H)
  let n=0
  function add(k){
   if(seen[k])return
   seen[k]=1
   let p=4*k
   if(!a[p+3]||Math.min(a[p],a[p+1],a[p+2])>239){queue[n++]=k;a[p+3]=0}
  }
  for(let x=0;x<W;x++){add(x);add(W*(H-1)+x)}
  for(let y=0;y<H;y++){add(y*W);add(y*W+W-1)}
  for(let j=0;j<n;j++){let k=queue[j];if(k%W)add(k-1);if(k%W<W-1)add(k+1);if(k>=W)add(k-W);if(k<W*(H-1))add(k+W)}
  let l=W,r=-1,t=H,b=-1
  for(let k=0;k<W*H;k++){
   const p=k*4;if(!a[p+3])continue
   let x=k%W,y=k/W|0;l=Math.min(x,l);r=Math.max(x,r);t=Math.min(y,t);b=Math.max(y,b)
   const R=a[p],G=a[p+1],B=a[p+2]
   const hex=R>80&&G>.39*R&&G<.92*R&&B<G*.47&&category==='CHEST'?theme.hoodie:
     G>80&&B>80&&R<G*.55?theme.teal:null
   if(hex){
    if(!/^#[\da-f]{6}$/i.test(hex))throw Error('Use #RRGGBB')
    for(let z=0;z<3;z++)a[p+z]=parseInt(hex.slice(1+2*z,3+2*z),16)*Math.max(R,G,B)/255
   }
  }
  if(r<l)throw Error('Empty '+key)
  g.putImageData(d,0,0)
  const out=createCanvas(r-l+1,b-t+1);out.getContext('2d').drawImage(c,-l,-t)
  memo.set(tag,out);return out
 }
 return {get,map,createCanvas}
}
