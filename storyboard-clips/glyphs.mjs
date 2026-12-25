// Chunky angular block letters, 10x14 units. First polygon = outline, rest = holes (or parts for !)
export const G={
B:[10,[[0,0],[7.5,0],[9.6,2],[9.6,5.2],[8.2,7],[10,8.8],[10,12],[7.6,14],[0,14]],[[3.4,3],[6,3],[6.2,5.3],[3.4,5.5]],[[3.4,8.4],[6.5,8.4],[6.5,11],[3.4,11]]],
Y:[10,[[0,0],[3.6,0],[5,4.4],[6.4,0],[10,0],[6.7,8.4],[6.7,14],[3.3,14],[3.3,8.4]]],
G:[10,[[2,0],[10,0],[9.4,3.4],[3.6,3.4],[3.5,10.6],[6.6,10.6],[6.6,9],[5,9],[5,6.2],[10,6.2],[10,14],[2,14],[0,12],[0,2]]],
O:[10,[[2,0],[8,0],[10,2],[10,12],[8,14],[2,14],[0,12],[0,2]],[[3.5,3.4],[6.5,3.4],[6.5,10.6],[3.5,10.6]]],
A:[10,[[3,0],[7,0],[10,14],[6.6,14],[6.1,11.2],[3.9,11.2],[3.4,14],[0,14]],[[4.8,4],[5.2,4],[5.8,8.4],[4.2,8.4]]],
T:[10,[[0,0],[10,0],[10,3.5],[6.7,3.5],[6.7,14],[3.3,14],[3.3,3.5],[0,3.5]]],
S:[10,[[2,0],[10,0],[9.5,3.3],[3.5,3.3],[3.5,5.3],[8,5.3],[10,7.2],[10,12],[8,14],[0,14],[.5,10.7],[6.5,10.7],[6.5,8.6],[2,8.6],[0,6.8],[0,2]]],
U:[10,[[0,0],[3.4,0],[3.4,10.6],[6.6,10.6],[6.6,0],[10,0],[10,12],[8,14],[2,14],[0,12]]],
D:[10,[[0,0],[7,0],[10,3],[10,11],[7,14],[0,14]],[[3.4,3.4],[5.8,3.4],[6.6,4.4],[6.6,9.6],[5.8,10.6],[3.4,10.6]]],
I:[3.8,[[0,0],[3.8,0],[3.8,14],[0,14]]],
E:[10,[[0,0],[10,0],[9.4,3.4],[3.4,3.4],[3.4,5.4],[8.4,5.4],[8.2,8.4],[3.4,8.4],[3.4,10.6],[9.6,10.6],[10,14],[0,14]]],
'!':[4.2,[[0,0],[4.2,0],[3.3,9],[.9,9]],[[.6,10.4],[3.6,10.4],[3.6,14],[.6,14]]]}
// draw centred on the letter, u = px per unit
export function glyph(g,ch,{x,y,u,rot=0,face='#d5705a',side='#7c3a3c',depth=1.1,ink=6,inkc='#0c0a10',sx=1,sy=1}){
 const [w,...ps]=G[ch]
 g.save();g.translate(x,y);g.rotate(rot);g.scale(u*sx,u*sy);g.translate(-w/2,-7);g.lineJoin='round'
 const path=()=>{g.beginPath();for(const p of ps){p.forEach(([a,b],i)=>i?g.lineTo(a,b):g.moveTo(a,b));g.closePath()}}
 const lw=ink/u,n=Math.max(6,Math.ceil(depth*u/2.5))
 for(let i=n;i>=0;i--){g.save();g.translate(depth*i/n,depth*i/n);path();g.lineWidth=lw*2;g.strokeStyle=inkc;g.stroke();g.restore()}
 for(let i=n;i>0;i--){g.save();g.translate(depth*i/n,depth*i/n);path();g.fillStyle=side;g.fill('evenodd');g.restore()}
 path();g.fillStyle=face;g.fill('evenodd')
 g.save();path();g.clip('evenodd');g.fillStyle='rgba(60,18,40,.25)';g.beginPath();g.moveTo(-1,15);g.lineTo(-1,11);g.lineTo(11,8);g.lineTo(11,15);g.fill();g.restore()
 path();g.lineWidth=lw;g.strokeStyle=inkc;g.stroke();g.restore()
}
