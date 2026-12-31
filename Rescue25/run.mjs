import fs from 'node:fs'
import {spawnSync} from 'node:child_process'
import {fileURLToPath} from 'node:url'
import path from 'node:path'
const mode=process.argv[2]||'all'
if(!['all','ui','admin'].includes(mode)||path.dirname(path.dirname(fileURLToPath(import.meta.url)))!==process.cwd()||!fs.existsSync('package.json'))throw Error('Extract Rescue25 beside package.json and run from that root')
if(process.env.ADMIN_PANEL_ENABLED==='1'||fs.existsSync('public/Rescue25'))throw Error('Use isolated staging with admin disabled and no public patch copy')
function run(...args){
 console.log('\n>',...args)
 const r=spawnSync(args[0]==='node'?process.execPath:args[0],args.slice(1),{stdio:'inherit'})
 if(r.error)throw r.error
 if(r.status!==0)process.exit(r.status||1)
}
const step=(cmd,phase)=>run('node','Rescue25/install.mjs',cmd,phase)
if(!fs.existsSync('node_modules'))run('npm','ci')
if(mode==='admin')step('verify','ui')
for(const stage of mode==='all'?['ui','admin']:[mode]){
 step('check',stage)
 step('apply',stage)
 run('npm','run','build')
 step('verify','ui')
 if(stage==='admin')step('verify','admin')
 run('npm','run','lint')
 run('npm','test')
 run('node','test-api.mjs')
 if(stage==='admin')run('node','--test','test-panel.mjs','test-panel-data.mjs')
 console.log('STAGE PASSED',stage)
}
