let express, cors, morgan, dotenv;
try {
  express = require('express');
  cors = require('cors');
  morgan = require('morgan');
  dotenv = require('dotenv');
} catch (err) {
  if (err.code === 'MODULE_NOT_FOUND') {
    process.env.PORT = process.env.PORT || '5001';
    console.log('\n================================================================');
    console.log('⚠️  Notice: npm packages (express, mongoose) are not yet installed in backend/node_modules.');
    console.log('👉 To install MERN dependencies, run:');
    console.log('     npm run install-all');
    console.log('     (or: cd backend && npm install && cd ../frontend && npm install)');
    console.log('⚡ Starting CampusCare immediately with built-in native engine at http://localhost:' + process.env.PORT + '...');
    console.log('================================================================\n');
    module.exports = require('../server.js');
    return;
  }
  throw err;
}
const path = require('node:path');
const fs = require('node:fs');
const { connectDB } = require('./config/db');

// Load environment variables
dotenv.config();

// Connect to MongoDB
connectDB();

const app = express();

// Middlewares
app.use(cors());
app.use(express.json({ limit: '10mb' }));
app.use(express.urlencoded({ extended: true }));

if (process.env.NODE_ENV !== 'test') {
  app.use(morgan('dev'));
}

// Routes
const authRoutes = require('./routes/authRoutes');
const complaintRoutes = require('./routes/complaintRoutes');
const announcementRoutes = require('./routes/announcementRoutes');
const analyticsRoutes = require('./routes/analyticsRoutes');

app.use('/api', authRoutes);
app.use('/api/complaints', complaintRoutes);
app.use('/api/announcements', announcementRoutes);
app.use('/api', analyticsRoutes);

// Health check
app.get('/api/health', (req, res) => {
  res.status(200).json({
    status: 'online',
    stack: 'MERN',
    system: 'CampusCare Complaint Redressal API',
    timestamp: new Date().toISOString()
  });
});

// Serve frontend assets if available
const distPath = path.join(__dirname, '../frontend/dist');
const publicPath = path.join(__dirname, '../public');

if (fs.existsSync(distPath)) {
  app.use(express.static(distPath));
  app.get('*', (req, res, next) => {
    if (req.path.startsWith('/api')) return next();
    res.sendFile(path.join(distPath, 'index.html'));
  });
} else if (fs.existsSync(publicPath)) {
  app.use(express.static(publicPath));
  app.get('*', (req, res, next) => {
    if (req.path.startsWith('/api')) return next();
    res.sendFile(path.join(publicPath, 'index.html'));
  });
}

// 404 Handler for API
app.use('/api/*', (req, res) => {
  res.status(404).json({ success: false, error: 'API Endpoint not found' });
});

// Global Error Handler
app.use((err, req, res, next) => {
  console.error('Unhandled Server Error:', err.stack || err);
  res.status(500).json({
    success: false,
    error: 'Internal Server Error',
    message: err.message
  });
});

const PORT = process.env.PORT || 5001;

const server = app.listen(PORT, () => {
  console.log(`🚀 CampusCare Express & MongoDB Backend running on http://localhost:${PORT}`);
});

module.exports = { app, server };
