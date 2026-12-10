import http from 'http';
import { Server } from 'socket.io';
import app from './app';
import { connectDB } from './config/db';
import dotenv from 'dotenv';

// Load env variables
dotenv.config();

const PORT = process.env.PORT || 5000;

// Connect to Database
connectDB();

// Create HTTP Server
const server = http.createServer(app);

// Initialize Socket.io
const io = new Server(server, {
  cors: {
    origin: process.env.FRONTEND_URL || 'http://localhost:5173',
    methods: ['GET', 'POST', 'PUT', 'DELETE'],
    credentials: true,
  },
});

// Save io instance to app local context to make it accessible in controllers
app.set('io', io);

// Socket.io connection listener
io.on('connection', (socket) => {
  // Join a specific room based on query
  const roomId = socket.handshake.query.roomId as string | undefined;
  if (roomId) {
    socket.join(roomId);
  }

  // Admin or user explicitly joining a room
  socket.on('joinRoom', (room: string) => {
    if (room) {
      socket.join(room);
    }
  });

  // Leaving a room
  socket.on('leaveRoom', (room: string) => {
    if (room) {
      socket.leave(room);
    }
  });

  // Admin joining global admin channel for all chat notifications
  socket.on('joinAdminChannel', () => {
    socket.join('admin_channel');
  });

  // Typing indicator
  socket.on('typing', ({ roomId, senderName, senderRole }: { roomId: string; senderName?: string; senderRole?: string }) => {
    if (roomId) {
      socket.to(roomId).emit('userTyping', { roomId, senderName, senderRole });
    }
  });

  socket.on('stopTyping', ({ roomId }: { roomId: string }) => {
    if (roomId) {
      socket.to(roomId).emit('userStopTyping', { roomId });
    }
  });

  // Message read status
  socket.on('markRead', ({ roomId }: { roomId: string }) => {
    if (roomId) {
      io.to(roomId).emit('messagesRead', { roomId });
    }
  });

  // Real-time chat helper
  socket.on('sendMessage', (data) => {
    if (data.roomId) {
      io.to(data.roomId).emit('chatMessage', data);
      io.to(data.roomId).emit('receiveMessage', data);
      io.to('admin_channel').emit('adminNewMessage', { roomId: data.roomId, message: data });
    } else {
      socket.broadcast.emit('receiveMessage', data);
    }
  });

  socket.on('disconnect', () => {
    // client disconnected
  });
});

// Start Server
server.listen(PORT, () => {
  console.log(`Server is running in ${process.env.NODE_ENV || 'development'} mode on port ${PORT}`);
});
