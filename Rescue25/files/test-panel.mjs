import test from 'node:test'
import assert from 'node:assert/strict'
import {access,mask} from './panel.mjs'
import {serve} from './server.mjs'
const now=Date.now()
const f={sign_in_provider:'google.com',sign_in_second_factor:'totp',second_factor_identifier:'approved1'}
const u={uid:'owner1',auth_time:Math.floor(now/1000),email_verified:true,firebase:f}
const entry={enabled:true,factor:'approved1'}
test('active owner, verified Google and pinned TOTP required',()=>{
 assert.equal(access(u,entry,now),'ok')
 for(const user of [null,{}, {...u,auth_time:0},{...u,email_verified:false},{...u,firebase:{...f,sign_in_provider:'anonymous'}},{...u,firebase:{...f,sign_in_provider:'phone'}},{...u,firebase:{...f,sign_in_second_factor:'phone'}},{...u,firebase:{...f,second_factor_identifier:'other'}},{...u,firebase:{sign_in_provider:'google.com'},admin:true}])assert.equal(access(user,entry,now),'deny')
 for(const e of [undefined,{}, {enabled:false}, {enabled:true,factor:'another'}])assert.equal(access(u,e,now),'deny')
})
test('enrollment is temporary and cannot read private data',()=>{
 const first={...u,firebase:{sign_in_provider:'google.com'}}
 const invite={enabled:false,until:now+1000}
 assert.equal(access(first,invite,now),'enroll')
 assert.equal(access(first,invite,now+1001),'deny')
 assert.equal(access(u,invite,now),'deny')
})
test('only last four digits survive',()=>{
 assert.equal(mask('+919876543210'),'••••••3210')
 assert.equal(mask('bad 9876543210'),'—')
})
test('admin routes reject missing tokens even without SQL, flag defaults to locked',async()=>{
 const svc=serve()
 await new Promise(resolve=>svc.listen(0,'127.0.0.1',resolve))
 try{
 for(const [flag,status] of [['0',503],['1',401]]){
 process.env.ADMIN_PANEL_ENABLED=flag
 for(const name of ['session','overview','members','status','registrations','sql-registrations','post','audit','history','announcements','event-config','certificates','registrations/status']){
 const res=await fetch('http://127.0.0.1:'+svc.address().port+'/api/admin/'+name)
 assert.equal(res.status,status);assert.match(res.headers.get('cache-control'),/no-store/)
 }
 }
 }finally{await new Promise(r=>svc.close(r))}
})
