import * as T from 'three'
import {loadAtlas,createActor,presets} from './actors.mjs'
import assert from 'node:assert/strict'
import fs from 'node:fs'
const a=await loadAtlas({includeDraft:process.argv.includes('--draft')})
for(const k of a.map.keys())a.get(...k.split('/'))
const c=a.createCanvas(1800,1400),ctx=c.getContext('2d')
ctx.fillStyle='#d6e2eb';ctx.fillRect(0,0,1800,1400)
for(const [j,mode] of Object.keys(presets).entries()){
 for(const [i,id] of ['broz','goat'].entries()){
  const actor=createActor(T,id,{atlas:a,view:j===1?'profile':'threeQuarter',inPlace:true,waistUp:id==='broz'&&!a.map.has('broz/LEGS/1')}).move(mode)
  for(let f=0;f<18;f++){
   actor.seek(f/12)
   if(f===2||f===4)assert.equal(actor.lag,createActor(T,id,{atlas:a}).move(mode).seek((f-2)/12).bounce)
   const y=i===0?680:1290
   actor.root.position.set(225+450*j,f===(j===3?1:2)?y:3500,0)
   actor.root.scale.setScalar(i===0?.8:1.05)
   actor.draw(ctx)
  }
 }
}
if(process.argv.includes('--png'))fs.writeFileSync('check.png',c.toBuffer('image/png'))
console.log(a.map.size+' cells OK')
const g=createActor(T,'goat',{atlas:a}).pose({EYES:2,HANDS:19}).lipSync([{start:0,end:1,mouth:'A'}]).seek(.2).draw(ctx)
assert(g.used.some(([,k,i])=>k==='MOUTH'&&i===7))
assert(g.used.some(([,k,i])=>k==='HANDS'&&i===19))
assert.throws(()=>a.get('broz','EYES',999))
const extra=createActor(T,'extra',{base:'broz',atlas:a,waistUp:true,parts:{HEAD:{actor:'broz',id:1}},outfitTheme:{hoodie:'#145A93',teal:'#CE4512'}}).draw(ctx)
assert(extra.used.some(([,k,i])=>k==='HEAD'&&i===1))
assert.notDeepEqual(a.get('broz','CHEST',1).toBuffer('image/png'),a.get('broz','CHEST',1,extra.outfitTheme).toBuffer('image/png'))
