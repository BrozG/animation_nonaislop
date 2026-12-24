import * as T from 'three'
import {createActor,presets} from './actors.mjs'
import assert from 'node:assert/strict'
let count=0
for(const name of ['broz','goat'])for(const mode of Object.keys(presets))for(const view of ['profile','threeQuarter'])for(const dir of [-1,1]){
 const a=createActor(T,name,{view,atlas:{}}).move(mode,dir)
 function snapshot(t){
  a.seek(t)
  assert.equal(Math.sign(a.bones.body.scale.x),dir)
  assert.equal(a.bones.body.scale.y,a.contact?.92:1)
  assert.equal(Math.abs(a.bones.body.scale.x),a.contact?1.06:1)
  if(mode==='panicRun')assert.equal((a.bones.torso||a.bones.torsoHoodie).rotation.z,35*Math.PI/180)
  const m=Object.values(a.bones).flatMap(b=>b.matrixWorld.elements)
  assert(m.every(Number.isFinite))
  return m
 }
 for(let i=0;i<24;i++){
  const first=snapshot(i/12)
  assert.deepEqual(first,snapshot((2*i+1)/24))
  a.seek(4.5);assert.deepEqual(first,snapshot(i/12))
  count++
 }
}
console.log(count+' paired samples passed')
for(const who of ['broz','goat'])for(const [mode,N] of [['walkCycle',12],['sneakCycle',16],['panicRun',6]]){
 const a=createActor(T,who,{atlas:{}}).move(mode)
 let start
 for(let n=0;n<N;n++){
  a.seek(n/12)
  assert.equal(a.contact,n%(N/2)<2)
  const pos=a.bones[n<N/2?'rightLegFoot':'leftLegFoot'].getWorldPosition(new T.Vector3())
  if(!(n%(N/2)))start=pos.x
  assert(Math.abs(pos.x-start)<1e-5,who+' foot slide '+n)
  if(n===1)assert.notEqual(a.bones.leftArm.rotation.z,a.bones.rightArmMic.rotation.z)
 }
}
console.log('Foot plants and two-tick contacts passed')
