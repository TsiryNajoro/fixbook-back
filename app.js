const express = require('express');
const cors = require('cors');
const mongoose = require('mongoose');
const passport = require('./src/config/passport');

const authRoutes = require('./src/routes/auth.routes');
const problemRoutes = require('./src/routes/problem.routes');
const companyRoutes = require('./src/routes/company.routes');
const notificationRoutes = require('./src/routes/notification.routes');

const app = express();

app.disable('x-powered-by');

app.use(cors({ origin: process.env.CLIENT_URL || 'http://localhost:5173' }));
app.use(express.json());
app.use(passport.initialize());

app.get('/api/health', (req, res) => res.json({ ok: true, service: 'fixbook-backend' }));

// Reports whether MongoDB currently has a primary (writes possible). Never blocks for more than 2.5 s.
app.get('/api/health/db', async (req, res) => {
  try {
    const hello = await Promise.race([
      mongoose.connection.db.admin().command({ hello: 1 }, { readPreference: 'nearest' }),
      new Promise((_, reject) => setTimeout(() => reject(new Error('timeout')), 2500)),
    ]);
    res.json({ writable: Boolean(hello.primary) });
  } catch (e) {
    res.json({ writable: false });
  }
});

app.use('/api/auth', authRoutes);
app.use('/api/problems', problemRoutes);
app.use('/api/company', companyRoutes);
app.use('/api/notifications', notificationRoutes);

// Central error handler as a safety net for anything routes don't catch
app.use((err, req, res, next) => {
  console.error(err);
  res.status(500).json({ error: 'Internal server error' });
});

module.exports = app;