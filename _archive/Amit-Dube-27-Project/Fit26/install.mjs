import fs from 'node:fs'
import path from 'node:path'
import os from 'node:os'
import {fileURLToPath} from 'node:url'
import {createHash} from 'node:crypto'
const folder=path.dirname(fileURLToPath(import.meta.url)), action=process.argv[2]
const fail=s=>{throw Error(s)}
if(path.dirname(folder)!==process.cwd()||!fs.existsSync('package.json')||!fs.lstatSync('public').isDirectory()||fs.existsSync('public/Fit26'))fail('Run in project root with Fit26 beside package.json, never inside public')
if(!['check','apply','verify','rollback'].includes(action)) fail('Use check, apply, verify or rollback')
const hash=s=>createHash('sha256').update(s).digest('hex')
function read(f){
 const stat=fs.lstatSync(f,{throwIfNoEntry:false})
 if(!stat)return null
 if(!stat.isFile())fail('Expected regular file '+f)
 const raw=fs.readFileSync(f),s=raw.toString('utf8')
 if(!raw.equals(Buffer.from(s)))fail('Not UTF8 '+f)
 return s
}
const pages={index:['mShell','mDock'],jap:['aarti24.css','history','pledge','share','ring','tap'],invite:['inv24','invCanvas','invGenBtn'],ramkatha:['rkDirectInviteBtn','rkSkProgress'],gallery:['gRows','gLightbox']}
const tag='<link rel="stylesheet" href="fit26.css"><script defer src="fit26.js"></script>'
const targets={},errors=[]
const assets=JSON.parse(read(path.join(folder,'checksums.json')))
for(const f of ['fit26.css','fit26.js']){
 const data=read(path.join(folder,f))
 if(!data||hash(data)!==assets[f])fail('Package damaged '+f)
 const old=read('public/'+f)
 if(old!==null&&old!==data)errors.push('Conflicting public/'+f)
 targets[f]=data
}
for(const [page,markers] of Object.entries(pages)){
 const f=page+'.html',s=read('public/'+f)
 if(!s||markers.some(m=>!s.includes(m))||s.split('</head>').length!==2){errors.push('Different structure in public/'+f);continue}
 if(s.includes(tag)){
  if(s.split(tag).length!==2)errors.push('Duplicate loader '+f)
  targets[f]=s
 }else if(/fit26\.(js|css)/i.test(s))errors.push('Partial installation '+f)
 else targets[f]=s.replace('</head>',tag+'</head>')
}
if(errors.length) fail(errors.join('\n')+'\nNo writes. Review these paths without replacing newer code.')
const files=Object.keys(targets)
let plan=files.filter(f=>read('public/'+f)!==targets[f])
if(action==='rollback'){
 const dir=path.resolve(process.argv[3]||'')
 const log=JSON.parse(read(path.join(dir,'changes.json')))
 if(log.root!==process.cwd())fail('Wrong project')
 plan=Object.keys(log.files)
 for(const f of plan){
  if(!files.includes(f))fail('Bad snapshot')
  const prior=read(path.join(dir,f)),current=read('public/'+f)
  if(!current||hash(current)!==log.files[f].after||(prior===null?null:hash(prior))!==log.files[f].before)fail('Edited file or wrong snapshot '+f)
  targets[f]=prior
 }
}
if(action==='verify'){
 if(plan.length)fail('Missing changes '+plan)
 const sw=read('public/sw.js')
 if(!sw||!['fit26.js','fit26.css'].every(f=>sw.includes(f)))fail('Build must precache both assets. Review existing cache generator.')
 console.log('Generated cache:',sw.match(/amit-dube-[\w-]+/)?.[0]||'inspect generated version')
}
if(action==='apply'&&plan.length){
 const dir=fs.mkdtempSync(path.join(os.tmpdir(),'amit-fit26-'))
 const log={root:process.cwd(),files:{}}
 for(const f of plan){
  const prev=read('public/'+f)
  if(prev!==null)fs.writeFileSync(path.join(dir,f),prev)
  log.files[f]={before:prev===null?null:hash(prev),after:hash(targets[f])}
 }
 fs.writeFileSync(path.join(dir,'changes.json'),JSON.stringify(log))
 console.log('Private rollback folder',dir)
}
if(action==='apply'||action==='rollback')for(const f of plan){
 const p='public/'+f
 if(targets[f]===null)fs.unlinkSync(p)
 else fs.writeFileSync(p,targets[f])
 if(read(p)!==targets[f])fail('Write failed '+p)
}
console.log(action,'passed',plan.length,plan.join(' '))
