import { handleApiRequest } from '../server.mjs'

export default async function handler(req, res) {
  try {
    const reqUrl = new URL(req.url || '/api/jap', 'https://localhost')
    const op = reqUrl.searchParams.get('op')
    const mapped = new URL(req.url || '/api/jap', 'https://localhost')
    if (op === 'config') mapped.pathname = '/api/config'
    else if (op === 'total') mapped.pathname = '/api/total'
    else if (op === 'me') mapped.pathname = '/api/me'
    else if (op === 'register') mapped.pathname = '/api/register'
    else if (op === 'count') mapped.pathname = '/api/count'
    else if (op === 'ready') mapped.pathname = '/api/ready'
    else mapped.pathname = '/api/jap'
    req.url = mapped.pathname + mapped.search
    return await handleApiRequest(req, res)
  } catch {
    res.writeHead(503, {
      'Content-Type': 'application/json;charset=utf-8',
      'Cache-Control': 'private,no-store',
    })
    res.end(JSON.stringify({ error: 'Service unavailable' }))
  }
}
