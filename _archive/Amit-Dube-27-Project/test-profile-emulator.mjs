import { initializeApp,deleteApp } from 'firebase-admin/app'
import { getFirestore } from 'firebase-admin/firestore'
import { profileTxn } from './profile.mjs'
import {randomUUID} from 'node:crypto'
import assert from 'node:assert/strict'
if(process.env.FIRESTORE_EMULATOR_HOST!=='127.0.0.1:8712') throw Error('Local emulator only')
const app=initializeApp({projectId:'demo-jap'},'isolated')
const db=getFirestore(app)
try {
 const uid=randomUUID(),device=randomUUID(),day=new Date(Date.now()+19800000).toISOString().slice(0,10)
 const user={uid,phone_number:'+919'+String(Date.now()).slice(-9),firebase:{sign_in_provider:'phone'},auth_time:Math.floor(Date.now()/1000)}
 const run=(op,extra={})=>profileTxn(db,user,{op,device,...extra})
 assert.deepEqual(await run('restore'),{needsName:true})
 const pair=await Promise.all([run('join',{name:'Test Person'}),run('join',{name:'Test Person'})])
 assert.equal(pair[0].rankId,pair[1].rankId)
 assert.equal((await run('join',{name:'Different'})).name,'Test Person')
 await Promise.all([run('count',{day,upto:4}),run('count',{day,upto:4})])
 assert.equal((await run('restore',{device:randomUUID()})).totalJap,4)
 const ref=db.doc('japProfiles/'+uid)
 const before=await ref.get()
 await run('restore')
 console.log('Unchanged restore rewrote profile:',!(await ref.get()).updateTime.isEqual(before.updateTime))
 console.log('Firestore emulator concurrent join, replay and cross-device restore PASS')
} finally {await db.terminate();await deleteApp(app)}
