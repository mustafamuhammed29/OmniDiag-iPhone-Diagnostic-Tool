import express from "express";
import path from "path";
import { createServer as createViteServer } from "vite";
import http from 'http';
import { Server as SocketIOServer } from 'socket.io';
import { DeviceOrchestrator } from "./src/server/services/deviceService";

async function startServer() {
  const app = express();
  const PORT = 3000;
  
  // Create HTTP server to attach Socket.IO
  const server = http.createServer(app);
  const io = new SocketIOServer(server, {
    cors: { origin: "*" }
  });

  app.use(express.json());

  // Wait, API endpoints are mostly obsolete now that we use WebSockets.
  // We keep a health check API just in case.
  app.get("/api/health", (req, res) => {
    res.json({ status: 'Engine Running', version: '2.0.0-production' });
  });

  // Vite middleware for development
  if (process.env.NODE_ENV !== "production") {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), 'dist');
    app.use(express.static(distPath));
    app.get('*', (req, res) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  // Start Real-Time Diagnostic Engine
  const orchestrator = new DeviceOrchestrator(io);
  orchestrator.start();

  io.on('connection', (socket) => {
    console.log('[Socket.IO] Frontend Client Connected.');
    socket.emit('engine_ready', { version: 'OmniDiag v2.0 - Production Core' });
  });

  server.listen(PORT, "0.0.0.0", () => {
    console.log(`[Engine] Platform listening on http://localhost:${PORT}`);
  });
}

startServer().catch(console.error);
