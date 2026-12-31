import {initializeApp} from 'firebase/app'
import {initializeAuth,GoogleAuthProvider,signInWithPopup,signInWithRedirect,getRedirectResult,inMemoryPersistence,browserPopupRedirectResolver,signOut,getMultiFactorResolver,multiFactor,TotpMultiFactorGenerator as T} from 'firebase/auth'
let auth,provider,resolver,secret
function challenge(e){
 if(e.code!=='auth/multi-factor-auth-required')throw e
 resolver=getMultiFactorResolver(auth,e)
 if(!resolver.hints.some(h=>h.factorId===T.FACTOR_ID))throw Error('factor')
 return 'challenge'
}
export async function init(){
 const r=await fetch('/api/config',{cache:'no-store'})
 if(!r.ok)throw Error('setup')
 const cfg=await r.json()
 if(!cfg?.projectId||!cfg.apiKey||!cfg.authDomain)throw Error('setup')
 auth=initializeAuth(initializeApp(cfg,'organiser'),{persistence:inMemoryPersistence,popupRedirectResolver:browserPopupRedirectResolver})
 provider=new GoogleAuthProvider()
 provider.setCustomParameters({prompt:'select_account'})
 try{return (await getRedirectResult(auth))?'signed':'ready'}catch(e){return challenge(e)}
}
export async function login(){
 try{await signInWithPopup(auth,provider);return 'signed'}catch(e){
  if(e.code==='auth/popup-blocked')return signInWithRedirect(auth,provider)
  return challenge(e)
 }
}
export function token(){return auth.currentUser.getIdToken()}
export async function enroll(){
 const user=auth.currentUser
 if(!user?.emailVerified||multiFactor(user).enrolledFactors.length)throw Error('factor')
 secret=await T.generateSecret(await multiFactor(user).getSession())
 return secret.generateQrCodeUrl(user.email,'Amit Dube Admin')
}
export function hints(){return resolver.hints.filter(h=>h.factorId===T.FACTOR_ID).map(h=>h.displayName||'Authenticator')}
export async function confirm(code,index){
 if(secret){
  await multiFactor(auth.currentUser).enroll(T.assertionForEnrollment(secret,code),'Amit Dube Admin')
  return 'registered'
 }
 const factor=resolver.hints.filter(h=>h.factorId===T.FACTOR_ID)[index]
 await resolver.resolveSignIn(T.assertionForSignIn(factor.uid,code))
 return 'signed'
}
export async function logout(){secret=null;resolver=null;if(auth)await signOut(auth)}
