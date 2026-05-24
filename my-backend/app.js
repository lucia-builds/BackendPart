const express = require('express');
const morgan  = require('morgan');
const helmet  = require('helmet');
const cors    = require('cors');
const rateLimit = require('express-rate-limit');

const userRoutes       = require('./src/routes/user.routes');
const globalErrorHandler = require('./src/middleware/error.middleware');
const AppError         = require('./src/utils/AppError.util');

const app = express();

// ── Security & Parsing ─────────────────────────────────────────────────────
app.use(helmet());
app.use(cors());
app.use(express.json({ limit: '10kb' }));   // Guard against large payloads
app.use(express.urlencoded({ extended: true }));

// ── Rate Limiting ──────────────────────────────────────────────────────────
const limiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 minutes
  max: 100,
  message: 'Too many requests from this IP. Try again later.',
});
app.use('/api', limiter);

// ── Logging (dev only) ─────────────────────────────────────────────────────
if (process.env.NODE_ENV === 'development') app.use(morgan('dev'));

// ── Routes ─────────────────────────────────────────────────────────────────
app.use('/api/users', userRoutes);

// ── 404 Handler ────────────────────────────────────────────────────────────
app.all('*splat', (req, res, next) => {
  next(new AppError(`Route ${req.originalUrl} not found.`, 404));
});

// ── Global Error Handler ───────────────────────────────────────────────────
app.use(globalErrorHandler);

module.exports = app;
