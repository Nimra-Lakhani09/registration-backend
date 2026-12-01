require('dotenv').config({ quiet: true });
const express = require('express');
const cors = require('cors');
const connectDB = require('./config/db');
const userRoutes = require('./routes/users');

const app = express();

// Only these websites may call the API from a browser (comma separated in .env)
const allowedOrigins = (process.env.CLIENT_URL || 'http://localhost:5173')
  .split(',')
  .map((url) => url.trim().replace(/\/$/, ''));

app.use(cors({ origin: allowedOrigins }));
app.use(express.json({ limit: '20kb' }));

// Health check: open this in the browser to confirm the API is running
app.get('/', (req, res) => {
  res.json({ success: true, message: 'Registration API is running' });
});

// Connect to MongoDB before any /api request (the connection is reused)
app.use('/api', async (req, res, next) => {
  await connectDB();
  next();
});

app.use('/api/users', userRoutes);

app.use((req, res) => {
  res.status(404).json({ success: false, message: 'Route not found' });
});

// Central error handler. Express 5 sends async errors here automatically.
app.use((err, req, res, next) => {
  console.error(err);
  if (err.type === 'entity.parse.failed') {
    return res.status(400).json({ success: false, message: 'Invalid JSON' });
  }
  res.status(500).json({ success: false, message: 'Server error. Please try again.' });
});

// Start a local server only when run with "node server.js".
// Vercel imports the exported app instead.
if (require.main === module) {
  const PORT = process.env.PORT || 5000;
  connectDB()
    .then(() => app.listen(PORT, () => console.log(`API running on http://localhost:${PORT}`)))
    .catch((err) => {
      console.error('MongoDB connection failed:', err.message);
      process.exit(1);
    });
}

module.exports = app;
