// Run only in an owner-controlled terminal with Firebase Admin credentials.
import {resources} from './panel.mjs'
import config from './web-config.cjs'
const [action,uid,factor]=process.argv.slice(2)
if(!['inspect','invite','enable','disable'].includes(action)||!uid||!/^[\w-]{1,128}$/.test(uid))throw Error('Use inspect|invite|enable|disable UID [factorUid]')
const {auth,db}=resources(config())
const ref=db.collection('panelAccess').doc(uid)
try{
 if(action==='disable'){
  await ref.delete()
  await auth.revokeRefreshTokens(uid)
  console.log('Disabled')
 }else{
  const u=await auth.getUser(uid)
  if(!u.emailVerified||u.disabled||!u.providerData.some(p=>p.providerId==='google.com'))throw Error('Requires an active verified Google identity')
  const factors=u.multiFactor?.enrolledFactors?.filter(x=>x.factorId==='totp')||[]
  if(action==='inspect')console.log(u.email,factors.map(x=>({factorUid:x.uid,added:x.enrollmentTime})))
  if(action==='invite'){
   if(factors.length)throw Error('Already enrolled. Inspect the account and confirm factor ID.')
   await ref.create({enabled:false,until:Date.now()+600000})
   console.log('Enrollment permitted for ten minutes. No data access.')
  }
  if(action==='enable'){
   if(!factors.some(x=>x.uid===factor))throw Error('Supply the verified TOTP factor UID')
   await auth.revokeRefreshTokens(uid)
   await ref.set({enabled:true,factor})
   console.log('Enabled. Sign in again with Google and the approved factor.')
  }
 }
}finally{await db.terminate()}
