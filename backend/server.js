const express = require('express');
const dotenv = require('dotenv');
const cors = require('cors');
const helmet = require('helmet');
const rateLimit = require('express-rate-limit');
const mongoSanitize = require('express-mongo-sanitize');
const xss = require('xss-clean');
const connectDB = require('./config/db');
const http = require('http');
const socketio = require('socket.io');

// Load env vars
dotenv.config();

// Connect to database
connectDB();

// Route files
const auth = require('./routes/auth');
const properties = require('./routes/properties');
const agents = require('./routes/agents');
const subscriptions = require('./routes/subscriptions');
const admin = require('./routes/admin');
const ai = require('./routes/ai');

const app = express();
const server = http.createServer(app);
const io = socketio(server, {
  cors: {
    origin: process.env.FRONTEND_URL || 'http://localhost:3000',
    credentials: true
  }
});

// Body parser
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Security middleware
app.use(helmet());
app.use(mongoSanitize());
app.use(xss());
app.use(cors({
  origin: process.env.FRONTEND_URL || 'http://localhost:3000',
  credentials: true
}));

// Rate limiting
const limiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 minutes
  max: 100 // limit each IP to 100 requests per windowMs
});
app.use('/api', limiter);

// Set static folder
app.use('/uploads', express.static('uploads'));

// Mount routers
app.use('/api/auth', auth);
app.use('/api/properties', properties);
app.use('/api/agents', agents);
app.use('/api/subscriptions', subscriptions);
app.use('/api/admin', admin);
app.use('/api/ai', ai);

// WebSocket for real-time notifications
io.on('connection', (socket) => {
  console.log('New client connected');
  
  // Join user to their room
  socket.on('join', (userId) => {
    socket.join(`user-${userId}`);
    console.log(`User ${userId} joined their room`);
  });
  
  // Handle property views
  socket.on('property-view', (propertyId) => {
    socket.to(`property-${propertyId}`).emit('new-view', propertyId);
  });
  
  // Handle new messages
  socket.on('new-message', (data) => {
    const { to, from, message } = data;
    socket.to(`user-${to}`).emit('message-received', { from, message });
  });
  
  // Handle admin notifications
  socket.on('admin-notification', (data) => {
    io.to('admin-room').emit('new-admin-notification', data);
  });
  
  // Join admin room
  socket.on('join-admin', () => {
    socket.join('admin-room');
    console.log('Admin joined admin room');
  });
  
  socket.on('disconnect', () => {
    console.log('Client disconnected');
  });
});

// Error handling middleware
app.use((err, req, res, next) => {
  console.error(err.stack);
  
  res.status(err.statusCode || 500).json({
    success: false,
    message: err.message || 'Server Error',
    ...(process.env.NODE_ENV === 'development' && { stack: err.stack })
  });
});

// 404 handler
app.use('*', (req, res) => {
  res.status(404).json({
    success: false,
    message: 'Route not found'
  });
});

const PORT = process.env.PORT || 5000;

server.listen(PORT, () => {
  console.log(`Server running in ${process.env.NODE_ENV} mode on port ${PORT}`);
});

// Handle unhandled promise rejections
process.on('unhandledRejection', (err, promise) => {
  console.log(`Error: ${err.message}`);
  server.close(() => process.exit(1));
});

module.exports = { app, io };