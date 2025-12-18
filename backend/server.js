require('dotenv').config();
const express = require('express');
const cors = require('cors');

// Import routes
const authRoutes = require('./src/routes/authRoutes');
const cropRoutes = require('./src/routes/cropRoutes');
const orderRoutes = require('./src/routes/orderRoutes');

const app = express();

// Middleware
app.use(cors());
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Request logging middleware
app.use((req, res, next) => {
  console.log(`${new Date().toISOString()} - ${req.method} ${req.path}`);
  next();
});

// Health check route
app.get('/health', (req, res) => {
  res.status(200).json({
    success: true,
    message: 'FreshConnect API is running',
    timestamp: new Date().toISOString(),
  });
});

// API routes
app.use('/api/auth', authRoutes);
app.use('/api/crops', cropRoutes);
app.use('/api/orders', orderRoutes);

// 404 handler
app.use((req, res) => {
  res.status(404).json({
    success: false,
    message: 'Route not found',
  });
});

// Global error handler
app.use((err, req, res, next) => {
  console.error('Error:', err);
  
  res.status(err.status || 500).json({
    success: false,
    message: err.message || 'Internal server error',
    ...(process.env.NODE_ENV === 'development' && { stack: err.stack }),
  });
});

const PORT = process.env.PORT || 5000;

app.listen(PORT, () => {
  console.log(`
╔═══════════════════════════════════════╗
║     🌾 FreshConnect API Server 🌾    ║
╚═══════════════════════════════════════╝

✅ Server running on port ${PORT}
🌍 Environment: ${process.env.NODE_ENV || 'development'}
📡 API Base URL: http://localhost:${PORT}
🏥 Health Check: http://localhost:${PORT}/health

Available Routes:
  POST   /api/auth/register
  POST   /api/auth/login
  GET    /api/auth/me
  PUT    /api/auth/profile
  
  GET    /api/crops
  GET    /api/crops/:id
  POST   /api/crops (Farmer)
  PUT    /api/crops/:id (Farmer)
  DELETE /api/crops/:id (Farmer)
  GET    /api/crops/farmer/my-crops (Farmer)
  
  POST   /api/orders (Customer)
  GET    /api/orders
  GET    /api/orders/:id
  PUT    /api/orders/:id/status (Farmer/Delivery)
  DELETE /api/orders/:id (Customer)

Ready to connect farmers with customers! 🚀
  `);
});

module.exports = app;
