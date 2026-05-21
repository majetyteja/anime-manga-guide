// Minimal health check server — runs on port 3001
// In production (Docker/nginx), nginx handles /health directly
import http from 'http'

const server = http.createServer((req, res) => {
  if (req.url === '/health') {
    res.writeHead(200, { 'Content-Type': 'application/json' })
    res.end(JSON.stringify({ status: 'healthy', uptime: process.uptime(), timestamp: new Date().toISOString() }))
  } else {
    res.writeHead(404)
    res.end()
  }
})

server.listen(3001, () => console.log('Health server on :3001'))
