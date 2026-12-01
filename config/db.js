const mongoose = require('mongoose');

// Cache the connection so Vercel does not open a new one on every request
let connectionPromise = null;

function connectDB() {
  if (!process.env.MONGODB_URI) {
    return Promise.reject(new Error('MONGODB_URI is missing. Check your environment variables.'));
  }

  if (!connectionPromise) {
    connectionPromise = mongoose
      .connect(process.env.MONGODB_URI, {
        dbName: 'registrationDB',
        serverSelectionTimeoutMS: 8000,
      })
      .then((conn) => {
        console.log('MongoDB connected');
        return conn;
      })
      .catch((err) => {
        connectionPromise = null; // allow a retry on the next request
        throw err;
      });
  }

  return connectionPromise;
}

module.exports = connectDB;
