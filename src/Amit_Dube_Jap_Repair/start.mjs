import {createServer} from 'node:http'
import {readFileSync,readdirSync} from 'node:fs'
import jap from './api/jap.mjs'
const files=new Set(readdirSync('public'))
createServer((req,res)=>{
 const p=new URL(req.url,'http://localhost').pathname.slice(1)||'index.html'
 if(p==='api/jap')return jap(req,res)
 if(!files.has(p)){res.writeHead(404);return res.end()}
 res.setHeader('Content-Type',({html:'text/html;charset=utf-8',js:'text/javascript',css:'text/css',svg:'image/svg+xml',webp:'image/webp',webmanifest:'application/manifest+json',png:'image/png',woff2:'font/woff2'})[p.split('.').pop()]||'text/plain')
 res.end(readFileSync('public/'+p))
}).listen(process.env.PORT||8096,'127.0.0.1')
