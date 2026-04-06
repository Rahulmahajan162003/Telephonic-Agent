const express = require('express');
const http = require('http');
const { WebSocketServer } = require('ws');
const cors = require('cors');
const dotenv = require('dotenv');
const callRoutes = require('./routes/call');
const { handleVoiceStream } = require('./websocket/voiceStream');

dotenv.config();

const app = express();
const server = http.createServer(app);

// 1. Setup Express Middleware
app.use(cors());
app.use(express.json());
app.use(express.urlencoded({ extended: false }));

// 2. Setup API Routes
app.use('/', callRoutes);

// 3. Setup WebSocket Server for Twilio Media Stream
const wss = new WebSocketServer({ noServer: true });

server.on('upgrade', (request, socket, head) => {
  const pathname = new URL(request.url, `http://${request.headers.host}`).pathname;
  console.log('Upgrade request pathname:', pathname);

  if (pathname === '/media-stream') {
    wss.handleUpgrade(request, socket, head, (ws) => {
      wss.emit('connection', ws, request);
    });
  } else {
    socket.destroy();
  }
});

wss.on('connection', (ws) => {
  console.log('Twilio connected to /media-stream.');
  handleVoiceStream(ws);
});

// 4. Start the server
const PORT = process.env.PORT || 5000;
server.listen(PORT, () => {
  console.log(`Server is running on port ${PORT}`);
  console.log(`Note: Expose this port via ngrok for Twilio to reach endpoints.`);
});
