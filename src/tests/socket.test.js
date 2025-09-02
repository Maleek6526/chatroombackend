const ioClient = require('socket.io-client');
const http = require('http');
const app = require('../app');
const { Server } = require('socket.io');
const chatSocket = require('../sockets/chatSocket');
const User = require('../models/User');

let server, io, clientSocket;

beforeAll((done) => {
  server = http.createServer(app);
  io = new Server(server);
  chatSocket(io);
  server.listen(() => {
    const port = server.address().port;
    clientSocket = ioClient(`http://localhost:${port}`);
    clientSocket.on('connect', done);
  });
});

afterAll(() => {
  io.close();
  server.close();
  clientSocket.close();
});

describe('Socket Events', () => {
  let userId;

  beforeEach(async () => {
    const user = await new User({ username: 'socketuser' }).save();
    userId = user._id;
  });

  test('should join and load messages', (done) => {
    clientSocket.emit('join', { userId });
    clientSocket.on('loadMessages', (messages) => {
      expect(Array.isArray(messages)).toBe(true);
      done();
    });
  });

  test('should send new message', (done) => {
    clientSocket.emit('join', { userId });
    clientSocket.emit('newMessage', { userId, text: 'Hello' });
    clientSocket.on('userMessage', (message) => {
      expect(message.text).toBe('Hello');
      done();
    });
  });
});