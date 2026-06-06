import express from 'express';
import cors from 'cors';
import { createServer } from 'http';
import { Server } from 'socket.io';
import helmet from 'helmet';
import rateLimit from 'express-rate-limit';
import { join } from 'path';
import connectDB from './config/db.js';
import config from './config/index.js';
import routes from './routes/index.js';
import seedDatabase from './seeders/index.js';
import { setupSocket } from './socket/index.js';
import { errorHandler, notFound } from './middleware/error-handler.js';
import { verifyAccessToken } from './utils/jwt.js';
import { socketService } from './socket/socket-service.js';

/**
 * Smart Review System - Backend Server
 */
const app = express();
const httpServer = createServer(app);

// Initialize Socket.io
const io = new Server(httpServer, {
  cors: {
    origin: config.corsOrigin,
    methods: ['GET', 'POST'],
    credentials: true,
  }
});

// Security Middleware
app.use(helmet());
// Use a function for CORS origin check so preview hosts and localhost variants are allowed
app.use(cors({
  origin: (origin, callback) => {
    // Allow non-browser requests (e.g., server-to-server, curl)
    if (!origin) return callback(null, true);
    // Accept configured origins or any localhost/127.0.0.1 origins used by the dev preview
    if (config.corsOrigin.includes(origin) || /https?:\/\/(localhost|127\.0\.0\.1)(:\d+)?/.test(origin)) {
      return callback(null, true);
    }
    return callback(new Error('CORS policy: origin not allowed'));
  },
  credentials: true,
}));

app.use(express.json());
app.use('/uploads', express.static(join(process.cwd(), 'uploads')));

// Initialize Global Socket Service
socketService.init(io);
setupSocket(io);

// Rate Limiting
const authLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: config.nodeEnv === 'production' ? 100 : 1000,
  message: { success: false, message: 'Too many requests' },
  standardHeaders: true,
  legacyHeaders: false,
});

app.use('/api/auth', authLimiter);

// Routes
app.use('/api', routes);

// Error Handling
app.use(notFound);
app.use(errorHandler);

// Database Connection & Server Start
const startServer = async () => {
  const PORT = config.port || 5000;

  try {
    await connectDB(config.mongoUri);
    await seedDatabase();
    console.log('  ✅ Database initialized and seeded.');
  } catch (error) {
    console.error(`  ❌ Database initialization failed: ${error.message}`);
    console.log('  ⚠️ Continuing in degraded mode (Demo/Mock data may be used).');
  }

  httpServer.listen(PORT, () => {
    console.log(`\n  🚀 Smart Review System Server Running on port ${PORT}`);
    console.log(`  🔗 API URL: http://localhost:${PORT}/api`);
  });
};

if (process.env.NODE_ENV !== 'test') {
  startServer();
}

export { app, httpServer };
export default app;
