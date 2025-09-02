const http = require('http');
const dotenv = require('dotenv');
const connectDB = require('./db');
const app = require('./app');
const { Server } = require('socket.io');
const chatSocket = require('./sockets/chatSocket');

dotenv.config();
const PORT = process.env.PORT || 5000;

connectDB();

const server = http.createServer(app);
const io = new Server(server, {
  cors: {
    origin: '*',
    methods: ['GET', 'POST'],
  },
});

chatSocket(io);

server.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
});