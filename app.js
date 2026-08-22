require('dotenv').config();
const express = require('express');
const cors = require('cors');
const connectDB = require('./config/db');

const userRoutes = require('./Routes/user.routes');
const catagoryrouter = require('./Routes/catagory.routes');
const transectionrouter = require('./Routes/transaction.routes');
const aiRoutes = require('./Routes/ai.routes');

const app = express();

// Middleware configuration
app.use(cors({
  origin: '*',
  credentials: true,
}));
app.use(express.json({ limit: '50mb' }));
app.use(express.urlencoded({ limit: '50mb', extended: true }));

// Database connection middleware for Serverless invocations
app.use(async (req, res, next) => {
  try {
    await connectDB();
    next();
  } catch (err) {
    console.error('Serverless DB Middleware Error:', err);
    res.status(500).json({ success: false, message: 'Database connection failure', error: err.message });
  }
});

// Root & Health Check Endpoint
app.get('/api/health', (req, res) => {
  res.status(200).json({ status: 'ok', message: 'Iskawarqab Serverless API is active' });
});

// Route Registrations (legacy, /api/ and /api/v1/ prefixed paths for 100% Vercel compatibility)
app.use('/users', userRoutes);
app.use('/api/users', userRoutes);
app.use('/api/v1/users', userRoutes);

app.use('/catagory', catagoryrouter);
app.use('/api/catagory', catagoryrouter);
app.use('/api/v1/catagory', catagoryrouter);
app.use('/api/categories', catagoryrouter);
app.use('/api/v1/categories', catagoryrouter);

app.use('/transection', transectionrouter);
app.use('/api/transection', transectionrouter);
app.use('/api/v1/transection', transectionrouter);
app.use('/api/transactions', transectionrouter);
app.use('/api/v1/transactions', transectionrouter);

app.use('/api/v1/ai', aiRoutes);
app.use('/api/ai', aiRoutes);


// Error handling middleware for invalid JSON payloads
app.use((err, req, res, next) => {
  if (err instanceof SyntaxError && err.status === 400 && 'body' in err) {
    return res.status(400).json({
      status: 'false',
      message: 'Invalid JSON payload',
      error: err.message,
    });
  }
  next(err);
});

module.exports = app;
