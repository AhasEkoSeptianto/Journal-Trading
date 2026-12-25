require('dotenv').config();

const express = require('express');
const cors = require('cors');
const helmet = require('helmet');
const morgan = require('morgan');

const { getDataSource } = require('./services/store');
const { errorHandler, notFoundHandler } = require('./middleware/errorHandler');

const dashboardRoutes = require('./routes/dashboard');
const accountsRoutes = require('./routes/accounts');
const tradesRoutes = require('./routes/trades');
const calendarRoutes = require('./routes/calendar');
const analyticsRoutes = require('./routes/analytics');
const uploadsRoutes = require('./routes/uploads');

const app = express();
const PORT = process.env.PORT || 5000;

// Allowed CORS origins (mendukung localhost + Netlify preview/prod)
const allowedOrigins = (process.env.CORS_ORIGIN || 'http://localhost:3000')
  .split(',')
  .map((s) => s.trim())
  .filter(Boolean);

app.use(helmet());
app.use(
  cors({
    origin: function (origin, callback) {
      if (!origin) return callback(null, true);
      if (
        allowedOrigins.includes('*') ||
        allowedOrigins.includes(origin) ||
        origin.endsWith('.netlify.app') ||
        origin.startsWith('http://localhost:') ||
        origin.startsWith('http://127.0.0.1:')
      ) {
        return callback(null, true);
      }
      if (process.env.NODE_ENV !== 'production') {
        return callback(null, true);
      }
      return callback(new Error(`Origin ${origin} tidak diizinkan oleh CORS`));
    },
    credentials: true,
  })
);
app.use(express.json({ limit: '1mb' }));
app.use(morgan(process.env.NODE_ENV === 'production' ? 'combined' : 'dev'));

// Root & Health Check (untuk Render healthCheckPath)
app.get('/', (_req, res) => {
  res.json({
    service: 'JurnalProp API',
    status: 'ok',
    data_source: getDataSource(),
    timestamp: new Date().toISOString(),
  });
});

app.get('/api/health', (_req, res) => {
  res.json({
    status: 'ok',
    data_source: getDataSource(),
    uptime: Math.round(process.uptime()),
    timestamp: new Date().toISOString(),
  });
});

// REST API Routes
app.use('/api/dashboard', dashboardRoutes);
app.use('/api/accounts', accountsRoutes);
app.use('/api/trades', tradesRoutes);
app.use('/api/calendar', calendarRoutes);
app.use('/api/analytics', analyticsRoutes);
app.use('/api/uploads', uploadsRoutes);

app.use(notFoundHandler);
app.use(errorHandler);

app.listen(PORT, '0.0.0.0', () => {
  console.log(
    `JurnalProp API running on http://localhost:${PORT} [source: ${getDataSource()}]`
  );
});
