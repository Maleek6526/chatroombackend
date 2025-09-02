const Message = require('../models/Message');
const User = require('../models/User');

module.exports = (io) => {
  const connectedUsers = new Map(); // Track connected users

  io.on('connection', (socket) => {
    console.log('User connected:', socket.id);

    socket.on('join', async ({ userId }) => {
      socket.userId = userId;
      socket.join('chatroom');
      const user = await User.findById(userId);
      if (user) {
        connectedUsers.set(userId, { _id: userId, username: user.username, isAdmin: user.isAdmin, isOnline: true });
        io.to('chatroom').emit('userList', Array.from(connectedUsers.values()));
      }
      const messages = await Message.find().populate('user', 'username isAdmin');
      socket.emit('loadMessages', messages);
    });

    socket.on('newMessage', async ({ userId, text }) => {
      try {
        const user = await User.findById(userId);
        if (!user) return;

        const message = await new Message({ user: userId, text }).save();
        const populatedMessage = await Message.findById(message._id).populate('user', 'username isAdmin');

        if (user.isAdmin) {
          io.to('chatroom').emit('adminBroadcast', populatedMessage);
        } else {
          io.to('chatroom').emit('userMessage', populatedMessage);
        }
      } catch (err) {
        console.error(err);
      }
    });

    socket.on('typing', ({ userId, username }) => {
      socket.to('chatroom').emit('typing', { userId, username });
    });

    socket.on('stopTyping', ({ userId, username }) => {
      socket.to('chatroom').emit('stopTyping', { userId, username });
    });

    socket.on('disconnect', async () => {
      console.log('User disconnected:', socket.id);
      connectedUsers.delete(socket.userId);
      io.to('chatroom').emit('userList', Array.from(connectedUsers.values()));
    });
  });
};