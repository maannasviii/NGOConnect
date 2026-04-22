import 'dotenv/config';
import express from 'express';
import cors from 'cors';
import morgan from 'morgan';

import connectDB from './src/config/db.js';
import { errorHandler } from './src/middleware/error.middleware.js';

import authRoutes from './src/routes/auth.routes.js';
import userRoutes from './src/routes/user.routes.js';
import eventRoutes from './src/routes/event.routes.js';
import orgRoutes from './src/routes/org.routes.js';
import registrationRoutes from './src/routes/registration.routes.js';
import donationRoutes from './src/routes/donation.routes.js';
import categoryRoutes from './src/routes/category.routes.js';

// Connect to MongoDB
connectDB();

const app = express();

// Middleware
app.use(cors());
app.use(express.json());
app.use(express.urlencoded({ extended: true }));
if (process.env.NODE_ENV === 'development') {
  app.use(morgan('dev'));
}

// Health check
app.get('/', (req, res) => {
  res.json({ success: true, message: '🌿 NGO Connect API is running', version: '1.0.0' });
});

// Routes
app.use('/api/auth', authRoutes);
app.use('/api/users', userRoutes);
app.use('/api/events', eventRoutes);
app.use('/api/organizations', orgRoutes);
app.use('/api/registrations', registrationRoutes);
app.use('/api/donations', donationRoutes);
app.use('/api/categories', categoryRoutes);

// 404 handler
app.use((req, res) => {
  res.status(404).json({ success: false, message: `Route ${req.originalUrl} not found` });
});

// Global error handler
app.use(errorHandler);

const PORT = process.env.PORT || 5000;
app.listen(PORT, () => {
  console.log(`🚀 NGO Connect server running on port ${PORT}`);
  console.log(`📡 API Base URL: http://localhost:${PORT}/api`);
  if (process.env.NODE_ENV === 'development') {
    console.log(`📱 Android Emulator URL: http://10.0.2.2:${PORT}/api`);
  }
});
