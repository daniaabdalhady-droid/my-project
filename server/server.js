import 'dotenv/config';
import express from 'express';
import mongoose from 'mongoose';
import session from 'express-session';
import MongoStore from 'connect-mongo';
import cors from 'cors';
import authRoutes from './src/routes/authRoutes.js';
import recipeRoutes from './src/routes/recipeRoutes.js';

const app = express();
const PORT = process.env.PORT || 5000;

if (!process.env.MONGODB_URI) {
  console.error('Missing MONGODB_URI. Create server/.env using .env.example.');
  process.exit(1);
}
if (!process.env.SESSION_SECRET) {
  console.error('Missing SESSION_SECRET in server/.env.');
  process.exit(1);
}

const allowedOrigins = (process.env.CLIENT_ORIGINS || 'http://localhost:5173')
  .split(',')
  .map((origin) => origin.trim());

app.set('trust proxy', 1);
app.use(cors({
  origin(origin, callback) {
    // Requests without an Origin header (health checks / tools) are allowed.
    if (!origin || allowedOrigins.includes(origin)) return callback(null, true);
    return callback(new Error('This origin is not allowed by CORS.'));
  },
  credentials: true
}));
app.use(express.json({ limit: '1mb' }));

app.use(session({
  name: 'sweetbites.sid',
  secret: process.env.SESSION_SECRET,
  resave: false,
  saveUninitialized: false,
  store: MongoStore.create({
    mongoUrl: process.env.MONGODB_URI,
    dbName: process.env.MONGODB_DB || 'sweetbites',
    collectionName: 'sessions',
    ttl: 14 * 24 * 60 * 60
  }),
  cookie: {
    httpOnly: true,
    secure: process.env.COOKIE_SECURE === 'true',
    sameSite: process.env.COOKIE_SAME_SITE || 'lax',
    maxAge: 14 * 24 * 60 * 60 * 1000
  }
}));

app.get('/api/health', (_req, res) => {
  res.json({ status: 'ok', service: 'Sweet Bites API' });
});
app.use('/api/auth', authRoutes);
app.use('/api/recipes', recipeRoutes);

app.use((req, res) => res.status(404).json({ message: `Route not found: ${req.method} ${req.originalUrl}` }));
app.use((error, _req, res, _next) => {
  console.error(error);
  if (error.message?.includes('CORS')) {
    return res.status(403).json({ message: 'Request origin is not allowed.' });
  }
  return res.status(500).json({ message: 'Internal server error.' });
});

mongoose.connect(process.env.MONGODB_URI, { dbName: process.env.MONGODB_DB || 'sweetbites' })
  .then(() => {
    console.log('Connected to MongoDB.');
    app.listen(PORT, () => console.log(`Sweet Bites API running on port ${PORT}`));
  })
  .catch((error) => {
    console.error('MongoDB connection failed:', error.message);
    process.exit(1);
  });