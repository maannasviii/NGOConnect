import 'dotenv/config';
import express from 'express';
import cors from 'cors';
import morgan from 'morgan';

import connectDB from './src/config/db.js';
import { errorHandler } from './src/middleware/error.middleware.js';

// Phase 1 routes
import authRoutes         from './src/routes/auth.routes.js';
import userRoutes         from './src/routes/user.routes.js';
import eventRoutes        from './src/routes/event.routes.js';
import orgRoutes          from './src/routes/org.routes.js';
import registrationRoutes from './src/routes/registration.routes.js';
import donationRoutes     from './src/routes/donation.routes.js';
import categoryRoutes     from './src/routes/category.routes.js';

// Phase 2 routes
import notificationRoutes from './src/routes/notification.routes.js';
import applicationRoutes  from './src/routes/application.routes.js';
import messageRoutes      from './src/routes/message.routes.js';
import leaderboardRoutes  from './src/routes/leaderboard.routes.js';
import communityRoutes    from './src/routes/community.routes.js';

// Phase 2b — Role-based routes
import adminRoutes from './src/routes/admin.routes.js';
import ngoRoutes   from './src/routes/ngo.routes.js';

connectDB();

const app = express();

app.use(cors());
app.use(express.json());
app.use(express.urlencoded({ extended: true }));
if (process.env.NODE_ENV === 'development') app.use(morgan('dev'));

app.get('/', (req, res) =>
  res.json({ success: true, message: '🌿 NGO Connect API is running', version: '2.1.0' })
);

// ─── Phase 1 ──────────────────────────────────────────────────────────────────
app.use('/api/auth',          authRoutes);
app.use('/api/users',         userRoutes);
app.use('/api/events',        eventRoutes);
app.use('/api/organizations', orgRoutes);
app.use('/api/registrations', registrationRoutes);
app.use('/api/donations',     donationRoutes);
app.use('/api/categories',    categoryRoutes);

// ─── Phase 2 ──────────────────────────────────────────────────────────────────
app.use('/api/notifications', notificationRoutes);
app.use('/api/applications',  applicationRoutes);
app.use('/api/messages',      messageRoutes);
app.use('/api',               leaderboardRoutes); // /api/leaderboard + /api/impact
app.use('/api/community',     communityRoutes);

// ─── Phase 2b — Role-based ────────────────────────────────────────────────────
app.use('/api/admin', adminRoutes);
app.use('/api/ngo',   ngoRoutes);

// 404
app.use((req, res) =>
  res.status(404).json({ success: false, message: `Route ${req.originalUrl} not found` })
);

app.use(errorHandler);

const PORT = process.env.PORT || 5000;
app.listen(PORT, () => {
  console.log(`🚀 NGO Connect API v2.1 running on port ${PORT}`);
  console.log(`📡 http://localhost:${PORT}/api`);
  if (process.env.NODE_ENV === 'development')
    console.log(`📱 Android Emulator: http://10.0.2.2:${PORT}/api`);
});