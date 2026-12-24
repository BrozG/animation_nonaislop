import {loadAtlas} from './atlas.mjs'
const atlas=await loadAtlas({includeDraft:process.argv.includes('--draft')})
import * as T from 'three'
import {createActor,presets} from './actors.mjs'
import {createCanvas,Path2D} from '@napi-rs/canvas'
import fs from 'node:fs'
globalThis.Path2D=Path2D
const c=createCanvas(1920,1080),g=c.getContext('2d')
function render(f){
 let s=Math.floor(f/48),n=f%48,action=Object.keys(presets)[s]
 g.fillStyle='#fffaf1';g.fillRect(0,0,1920,1080)
 g.fillStyle='#191726';g.font='bold 36px sans-serif';g.fillText('BY GOAT STUDIO     /     '+action+'()',75,79)
 g.fillStyle='#008781';g.font='bold 28px sans-serif';g.fillText('12 FPS    /    '+(s===3?'THREE-QUARTER':n<24?'THREE-QUARTER':'PROFILE'),1420,78)
 for(let i=0;i<2;i++){
  let a=createActor(T,i?'goat':'broz',{atlas,waistUp:!i&&!atlas.map.has('broz/LEGS/1'),view:s===3?'threeQuarter':n<24?'threeQuarter':'profile'})
  a.move(action,s===3?1:n<24?1:-1).seek((n%24)/24)
  if(s===3)a.seek(n/24);let k=s===3?.78:1.18,dir=s===3?1:n<24?1:-1
  let offset=dir*(s===3?-345:s===2?-a.distance+18*(Math.floor(n%24/2)-5):s===1?-85:-93)
  g.save();g.beginPath();g.rect(i*960,112,960,968);g.clip()
  g.translate(i*960+468+offset*k+a.shake,989+a.shake)
  g.scale(k,k)
  g.fillStyle='#e6dccf';g.fillRect(-1800,0,3600,3)
  a.draw(g);g.restore()
 }
 fs.writeFileSync('pose'+String(f).padStart(3,'0')+'.jpg',c.toBuffer('image/jpeg',93))
}
for(let f of process.argv.includes('all')?Array.from({length:192},(_,i)=>i):[4,30,60,108,150,170,6,102,160,168])render(f)
