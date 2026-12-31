import webConfig from '../web-config.cjs'
export default async function handler(req,res) {
 try {
  const u=new URL(req.url,'https://localhost')
  const op=u.pathname==='/api/jap'?u.searchParams.get('op'):u.pathname.split('/').pop()
  const reply=(status,data)=>{res.writeHead(status,{'Content-Type':'application/json','Cache-Control':'private, no-store'});res.end(JSON.stringify(data))}
  if(req.method==='GET' && op==='config')return reply(200,{...webConfig(),canonicalOrigin:'https://amit-dube.vercel.app'})
  if(req.method==='GET' && ['ready','total'].includes(op)){
   const c=webConfig()
   const url='https://firestore.googleapis.com/v1/projects/'+c.projectId+'/databases/'+c.firestoreDatabaseId+'/documents/counters/global'
   const r=await fetch(url,{signal:AbortSignal.timeout(4500)})
   if(!r.ok)return reply(503,{error:'counter_unavailable',upstream:r.status})
   const {fields}=await r.json()
   const event=Number(fields?.eventTotal?.integerValue), practice=Number(fields?.practiceTotal?.integerValue)
   if(![event,practice].every(n=>Number.isSafeInteger(n)&&n>=0))return reply(503,{error:'invalid_counter'})
   return reply(200,op==='ready'?{ok:true,firestoreRead:true}:{event,practice,now:Date.now()})
  }
  const {handleApiRequest}=await import('../server.mjs')
  return await handleApiRequest(req,res)
 }catch(e){
  console.error('API unavailable',e.code||e.name)
  if(!res.headersSent)res.writeHead(503,{'Content-Type':'application/json','Cache-Control':'no-store'})
  res.end('{"error":"service_unavailable"}')
 }
}
