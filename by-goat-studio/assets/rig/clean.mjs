// Wraps the repo atlas: trims caption scraps, clears trapped paper-white and the pale fringe. Originals untouched.
export function cleanAtlas(atlas){
 const memo=new Map()
 function get(who,cat,id,theme={}){
  const tag=[who,cat,id,JSON.stringify(theme)].join('/')
  if(memo.has(tag))return memo.get(tag)
  const src=atlas.get(who,cat,id,theme),W=src.width,H=src.height
  const d=src.getContext('2d').getImageData(0,0,W,H),a=d.data
  if(cat==='EYES'||cat==='MOUTH'){ // caption = a thin band at the very bottom, separated by an empty row
   const rows=Array.from({length:H},(_,y)=>{let n=0;for(let x=0;x<W;x++)if(a[(y*W+x)*4+3]>40)n++;return n})
   let y=H-1;while(y>0&&rows[y]>0)y--
   if(y>H*.72&&H-y<34&&y>0)for(let k=y*W*4;k<W*H*4;k++)a[k]=0
  }
  if(who==='goat'&&cat==='HEAD'){ // paper trapped between the horns: only sizeable pure-white islands
   const white=k=>a[k*4+3]&&Math.min(a[k*4],a[k*4+1],a[k*4+2])>240,seen=new Uint8Array(W*H)
   for(let s=0;s<W*(H*.36|0);s++){if(seen[s]||!white(s))continue
    const q=[s];seen[s]=1;for(let i=0;i<q.length;i++){const k=q[i];for(const n of [k-1,k+1,k-W,k+W])if(n>=0&&n<W*H&&!seen[n]&&white(n)){seen[n]=1;q.push(n)}}
    if(q.length>W*H*.002)for(const k of q)a[k*4+3]=0}
  }
  for(let pass=0;pass<2;pass++){
   const al=new Uint8Array(W*H);for(let k=0;k<W*H;k++)al[k]=a[k*4+3]
   for(let y=0;y<H;y++)for(let x=0;x<W;x++){
    const k=y*W+x,p=k*4;if(!al[k])continue
    const edge=x&&!al[k-1]||x<W-1&&!al[k+1]||y&&!al[k-W]||y<H-1&&!al[k+W]
    if(!edge)continue
    const lum=(a[p]+a[p+1]+a[p+2])/3
    if(lum>70){a[p+3]=Math.min(a[p+3],Math.max(0,255-lum*1.15));a[p]=12;a[p+1]=10;a[p+2]=16}
   }
  }
  const out=atlas.createCanvas(W,H);out.getContext('2d').putImageData(d,0,0);memo.set(tag,out);return out
 }
 return {get,map:atlas.map,createCanvas:atlas.createCanvas}
}
