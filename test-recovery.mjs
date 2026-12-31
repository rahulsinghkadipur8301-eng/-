import test from 'node:test'
import assert from 'node:assert/strict'
import {profileRoute} from './profile.mjs'
import {serve} from './server.mjs'
import {readFileSync} from 'node:fs'
import {normalizePhone10, mapAuthError} from './auth.js'
test('Indian phone normalization, rejection, expiry language', ()=>{
  assert.equal(normalizePhone10('+91 98765-43210'),'9876543210')
  assert.equal(normalizePhone10('123'), '')
  assert.match(mapAuthError({code:'auth/session-expired'},'en'),/expired/i)
})
test('verified endpoint requires bearer and revocation check; provider outages are not logouts',async()=>{
 for(const [code,expected] of [['auth/id-token-expired',401],['auth/id-token-revoked',401],['auth/user-disabled',401],['app/invalid-credential',503]]){
  let checked=false
  const response=await profileRoute({headers:{authorization:'Bearer invalid'},method:'POST'},(status,body)=>({status,body}),{},{
   async verifyIdToken(token,revoked){checked=revoked;throw Object.assign(Error('private'),{code})}
  })
  assert.equal(checked,true)
  assert.equal(response.status,expected)
  assert.ok(!JSON.stringify(response.body).includes('private'))
 }
})
test('HTTP profile rejects unauthorized or malformed requests without caching',async()=>{
 const server=serve()
 await new Promise(r=>server.listen(0,'127.0.0.1',r))
 try{
  for(const [type,status] of [['text/plain',415],['application/json',401]]){
   const res=await fetch('http://127.0.0.1:'+server.address().port+'/api/profile',{method:'POST',headers:{'Content-Type':type},body:'{}'})
   assert.equal(res.status,status)
   assert.match(res.headers.get('cache-control'),/no-store/)
  }
 }finally{server.close()}
})
test('Docker copies server modules and production login has no emulator hooks',()=>{
 const docker=readFileSync('Dockerfile','utf8')
 for(const name of ['profile.mjs','panel.mjs'])assert.ok(docker.includes(name))
 for(const file of ['auth.js','public/client.js','public/platform.js']){
  const source=readFileSync(file,'utf8')
  assert.doesNotMatch(source,/connectAuthEmulator|appVerificationDisabledForTesting|setItem\(['"]jaiMemberPhone/)
 }
})
