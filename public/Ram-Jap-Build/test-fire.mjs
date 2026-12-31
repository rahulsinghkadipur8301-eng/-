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
 await setDoc(ref,{memberId:key,name:'Sample',phone:g?'':'+91'+key,isGuest:g,totalJap:0,eventJap:0,practiceJap:0,completedMalas:0,createdAt:now,updatedAt:now})
 assert.equal((await getDoc(ref)).data().name,'Sample')
 const other=doc(g?user:guest,'japMembers',key)
 await assert.rejects(getDoc(other),e=>e.code==='permission-denied')
 await assert.rejects(updateDoc(other,{name:'Sample2',updatedAt:now}),e=>e.code==='permission-denied')
 const batch=writeBatch(f), day='2026-12-30'
 batch.update(ref,{totalJap:2,practiceJap:2,updatedAt:now})
 batch.set(doc(ref,'days',day),{day,memberId:key,phase:'practice',count:2,updatedAt:now})
 const counter=doc(f,'counters','global')
 const prior=(await getDoc(counter)).data()?.practiceTotal||0
 batch.set(counter,{eventTotal:0,practiceTotal:prior+2,updatedAt:now})
 await batch.commit()
 assert.equal((await getDoc(counter)).data().practiceTotal,prior+2)
 console.log(g?'guest':'phone','saved; cross-account read/write denied; practice sync passed')
}
await Promise.all([terminate(guest),terminate(user)])
