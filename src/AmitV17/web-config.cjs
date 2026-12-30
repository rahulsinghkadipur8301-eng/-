const fs=require('node:fs')
module.exports=function webConfig(){
 const base=JSON.parse(fs.readFileSync(__dirname+'/firebase-applet-config.json','utf8'))
 const source={...base,...JSON.parse(process.env.FIREBASE_WEB_CONFIG||'{}')}
 const out={}
 for(const key of ['apiKey','projectId','appId','authDomain','firestoreDatabaseId','messagingSenderId','storageBucket']){
  if(typeof source[key]==='string'&&source[key].trim())out[key]=source[key].trim()
 }
 if(!out.apiKey||!out.authDomain||!out.appId||out.projectId!=='gen-lang-client-0902016057'||out.firestoreDatabaseId!=='ai-studio-b0448c73-0ffa-421e-baaf-f24d3b06a5c9')throw Error('Missing or mismatched Firebase web configuration')
 return out
}
