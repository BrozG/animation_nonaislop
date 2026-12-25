import fs from 'node:fs'
const {render,canvas,lands,N}=await import(process.env.FILM??'./film.mjs')
const [dir,which='all',mod='0/1']=process.argv.slice(2),[a,b]=mod.split('/').map(Number)
fs.mkdirSync(dir,{recursive:true});const c=canvas(),g=c.getContext('2d')
if(which==='lands'){console.log(JSON.stringify(lands()));process.exit()}
const list=which==='all'?Array.from({length:N},(_,i)=>i):which.split(',').map(Number)
for(const f of list.filter((_,i)=>i%b===a)){render(g,f);fs.writeFileSync(`${dir}/f${String(f).padStart(3,'0')}.png`,c.toBuffer('image/png'))}
