/**
 * WebSocket Server for Real-time Features
 * Simulates Django WebSocket server for development
 */

const { createServer } = require('http')
const { parse } = require('url')
const next = require('next')
const { WebSocketServer } = require('ws')

const dev = process.env.NODE_ENV !== 'production'
const hostname = 'localhost'
const port = 3000
const wsPort = 8001

const app = next({ dev, hostname, port })
const handle = app.getRequestHandler()

app.prepare().then(() => {
  // Create HTTP server for Next.js
  const server = createServer(async (req, res) => {
    try {
      const parsedUrl = parse(req.url, true)
      await handle(req, res, parsedUrl)
    } catch (err) {
      console.error('Error occurred handling', req.url, err)
      res.statusCode = 500
      res.end('internal server error')
    }
  })

  // Create WebSocket server
  const wss = new WebSocketServer({ port: wsPort })

  console.log(`🚀 Next.js server starting on http://${hostname}:${port}`)
  console.log(`🔌 WebSocket server starting on ws://${hostname}:${wsPort}`)

  // WebSocket connection handler
  wss.on('connection', (ws, req) => {
    const channel = req.url?.replace('/', '') || 'default'
    console.log(`✅ WebSocket client connected to channel: ${channel}`)

    ws.channel = channel

    // Send welcome message
    ws.send(JSON.stringify({
      type: 'connection',
      message: 'Connected to WebSocket server',
      channel: channel,
      timestamp: new Date().toISOString()
    }))

    // Handle different channels
    if (channel === 'inventory') {
      startInventoryUpdates(ws)
    } else if (channel === 'pos') {
      startPOSUpdates(ws)
    } else if (channel === 'alerts') {
      startAlertUpdates(ws)
    }

    // Handle messages from client
    ws.on('message', (message) => {
      try {
        const data = JSON.parse(message)
        console.log(`📨 Received message on ${channel}:`, data)
        
        // Echo back for testing
        ws.send(JSON.stringify({
          type: 'echo',
          data: data,
          timestamp: new Date().toISOString()
        }))
      } catch (error) {
        console.error('Error parsing message:', error)
      }
    })

    // Handle disconnection
    ws.on('close', () => {
      console.log(`❌ WebSocket client disconnected from ${channel}`)
      if (ws.updateInterval) {
        clearInterval(ws.updateInterval)
      }
    })

    // Handle errors
    ws.on('error', (error) => {
      console.error(`⚠️  WebSocket error on ${channel}:`, error)
    })
  })

  // Start Next.js server
  server.listen(port, (err) => {
    if (err) throw err
    console.log(`✅ Next.js ready on http://${hostname}:${port}`)
    console.log(`✅ WebSocket ready on ws://${hostname}:${wsPort}`)
    console.log(`\n📡 Available WebSocket channels:`)
    console.log(`   - ws://${hostname}:${wsPort}/inventory`)
    console.log(`   - ws://${hostname}:${wsPort}/pos`)
    console.log(`   - ws://${hostname}:${wsPort}/alerts`)
  })
})

// Simulate inventory updates
function startInventoryUpdates(ws) {
  const products = [
    { id: 'P001', name: 'Paracetamol 500mg', current: 450 },
    { id: 'P002', name: 'Amoxicillin 250mg', current: 320 },
    { id: 'P003', name: 'Ibuprofen 400mg', current: 280 },
    { id: 'P004', name: 'Vitamin C 1000mg', current: 150 },
    { id: 'P005', name: 'Aspirin 100mg', current: 200 },
  ]

  ws.updateInterval = setInterval(() => {
    if (ws.readyState === 1) { // OPEN
      const product = products[Math.floor(Math.random() * products.length)]
      const change = Math.floor(Math.random() * 20) - 10
      const newLevel = Math.max(0, product.current + change)
      product.current = newLevel

      ws.send(JSON.stringify({
        product_id: product.id,
        product_name: product.name,
        stock_level: newLevel,
        change: change,
        timestamp: new Date().toISOString(),
        status: newLevel < 100 ? 'low' : 'normal'
      }))
    }
  }, 5000) // Update every 5 seconds
}

// Simulate POS transactions
function startPOSUpdates(ws) {
  const cashiers = ['John Doe', 'Jane Smith', 'Mike Johnson', 'Sarah Williams']
  
  ws.updateInterval = setInterval(() => {
    if (ws.readyState === 1) { // OPEN
      const amount = (Math.random() * 200 + 10).toFixed(2)
      const items = Math.floor(Math.random() * 10) + 1
      const cashier = cashiers[Math.floor(Math.random() * cashiers.length)]

      ws.send(JSON.stringify({
        sale_id: `SALE-${Date.now()}`,
        amount: parseFloat(amount),
        items_count: items,
        cashier: cashier,
        timestamp: new Date().toISOString()
      }))
    }
  }, 8000) // New transaction every 8 seconds
}

// Simulate system alerts
function startAlertUpdates(ws) {
  const alerts = [
    { severity: 'warning', message: 'Low stock alert: Paracetamol 500mg' },
    { severity: 'info', message: 'New prescription received' },
    { severity: 'warning', message: 'Product expiring soon: Amoxicillin 250mg' },
    { severity: 'error', message: 'Payment gateway timeout' },
    { severity: 'info', message: 'Backup completed successfully' },
  ]

  ws.updateInterval = setInterval(() => {
    if (ws.readyState === 1) { // OPEN
      const alert = alerts[Math.floor(Math.random() * alerts.length)]

      ws.send(JSON.stringify({
        id: `ALERT-${Date.now()}`,
        severity: alert.severity,
        message: alert.message,
        timestamp: new Date().toISOString()
      }))
    }
  }, 12000) // New alert every 12 seconds
}

// Graceful shutdown
process.on('SIGTERM', () => {
  console.log('SIGTERM signal received: closing HTTP server')
  server.close(() => {
    console.log('HTTP server closed')
  })
  wss.close(() => {
    console.log('WebSocket server closed')
  })
})
