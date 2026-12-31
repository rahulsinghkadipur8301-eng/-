import {pool} from './data.mjs'
import {initializeApp} from 'firebase-admin/app'
import {getAuth} from 'firebase-admin/auth'
const web=JSON.parse(process.env.FIREBASE_WEB_CONFIG||'null')
if(!web?.projectId||!web.apiKey||!web.appId||!web.authDomain)throw Error('Missing Firebase web configuration')
if(!process.env.PGHOST&&!process.env.DATABASE_URL)throw Error('Missing database binding')
try{
 const r=await pool.query(`select to_regclass('devotees') is not null and to_regclass('days') is not null and to_regclass('shards') is not null and to_regclass('streams') is not null and to_regprocedure('contribute(text,uuid,date,bigint)') is not null as ready`)
 if(!r.rows[0].ready)throw Error('Incomplete schema')
 console.log('Database connection and table/function presence PASS')
 const a=initializeApp({projectId:web.projectId})
 if(process.env.TEST_FIREBASE_ID_TOKEN){
 const decoded=await getAuth(a).verifyIdToken(process.env.TEST_FIREBASE_ID_TOKEN)
 if(!decoded.phone_number||decoded.firebase.sign_in_provider!=='phone')throw Error('Test phone authentication required')
 console.log('Phone token verified')
 }else console.log('Firebase web config present. SMS and signed phone identity test NOT performed.')
}finally{await pool.end()}
