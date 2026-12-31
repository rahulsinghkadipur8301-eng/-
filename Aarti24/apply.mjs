import fs from 'node:fs'
import path from 'node:path'
import {fileURLToPath} from 'node:url'
import {createHash} from 'node:crypto'
const here=path.dirname(fileURLToPath(import.meta.url))
const cmd=process.argv[2]
if(!['check','apply','verify'].includes(cmd)||path.dirname(here)!==process.cwd()||!fs.existsSync('package.json')||fs.lstatSync('public').isSymbolicLink())throw Error('Run node Aarti24/apply.mjs check|apply|verify beside package.json, with Aarti24 outside public.')
const digest=file=>createHash('sha256').update(fs.readFileSync(file)).digest('hex')
const manifest=JSON.parse(fs.readFileSync(path.join(here,'files.json'),'utf8'))
const jobs=[],errors=[]
for(const [name,{before,after,update}] of Object.entries(manifest)){
 if(!/^[a-z0-9.-]+$/.test(name)||name.startsWith('.'))throw Error(name)
 const target=path.join('public',name),source=path.join(here,'ui',name)
 const stat=fs.lstatSync(target,{throwIfNoEntry:false})
 if(stat&&!stat.isFile()){errors.push(target+' is not a regular file');continue}
 const current=stat?digest(target):null
 if(update&&digest(source)!==after)errors.push('Damaged payload '+name)
 if(current===after)continue
 if(cmd==='verify'||!update||!before.includes(current))errors.push(target+' unexpected SHA-256 '+current)
 else jobs.push({target,source,after})
}
if(errors.length){console.error(errors.join('\n'));throw Error('Stopped without writing. Compare the conflicting paths with your V24 source.')}
if(cmd==='apply')for(const {source,target,after} of jobs){
 fs.copyFileSync(source,target)
 if(digest(target)!==after)throw Error('Write failed '+target)
 console.log('Updated',target)
}
if(cmd==='verify'){
 const hash=createHash('sha256')
 const names=fs.readdirSync('public').filter(n=>!['firebase-applet-config.json','sw.js'].includes(n)&&fs.statSync('public/'+n).isFile()).sort()
 for(const n of names)hash.update(n).update(fs.readFileSync('public/'+n))
 const rev=hash.digest('hex').slice(0,12),sw=fs.readFileSync('public/sw.js','utf8')
 if(!sw.includes('-'+rev+"'")||Object.keys(manifest).some(n=>!sw.includes(JSON.stringify(n))))throw Error('Rebuild required. Check cache revision and precache.')
 console.log('Verified cache',rev)
}
console.log(cmd,'passed. Files needing update at start:',jobs.length)
