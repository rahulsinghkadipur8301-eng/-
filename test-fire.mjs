import {initializeApp} from 'firebase/app'
import {getFirestore,connectFirestoreEmulator,doc,getDoc,setDoc,serverTimestamp,writeBatch,terminate,updateDoc} from 'firebase/firestore'
import assert from 'node:assert/strict'
import {randomUUID} from 'node:crypto'
import {setLogLevel} from 'firebase/firestore'
setLogLevel('silent')
const tag=randomUUID().replaceAll('-','')
function db(uid,phone){
 const f=getFirestore(initializeApp({projectId:'demo-jap'},uid))
 connectFirestoreEmulator(f,'127.0.0.1',8712,{mockUserToken:{sub:uid,...phone?{phone_number:'+91'+phone}:{},firebase:{sign_in_provider:phone?'phone':'anonymous'}}});return f
}
const guest=db(tag),phone='9'+String(Date.now()).slice(-9),user=db('test'+tag,phone)
const now=serverTimestamp()
for (const [f,key,g] of [[guest,'guest_'+tag,true],[user,phone,false]]){
 const ref=doc(f,'japMembers',key)
 const denied = e=>e.code==='permission-denied'
 for(const path of [ref.path,'japProfiles/'+tag,'japPhones/'+phone,'japTransfers/'+tag,'japProfiles/'+tag+'/devices/'+tag]) {
   await assert.rejects(getDoc(doc(f,path)),denied)
   await assert.rejects(setDoc(doc(f,path),{name:'Sample'}),denied)
 }
 const counter=doc(f,'counters/global')
 await getDoc(counter)
 await assert.rejects(setDoc(counter,{eventTotal:1,practiceTotal:1,updatedAt:now}),denied)
 console.log(g?'guest':'phone','private client reads/writes denied; public counter read only PASS')
}
await Promise.all([terminate(guest),terminate(user)])
