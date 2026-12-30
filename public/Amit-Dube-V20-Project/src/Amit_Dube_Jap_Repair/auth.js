import {initializeApp} from 'firebase/app'
import {getAuth,signInAnonymously,RecaptchaVerifier,signInWithPhoneNumber,onAuthStateChanged,signOut} from 'firebase/auth'
export function login(config,cb,language){
 const auth=getAuth(initializeApp(config));auth.languageCode=language
 let captcha,result
 onAuthStateChanged(auth,cb)
 return {guest:()=>signInAnonymously(auth),send:async phone=>{
 captcha?.clear();captcha=new RecaptchaVerifier(auth,'captcha',{size:'normal'})
 result=await signInWithPhoneNumber(auth,phone,captcha)
 },confirm:async code=>result.confirm(code),leave:()=>signOut(auth),clear:()=>captcha?.clear()}
}
