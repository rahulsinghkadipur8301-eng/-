import fs from 'node:fs'
import path from 'node:path'
import os from 'node:os'
import {fileURLToPath} from 'node:url'
import {createHash} from 'node:crypto'
const dir=path.dirname(fileURLToPath(import.meta.url))
const cmd=process.argv[2], phase=process.argv[3]
if(!['ui','admin'].includes(phase))throw Error('Specify ui or admin')
if(!['check','apply','verify','rollback'].includes(cmd)||path.dirname(dir)!==process.cwd()||!fs.existsSync('package.json')||!fs.lstatSync('public').isDirectory())throw Error('Run node Rescue25/install.mjs check|apply|verify|rollback from project root')
const sha=b=>createHash('sha256').update(b).digest('hex')
const digest=file=>{
 const s=fs.lstatSync(file,{throwIfNoEntry:false})
 if(!s)return null
 if(!s.isFile())throw Error('Expected regular file '+file)
 return sha(fs.readFileSync(file))
}
const manifest=JSON.parse(fs.readFileSync(path.join(dir,'manifest.json')))
const jobs=[],errors=[]
const restore=cmd==='rollback'
const backup=restore?path.resolve(process.argv[4]):null
const prior=restore?JSON.parse(fs.readFileSync(path.join(backup,'snapshot.json'))):null
if(restore&&(prior.root!==process.cwd()||prior.phase!==phase))throw Error('Wrong snapshot')
for(const [name,{before,after,stage}] of Object.entries(manifest)){
 if(stage!==phase)continue
 if(!/^(public\/)?[a-z0-9][a-z0-9.-]+$/.test(name))throw Error(name)
 const payload=path.join(dir,'files',name)
 const current=digest(name)
 if(digest(payload)!==after)throw Error('Damaged package '+name)
 if(restore){
  if(!Object.hasOwn(prior.hashes,name))continue
  const orig=prior.hashes[name]
  if(current===orig)continue
  const source=path.join(backup,name)
  if(current!==after||!before.includes(orig)||digest(source)!==orig)errors.push('Review '+name)
  else jobs.push({name,source,expected:orig,current})
 }else if(current!==after){
  if(cmd==='verify'||!before.includes(current))errors.push(name+' found '+current+' expected '+[...before,after].join(' or '))
  else jobs.push({name,source:payload,expected:after,current})
 }
}
if(errors.length)throw Error('Stopped before writes. Compare current code and preserve changes.\n'+errors.join('\n'))
if(cmd==='verify'){
 const sw=fs.readFileSync('public/sw.js','utf8')
 const files=JSON.parse(sw.match(/const files = (.*);/)[1])
 const hash=createHash('sha256')
 const names=fs.readdirSync('public').filter(n=>!['firebase-applet-config.json','sw.js'].includes(n)&&fs.statSync('public/'+n).isFile()).sort()
 if(JSON.stringify(names)!==JSON.stringify(files))throw Error('Precache does not match build')
 for(const f of names)hash.update(f).update(fs.readFileSync('public/'+f))
 const rev=hash.digest('hex').slice(0,12)
 if(!sw.includes('-'+rev+"'"))throw Error('Stale cache')
 console.log('Verified cache revision',rev)
}
if(cmd==='apply'&&jobs.length){
 const snap=fs.mkdtempSync(path.join(os.tmpdir(),'amit-'+phase+'-backup-'))
 fs.mkdirSync(path.join(snap,'public'))
 const hashes={}
 for(const {name,current} of jobs){
  hashes[name]=current
  if(current!==null)fs.copyFileSync(name,path.join(snap,name))
 }
 fs.writeFileSync(path.join(snap,'snapshot.json'),JSON.stringify({root:process.cwd(),phase,hashes},null,2))
 console.log('Private local snapshot. Keep outside the web root and repository:',snap)
}
if(cmd==='apply'||restore)for(const {name,source,current,expected} of jobs){
 if(digest(name)!==current)throw Error('Concurrent change '+name)
 if(expected===null)fs.unlinkSync(name)
 else fs.copyFileSync(source,name)
 if(digest(name)!==expected)throw Error('Write failed '+name)
 console.log(restore?'Restored':'Updated',name)
}
console.log(cmd,'passed.',jobs.length,'files in plan.')
