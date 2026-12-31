import 'dotenv/config'
import { serve } from './server.mjs'

const port = Number(process.env.PORT || 3000)
const server = serve()
server.listen(port, '0.0.0.0', () => {
  console.log(`Jai Om server listening on http://0.0.0.0:${port}`)
})
