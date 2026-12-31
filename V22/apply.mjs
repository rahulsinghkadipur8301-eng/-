import fs from 'node:fs'
import {createHash} from 'node:crypto'
const base=new URL('./public/',import.meta.url)
const digest=p=>createHash('sha256').update(fs.readFileSync(p)).digest('hex')
const files={
  "admin.html": [
    "5b2bb6a58627bbf63ed756b4e1dafc57e67edc5e4bed772a2c50136820745cfa",
    "5b2bb6a58627bbf63ed756b4e1dafc57e67edc5e4bed772a2c50136820745cfa",
    "e42457e74196d90d3f70faf20fb16080abfce42ad0f55de2c612b4de2d0732d3"
  ],
  "admin.js": [
    "9d8957411d10638b67bba03bb33d59e72d9642e6cde6c88cb448a0a13cff236e",
    "9d8957411d10638b67bba03bb33d59e72d9642e6cde6c88cb448a0a13cff236e",
    "22e9d4a4b7798fdabe046bf00b8440572da8aaa3b1b46f1c3b7b628c7466b2fc"
  ],
  "card22.webp": [
    null,
    null,
    "4fcecccbc93b0e7330e6350304328a03dc5a0ee76320477cb7a338a7f1176ea4"
  ],
  "challenge.js": [
    "b460513f4f26da3936c6fc50ce070d6f9373881e2e4113e5a9e3da503e131ee0",
    "b460513f4f26da3936c6fc50ce070d6f9373881e2e4113e5a9e3da503e131ee0",
    "e7416c074362af0bfcb025cf3ed0236d5fdd22787a70e057c2319dc9e65e352e"
  ],
  "client.js": [
    "07028088f00d83a38febb2b982d917320a2cef39972e7dfc0d194792ee511407",
    "07028088f00d83a38febb2b982d917320a2cef39972e7dfc0d194792ee511407",
    "58d5fde476fc44dd0389488471e35038a4e7a812f91142a90849f3a6b5729db9"
  ],
  "darshan.css": [
    "93340378c84835b5d174bb8ab257435128e275fe527a97d9c25f283892573bfd",
    "7fdc4c51e4442d43a86128ce474edb2ff78c8622c916894d94475bebfb126d84",
    "d6a2ccf195538ac307e3d544c517704334d0e4a8f1c478b22079872fb4482fe4"
  ],
  "gallery.js": [
    "76815ab8652e94a09545eb0ea94e5fa50191c788f1d526942a5c7322bb356f25",
    "76815ab8652e94a09545eb0ea94e5fa50191c788f1d526942a5c7322bb356f25",
    "54c8dec951d56d2051acff8530ed9c3b538b24d006075af5095ea07c99064b49"
  ],
  "home.js": [
    "d8830a69d62eeb61acdb9e5fe6bce828df3d1b6abad7b66dcda9610eea751ce0",
    "d8830a69d62eeb61acdb9e5fe6bce828df3d1b6abad7b66dcda9610eea751ce0",
    "f58d14a3b91b429e939b5e8be53262836f6068f1968631462eef2c6dafd5d9e0"
  ],
  "index.html": [
    "8e3dedccc8285e9f4b9239223dcf6bc53b329b10758df8d27421b61ae86fe6a7",
    "518385f902bf06b51d8f0d3f39e1e31461fb3eff56ea2c8642a4cac3098d89c9",
    "518385f902bf06b51d8f0d3f39e1e31461fb3eff56ea2c8642a4cac3098d89c9"
  ],
  "invitation.html": [
    "f64ea7b96f1891dc6689c96bf1049ab05c5a687f4a00567839759034ee12e356",
    "f64ea7b96f1891dc6689c96bf1049ab05c5a687f4a00567839759034ee12e356",
    "1b79f2c20bcfabbed82fb944014aa9eabcb8b26b9641d5789794aaf0531e5e8b"
  ],
  "invite.html": [
    "aeaf70e704fb50e74474563a8796d142dd85fdc98942f4b4a30ea40f44d0e78c",
    "aeaf70e704fb50e74474563a8796d142dd85fdc98942f4b4a30ea40f44d0e78c",
    "356fa61c368ac759deaf903d8549bd6b2d13ed4e816d1b4c984db6eae4a3b765"
  ],
  "invite.js": [
    "72d58430ace824a73b60c52f93361b3478a7aefd2a38f43637be0fd32001eff8",
    "72d58430ace824a73b60c52f93361b3478a7aefd2a38f43637be0fd32001eff8",
    "9091cc9684aae37aad4c7fcd21d9bba9caa5e3c48a2c01fcf0fde791ec0ba81a"
  ],
  "jap.html": [
    "18c8f9ab7f61de0014d80f5642d5fa22698c27a0cfdd78fec215415a5cd5419c",
    "18c8f9ab7f61de0014d80f5642d5fa22698c27a0cfdd78fec215415a5cd5419c",
    "369841ad0227f8f732431b83efbfd049b4d528ee1a4a569afdaa37d8f649a0e3"
  ],
  "live.js": [
    "d38a53e4e05ac43a9aa90815bb898bcecac8f35acc68e060d6562ba444d41491",
    "d38a53e4e05ac43a9aa90815bb898bcecac8f35acc68e060d6562ba444d41491",
    "7845665190a22e2a3c1ad89324fa6fbe6e89ec5ea476a32c967cd972d5c78bd1"
  ],
  "platform.js": [
    "fbd450a2591831535def4354c306940a57ed695336e40cb66e3c489cf68013fb",
    "fbd450a2591831535def4354c306940a57ed695336e40cb66e3c489cf68013fb",
    "041a722ab0d3be3d397408d4ea1fec06df76d59ddf9e7cc4d46344b11e3f214d"
  ],
  "pledge.js": [
    "ef5f9d60f75c08aa518ce9f199b025d98a5a3bd87436662728297f7da6b10f11",
    "ef5f9d60f75c08aa518ce9f199b025d98a5a3bd87436662728297f7da6b10f11",
    "4811ac2a42f39531179fe1cc29a5b7b30bc0f27d2a5883416c47390648f15288"
  ],
  "ramkatha.html": [
    "99fd8efc3f7184120ec29407194d5dbbc17ca0cdaa0df7ce1ff83b26b99e627d",
    "99fd8efc3f7184120ec29407194d5dbbc17ca0cdaa0df7ce1ff83b26b99e627d",
    "5f1db00ce2a6beab5a1b9fc2dad8313000b3a2e9b8acafdd81dc82e2ccf159fa"
  ],
  "ramkatha.js": [
    "b110ffedf6b773893a15fe126c2ddb7dbb98377fa9d5ad13382568e6027f2909",
    "b110ffedf6b773893a15fe126c2ddb7dbb98377fa9d5ad13382568e6027f2909",
    "75845b3737afdce94929f58bb812a84373f328375a222511ad3ecc535158afcf"
  ],
  "seva.html": [
    "2068dc17dba19868b8c80b7c039717f977d4b2f7c5927dc7b2518e4dfd412bf7",
    "2068dc17dba19868b8c80b7c039717f977d4b2f7c5927dc7b2518e4dfd412bf7",
    "dee4d4df1b858f76bfb8d2f4a9fee5742bcd449f44bd303a01b3eb9ae68b41cd"
  ]
}
const mode=process.argv[2]||'check'
if(!['check','apply','verify'].includes(mode))throw Error('Use check, apply or verify')
if(!fs.existsSync('package-assets.cjs') || !fs.existsSync('vercel.json') || fs.lstatSync('public').isSymbolicLink())throw Error('Run from the current V20 or V21 project root.')
if(digest('public/portrait.webp')!=='660b115a3d01826e589d3ef2ff3c57b3d32bb045e16d1aa014b2118c082fa7f9')throw Error('Portrait differs from the supplied original. Review before applying.')
if(digest('public/Kit/screens/01-jap.png')!=='3e2a95367df0de5065c97709ac4b6989adaa2b2983ccddbd6d89ac2075666076')throw Error('Reference art differs. Check Kit before applying.')
const jobs=[]
for(const [file,[old,previous,updated]] of Object.entries(files)){
 const target='public/'+file,source=new URL(file,base)
 if(fs.lstatSync(target,{throwIfNoEntry:false})?.isSymbolicLink()||digest(source)!==updated)throw Error('Review patch source and destination '+file)
 const current=fs.existsSync(target)?digest(target):null
 if(current===updated)continue
 if(mode==='verify'||(current!==old && current!==previous))throw Error('Unexpected file version. Merge manually: '+target)
 jobs.push({source,target})
}
const home=fs.readFileSync('public/home.js','utf8')
if(!home.includes('mobileRowDefs')||!home.includes('m-belt')) throw Error('Missing original wall animation logic in home.js.')
for(const n of [2,13,3,16,8,19,18,10,20,12,7,14,6,15,9,11,17,4]) if(!fs.existsSync('public/scene-'+n+'.webp'))throw Error('Missing photo '+n)
if(mode==='apply'){
 for(const job of jobs)fs.copyFileSync(job.source,job.target)
 console.log('Updated '+jobs.length+' files. Run npm run build and then verify.')
}else if(mode==='verify'){
 const sw=fs.readFileSync('public/sw.js','utf8')
 const cached=JSON.parse(sw.match(/const files = (.*);/)[1])
 for(const file of [...Object.keys(files),'portrait.webp','ui-01-jap.png'])if(!cached.includes(file))throw Error('Missing cache entry '+file)
 const hash=createHash('sha256')
 for(const f of cached){if(f.includes('/')||f.includes('..'))throw Error('Unexpected cache path');hash.update(f).update(fs.readFileSync('public/'+f))}
 const key=hash.digest('hex').slice(0,12)
 if(!sw.includes(key))throw Error('Rebuild needed. The cache revision is stale.')
 console.log('Verified V22 UI files, existing original portrait and cache revision '+key+'. Test rendered movement separately.')
}else console.log('Preflight passed. Files to update: '+jobs.length)
