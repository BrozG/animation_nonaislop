// Extra poses for editor/director-easy.html, 400x480, feet near y=440 like the original eight.
// Run: node stamps.mjs, then python ../../editor/easy/build.py
import * as THREE from 'three'
import fs from 'node:fs'
import {loadAtlas,createActor} from './actors.mjs'
import {cleanAtlas} from './clean.mjs'
const atlas=cleanAtlas(await loadAtlas()),S={broz:.47,goat:.764}
const L={stand:[[.30,.10,-.40],[-.30,.12,.18]],leap:[[.75,.55,.3],[-1.45,1.55,.1]],fall:[[.55,.5,-.2],[-.85,.55,-.1]],slide:[[-1.02,2.55,-.2],[-1.12,.10,.05]],crouch:[[-1.25,2.0,-.75],[-.95,1.9,-.95]],stagger:[[.42,.3,-.6],[-.5,.12,.3]],flail:[[-1.3,.5,0],[-.8,.4,0]]}
// name, legs, arms, chest, head, body tilt, parts, hip x, hip y, squash
const D={broz:[
 ['Stand','stand',[.35,-.35],.02,0,0,{EYES:1,MOUTH:1,rightHand:11,leftHand:11},200,308],
 ['Talk','stand',null,0,.03,0,{EYES:2,MOUTH:3},200,308],
 ['Jump','leap',[2.5,-2.3],.22,-.12,.05,{EYES:47,MOUTH:13},200,300],
 ['Fall','fall',[2.7,-2.7],-.08,.16,-.05,{EYES:7,MOUTH:18,rightHand:10,leftHand:10},200,300],
 ['Slide','slide',[2.0,-.6],-.05,.36,-.40,{EYES:47,MOUTH:14,rightHand:10,leftHand:10},205,406],
 ['Crouch','crouch',[1.2,.9],.55,-.3,0,{EYES:9,MOUTH:21},170,372],
 ['Shout','stand',[.9,-1.75],.10,0,0,{EYES:9,MOUTH:20,HEAD:3,rightHand:11,leftHand:5},180,308],
 ['Shocked','stand',[2.3,-2.3],-.08,0,0,{EYES:7,MOUTH:19,rightHand:10,leftHand:10},200,308],
 ['Knocked out','flail',[2.2,-2.0],-.25,-.2,-.9,{EYES:21,MOUTH:19,rightHand:10,leftHand:10},235,300]],
goat:[
 ['Stand','stand',null,0,0,0,{EYES:1,MOUTH:1},200,330],
 ['Evil grin','stand',null,0,.05,0,{EYES:2,MOUTH:5},200,330],
 ['Jump','leap',[2.4,-2.2],.15,-.1,.05,{EYES:7,MOUTH:11},200,310],
 ['Fall','fall',[2.6,-2.6],-.08,.12,-.05,{EYES:6,MOUTH:12},200,310],
 ['Squashed','crouch',[1.3,.9],.5,-.25,0,{EYES:13,MOUTH:13},185,398,1.22,.60],
 ['Crouch','crouch',[1.2,.9],.5,-.3,0,{EYES:7,MOUTH:13},180,370],
 ['Dizzy','stagger',[1.3,-1.5],-.25,-.2,-.06,{EYES:15,MOUTH:16},215,330],
 ['Shocked','stand',[2.2,-2.2],-.05,0,0,{EYES:17,MOUTH:12},200,330],
 ['Knocked out','flail',[2.2,-2.0],-.3,-.25,-.9,{EYES:16,MOUTH:16},235,310]]}
const out=[],sheet=atlas.createCanvas(200*9,240*2),sg=sheet.getContext('2d');sg.fillStyle='#fff';sg.fillRect(0,0,1800,480)
for(const [r,who] of ['broz','goat'].entries())for(const [i,[name,legs,arms,chest,head,rot,parts,x,y,sx=1,sy=1]] of D[who].entries()){
 const c=atlas.createCanvas(400,480),g=c.getContext('2d'),a=createActor(THREE,who,{atlas,inPlace:true,parts}).move(arms?'sneakCycle':'walkCycle',1).seek(0),b=a.bones,t=b.torso??b.torsoHoodie
 b.body.position.set(0,0,0);b.body.rotation.z=rot;b.body.scale.set(sx,sy,1);b.legs.position.set(0,0,0);t.position.set(0,0,0);t.rotation.z=chest;(b.squareHead??b.headGroup).rotation.z=head
 for(const [j,k] of ['leftLeg','rightLeg'].entries()){const [q,w,e]=L[legs][j];b[k].rotation.z=q;b[k+'Shin'].rotation.z=w;b[k+'Foot'].rotation.z=e}
 if(arms){b.rightArmMic.rotation.z=arms[0];b.leftArm.rotation.z=arms[1]}else{b.rightArmMic.rotation.z=.1;b.leftArm.rotation.z=-.1}
 a.root.position.set(x,y,0);a.root.scale.setScalar(S[who]);a.draw(g)
 out.push({who,name,action:'pose:'+name,frame:0,parts:a.used,src:'data:image/webp;base64,'+c.toBuffer('image/webp',88).toString('base64')})
 sg.strokeStyle='#bbb';sg.strokeRect(i*200,r*240,200,240);sg.drawImage(c,i*200,r*240,200,240);sg.fillStyle='#000';sg.font='14px sans-serif';sg.fillText(name,i*200+6,r*240+16)}
fs.writeFileSync(new URL('../../editor/easy/stamps.json',import.meta.url),JSON.stringify(out));if(process.argv[2])fs.writeFileSync(process.argv[2],sheet.toBuffer('image/png'));console.log(out.length,(JSON.stringify(out).length/1e3|0)+'KB')
